const { getClient, query } = require('../config/db');
const { createError } = require('../middleware/errorHandler');

/**
 * Place an order — wrapped in a DB transaction:
 *  1. Validate user + items
 *  2. Create order record
 *  3. Insert order items
 *  4. Calculate total & create PENDING payment
 */
const placeOrder = async ({ user_id, items }) => {
  if (!items || items.length === 0) throw createError('Order must have at least one item', 400);

  const client = await getClient();
  try {
    await client.query('BEGIN');

    // Validate user
    const userCheck = await client.query(
      `SELECT user_id FROM users WHERE user_id = $1`, [user_id]
    );
    if (!userCheck.rows[0]) throw createError('User not found', 404);

    // Validate items and fetch prices
    let total = 0;
    const enrichedItems = [];
    for (const { item_id, quantity } of items) {
      const itemRes = await client.query(
        `SELECT item_id, price, availability FROM menu_items WHERE item_id = $1`,
        [item_id]
      );
      if (!itemRes.rows[0]) throw createError(`Menu item ${item_id} not found`, 404);
      if (!itemRes.rows[0].availability) throw createError(`Menu item ${item_id} is not available`, 400);
      total += parseFloat(itemRes.rows[0].price) * quantity;
      enrichedItems.push({ item_id, quantity });
    }

    // Create order
    const orderRes = await client.query(
      `INSERT INTO orders (user_id, status) VALUES ($1, 'PLACED') RETURNING *`,
      [user_id]
    );
    const order = orderRes.rows[0];

    // Insert order items
    for (const { item_id, quantity } of enrichedItems) {
      await client.query(
        `INSERT INTO order_items (order_id, item_id, quantity) VALUES ($1, $2, $3)`,
        [order.order_id, item_id, quantity]
      );
    }

    // Create pending payment
    await client.query(
      `INSERT INTO payments (order_id, amount, status) VALUES ($1, $2, 'PENDING')`,
      [order.order_id, total.toFixed(2)]
    );

    await client.query('COMMIT');

    return { order, total: parseFloat(total.toFixed(2)) };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

const getOrderById = async (order_id) => {
  const orderRes = await query(
    `SELECT o.*, u.name AS user_name, u.email AS user_email
     FROM orders o JOIN users u ON o.user_id = u.user_id
     WHERE o.order_id = $1`,
    [order_id]
  );
  if (!orderRes.rows[0]) throw createError('Order not found', 404);
  const order = orderRes.rows[0];

  const itemsRes = await query(
    `SELECT oi.*, mi.name AS item_name, mi.price, r.name AS restaurant_name
     FROM order_items oi
     JOIN menu_items mi ON oi.item_id = mi.item_id
     JOIN restaurants r ON mi.restaurant_id = r.restaurant_id
     WHERE oi.order_id = $1`,
    [order_id]
  );
  const paymentRes = await query(
    `SELECT * FROM payments WHERE order_id = $1`, [order_id]
  );
  const deliveryRes = await query(
    `SELECT d.*, da.name AS agent_name
     FROM deliveries d
     LEFT JOIN delivery_agents da ON d.agent_id = da.agent_id
     WHERE d.order_id = $1`,
    [order_id]
  );

  return {
    ...order,
    items: itemsRes.rows,
    payment: paymentRes.rows[0] || null,
    delivery: deliveryRes.rows[0] || null,
  };
};

const getUserOrders = async (user_id, { page = 1, limit = 20 } = {}) => {
  const offset = (page - 1) * limit;
  const userCheck = await query(`SELECT user_id FROM users WHERE user_id = $1`, [user_id]);
  if (!userCheck.rows[0]) throw createError('User not found', 404);

  const result = await query(
    `SELECT o.*, p.amount, p.status AS payment_status
     FROM orders o
     LEFT JOIN payments p ON o.order_id = p.order_id
     WHERE o.user_id = $1
     ORDER BY o.created_at DESC LIMIT $2 OFFSET $3`,
    [user_id, limit, offset]
  );
  const count = await query(
    `SELECT COUNT(*) FROM orders WHERE user_id = $1`, [user_id]
  );
  return {
    data: result.rows,
    total: parseInt(count.rows[0].count),
    page,
    limit,
  };
};

const getAllOrders = async ({ page = 1, limit = 20 } = {}) => {
  const offset = (page - 1) * limit;
  const result = await query(
    `SELECT o.*, u.name AS user_name, p.amount, p.status AS payment_status
     FROM orders o
     JOIN users u ON o.user_id = u.user_id
     LEFT JOIN payments p ON o.order_id = p.order_id
     ORDER BY o.created_at DESC LIMIT $1 OFFSET $2`,
    [limit, offset]
  );
  const count = await query('SELECT COUNT(*) FROM orders');
  return {
    data: result.rows,
    total: parseInt(count.rows[0].count),
    page,
    limit,
  };
};

const updateOrderStatus = async (order_id, status) => {
  const validStatuses = ['PLACED', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED'];
  if (!validStatuses.includes(status)) throw createError('Invalid order status', 400);

  const result = await query(
    `UPDATE orders SET status = $1 WHERE order_id = $2 RETURNING *`,
    [status, order_id]
  );
  if (!result.rows[0]) throw createError('Order not found', 404);
  return result.rows[0];
};

module.exports = { placeOrder, getOrderById, getUserOrders, getAllOrders, updateOrderStatus };
