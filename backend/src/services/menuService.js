const { query } = require('../config/db');
const { createError } = require('../middleware/errorHandler');

const createMenuItem = async ({ restaurant_id, name, price, availability = true }) => {
  // Verify restaurant exists
  const restaurantCheck = await query(
    `SELECT restaurant_id FROM restaurants WHERE restaurant_id = $1`,
    [restaurant_id]
  );
  if (!restaurantCheck.rows[0]) throw createError('Restaurant not found', 404);

  const result = await query(
    `INSERT INTO menu_items (restaurant_id, name, price, availability)
     VALUES ($1, $2, $3, $4) RETURNING *`,
    [restaurant_id, name, price, availability]
  );
  return result.rows[0];
};

const getMenuByRestaurant = async (restaurant_id) => {
  const result = await query(
    `SELECT * FROM menu_items WHERE restaurant_id = $1 ORDER BY name`,
    [restaurant_id]
  );
  return result.rows;
};

const getMenuItemById = async (item_id) => {
  const result = await query(
    `SELECT mi.*, r.name AS restaurant_name
     FROM menu_items mi
     JOIN restaurants r ON mi.restaurant_id = r.restaurant_id
     WHERE mi.item_id = $1`,
    [item_id]
  );
  if (!result.rows[0]) throw createError('Menu item not found', 404);
  return result.rows[0];
};

const updateMenuItem = async (item_id, updates) => {
  const { name, price, availability } = updates;
  const result = await query(
    `UPDATE menu_items
     SET name = COALESCE($1, name),
         price = COALESCE($2, price),
         availability = COALESCE($3, availability)
     WHERE item_id = $4 RETURNING *`,
    [name, price, availability, item_id]
  );
  if (!result.rows[0]) throw createError('Menu item not found', 404);
  return result.rows[0];
};

module.exports = { createMenuItem, getMenuByRestaurant, getMenuItemById, updateMenuItem };
