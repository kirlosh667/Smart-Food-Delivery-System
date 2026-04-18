const { getClient, query } = require('../config/db');
const { createError } = require('../middleware/errorHandler');

/**
 * Simulate payment — prevents duplicate payments using DB UNIQUE constraint.
 * Uses a transaction to safely mark payment COMPLETED.
 */
const processPayment = async ({ order_id }) => {
  const client = await getClient();
  try {
    await client.query('BEGIN');

    // Verify order
    const orderRes = await client.query(
      `SELECT * FROM orders WHERE order_id = $1`, [order_id]
    );
    if (!orderRes.rows[0]) throw createError('Order not found', 404);

    // Get existing payment
    const paymentRes = await client.query(
      `SELECT * FROM payments WHERE order_id = $1 FOR UPDATE`, [order_id]
    );
    if (!paymentRes.rows[0]) throw createError('Payment record not found for this order', 404);

    const payment = paymentRes.rows[0];
    if (payment.status === 'COMPLETED') throw createError('Payment already completed', 409);

    // Simulate occasional payment failure (10% chance)
    const simulateFailure = Math.random() < 0.10;
    if (simulateFailure) {
      await client.query(
        `UPDATE payments SET status = 'FAILED', updated_at = NOW() WHERE payment_id = $1`,
        [payment.payment_id]
      );
      await client.query('COMMIT');
      throw createError('Payment simulation failed — please try again', 402);
    }

    // Process successfully
    const updatedRes = await client.query(
      `UPDATE payments SET status = 'COMPLETED', updated_at = NOW()
       WHERE payment_id = $1 RETURNING *`,
      [payment.payment_id]
    );

    await client.query('COMMIT');
    return updatedRes.rows[0];
  } catch (err) {
    if (!err.statusCode || err.statusCode !== 402) {
      await client.query('ROLLBACK');
    }
    throw err;
  } finally {
    client.release();
  }
};

const getPaymentByOrderId = async (order_id) => {
  const result = await query(
    `SELECT p.*, o.status AS order_status, o.user_id
     FROM payments p
     JOIN orders o ON p.order_id = o.order_id
     WHERE p.order_id = $1`,
    [order_id]
  );
  if (!result.rows[0]) throw createError('Payment not found', 404);
  return result.rows[0];
};

const getAllPayments = async ({ page = 1, limit = 20 } = {}) => {
  const offset = (page - 1) * limit;
  const result = await query(
    `SELECT p.*, o.status AS order_status, u.name AS user_name
     FROM payments p
     JOIN orders o ON p.order_id = o.order_id
     JOIN users u ON o.user_id = u.user_id
     ORDER BY p.created_at DESC LIMIT $1 OFFSET $2`,
    [limit, offset]
  );
  const count = await query('SELECT COUNT(*) FROM payments');
  return {
    data: result.rows,
    total: parseInt(count.rows[0].count),
    page,
    limit,
  };
};

module.exports = { processPayment, getPaymentByOrderId, getAllPayments };
