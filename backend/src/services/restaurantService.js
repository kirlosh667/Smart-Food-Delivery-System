const { query } = require('../config/db');
const { createError } = require('../middleware/errorHandler');

const createRestaurant = async ({ name, location }) => {
  const result = await query(
    `INSERT INTO restaurants (name, location) VALUES ($1, $2) RETURNING *`,
    [name, location]
  );
  return result.rows[0];
};

const getAllRestaurants = async ({ page = 1, limit = 20, search = '' } = {}) => {
  const offset = (page - 1) * limit;
  const searchParam = `%${search}%`;
  const result = await query(
    `SELECT * FROM restaurants
     WHERE name ILIKE $1 OR location ILIKE $1
     ORDER BY created_at DESC LIMIT $2 OFFSET $3`,
    [searchParam, limit, offset]
  );
  const count = await query(
    `SELECT COUNT(*) FROM restaurants WHERE name ILIKE $1 OR location ILIKE $1`,
    [searchParam]
  );
  return {
    data: result.rows,
    total: parseInt(count.rows[0].count),
    page,
    limit,
  };
};

const getRestaurantById = async (id) => {
  const result = await query(
    `SELECT * FROM restaurants WHERE restaurant_id = $1`,
    [id]
  );
  if (!result.rows[0]) throw createError('Restaurant not found', 404);
  return result.rows[0];
};

const getRestaurantMenu = async (id) => {
  await getRestaurantById(id);
  const result = await query(
    `SELECT mi.*, r.name AS restaurant_name
     FROM menu_items mi
     JOIN restaurants r ON mi.restaurant_id = r.restaurant_id
     WHERE mi.restaurant_id = $1
     ORDER BY mi.name`,
    [id]
  );
  return result.rows;
};

module.exports = { createRestaurant, getAllRestaurants, getRestaurantById, getRestaurantMenu };
