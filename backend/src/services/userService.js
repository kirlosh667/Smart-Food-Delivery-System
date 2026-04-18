const { query } = require('../config/db');
const { createError } = require('../middleware/errorHandler');

const createUser = async ({ name, email, phone, address }) => {
  const result = await query(
    `INSERT INTO users (name, email, phone, address)
     VALUES ($1, $2, $3, $4) RETURNING *`,
    [name, email, phone, address]
  );
  return result.rows[0];
};

const getUserById = async (id) => {
  const result = await query(
    `SELECT * FROM users WHERE user_id = $1`,
    [id]
  );
  if (!result.rows[0]) throw createError('User not found', 404);
  return result.rows[0];
};

const getAllUsers = async ({ page = 1, limit = 20 } = {}) => {
  const offset = (page - 1) * limit;
  const result = await query(
    `SELECT user_id, name, email, phone, address, created_at
     FROM users ORDER BY created_at DESC LIMIT $1 OFFSET $2`,
    [limit, offset]
  );
  const count = await query('SELECT COUNT(*) FROM users');
  return {
    data: result.rows,
    total: parseInt(count.rows[0].count),
    page,
    limit,
  };
};

module.exports = { createUser, getUserById, getAllUsers };
