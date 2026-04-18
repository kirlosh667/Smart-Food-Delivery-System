const { getClient, query } = require('../config/db');
const { createError } = require('../middleware/errorHandler');

/**
 * Assign an AVAILABLE delivery agent to an order.
 * Updates agent status to BUSY, creates delivery record, updates order to PREPARING.
 */
const assignDelivery = async ({ order_id }) => {
  const client = await getClient();
  try {
    await client.query('BEGIN');

    // Verify order exists and is PLACED
    const orderRes = await client.query(
      `SELECT * FROM orders WHERE order_id = $1`, [order_id]
    );
    if (!orderRes.rows[0]) throw createError('Order not found', 404);
    if (orderRes.rows[0].status !== 'PLACED') {
      throw createError('Order must be in PLACED status to assign delivery', 400);
    }

    // Check no delivery already assigned
    const existingDelivery = await client.query(
      `SELECT delivery_id FROM deliveries WHERE order_id = $1`, [order_id]
    );
    if (existingDelivery.rows[0]) throw createError('Delivery already assigned to this order', 409);

    // Pick first AVAILABLE agent
    const agentRes = await client.query(
      `SELECT * FROM delivery_agents WHERE status = 'AVAILABLE' LIMIT 1 FOR UPDATE`
    );
    if (!agentRes.rows[0]) throw createError('No delivery agents are currently available', 503);

    const agent = agentRes.rows[0];

    // Update agent to BUSY
    await client.query(
      `UPDATE delivery_agents SET status = 'BUSY' WHERE agent_id = $1`,
      [agent.agent_id]
    );

    // Create delivery record
    const deliveryRes = await client.query(
      `INSERT INTO deliveries (order_id, agent_id, assigned_at)
       VALUES ($1, $2, NOW()) RETURNING *`,
      [order_id, agent.agent_id]
    );

    // Advance order to PREPARING
    await client.query(
      `UPDATE orders SET status = 'PREPARING' WHERE order_id = $1`,
      [order_id]
    );

    await client.query('COMMIT');

    return {
      delivery: deliveryRes.rows[0],
      agent: agent,
      order_status: 'PREPARING',
    };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

/**
 * Update delivery status — advances both delivery record and order status.
 */
const updateDeliveryStatus = async (delivery_id, status) => {
  const validStatuses = ['OUT_FOR_DELIVERY', 'DELIVERED'];
  if (!validStatuses.includes(status)) throw createError('Invalid delivery status', 400);

  const client = await getClient();
  try {
    await client.query('BEGIN');

    const deliveryRes = await client.query(
      `SELECT * FROM deliveries WHERE delivery_id = $1`, [delivery_id]
    );
    if (!deliveryRes.rows[0]) throw createError('Delivery not found', 404);
    const delivery = deliveryRes.rows[0];

    // Advance order status
    await client.query(
      `UPDATE orders SET status = $1 WHERE order_id = $2`,
      [status, delivery.order_id]
    );

    let updatedDelivery;
    if (status === 'DELIVERED') {
      // Mark delivered_at and free up agent
      const res = await client.query(
        `UPDATE deliveries SET delivered_at = NOW() WHERE delivery_id = $1 RETURNING *`,
        [delivery_id]
      );
      updatedDelivery = res.rows[0];

      await client.query(
        `UPDATE delivery_agents SET status = 'AVAILABLE' WHERE agent_id = $1`,
        [delivery.agent_id]
      );
    } else {
      updatedDelivery = delivery;
    }

    await client.query('COMMIT');
    return { delivery: updatedDelivery, order_status: status };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

const getAllDeliveries = async ({ page = 1, limit = 20 } = {}) => {
  const offset = (page - 1) * limit;
  const result = await query(
    `SELECT d.*, da.name AS agent_name, o.status AS order_status, o.user_id
     FROM deliveries d
     JOIN delivery_agents da ON d.agent_id = da.agent_id
     JOIN orders o ON d.order_id = o.order_id
     ORDER BY d.assigned_at DESC LIMIT $1 OFFSET $2`,
    [limit, offset]
  );
  const count = await query('SELECT COUNT(*) FROM deliveries');
  return {
    data: result.rows,
    total: parseInt(count.rows[0].count),
    page,
    limit,
  };
};

const getDeliveryAgents = async () => {
  const result = await query(
    `SELECT * FROM delivery_agents ORDER BY name`
  );
  return result.rows;
};

module.exports = { assignDelivery, updateDeliveryStatus, getAllDeliveries, getDeliveryAgents };
