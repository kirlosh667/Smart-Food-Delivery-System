-- ============================================================
-- Smart Food Delivery System — Sample Seed Data
-- ============================================================

-- Users
INSERT INTO users (name, email, phone, address) VALUES
  ('Alice Johnson',   'alice@example.com',   '+1-555-0101', '123 Maple St, New York, NY 10001'),
  ('Bob Smith',       'bob@example.com',     '+1-555-0102', '456 Oak Ave, Brooklyn, NY 11201'),
  ('Carol Williams',  'carol@example.com',   '+1-555-0103', '789 Pine Rd, Queens, NY 11354'),
  ('David Brown',     'david@example.com',   '+1-555-0104', '321 Elm St, Manhattan, NY 10002'),
  ('Eva Martinez',    'eva@example.com',     '+1-555-0105', '654 Cedar Blvd, Bronx, NY 10451');

-- Restaurants
INSERT INTO restaurants (name, location) VALUES
  ('Bella Italia',        '10 Pasta Lane, Little Italy, NY'),
  ('Spice Garden',        '22 Curry Road, Jackson Heights, NY'),
  ('Burger Palace',       '88 Beef Blvd, Midtown, NY'),
  ('Sushi Zen',           '45 Sakura St, East Village, NY'),
  ('Dragon Wok',          '77 Noodle Ave, Chinatown, NY');

-- Menu Items
INSERT INTO menu_items (restaurant_id, name, price, availability) VALUES
  -- Bella Italia
  (1, 'Margherita Pizza',   12.99, TRUE),
  (1, 'Pasta Carbonara',    14.50, TRUE),
  (1, 'Tiramisu',            6.99, TRUE),
  (1, 'Garlic Bread',        3.50, TRUE),
  -- Spice Garden
  (2, 'Chicken Tikka Masala', 15.99, TRUE),
  (2, 'Vegetable Biryani',    13.50, TRUE),
  (2, 'Naan Bread',            2.99, TRUE),
  (2, 'Mango Lassi',           4.50, TRUE),
  -- Burger Palace
  (3, 'Classic Burger',       11.99, TRUE),
  (3, 'Double Smash Burger',  14.99, TRUE),
  (3, 'Loaded Fries',          5.99, TRUE),
  (3, 'Vanilla Milkshake',     5.50, TRUE),
  -- Sushi Zen
  (4, 'Salmon Sashimi',       18.99, TRUE),
  (4, 'Dragon Roll',          16.50, TRUE),
  (4, 'Miso Soup',             3.99, TRUE),
  (4, 'Edamame',               4.50, TRUE),
  -- Dragon Wok
  (5, 'Kung Pao Chicken',     13.99, TRUE),
  (5, 'Beef Fried Rice',      12.50, TRUE),
  (5, 'Spring Rolls',          6.99, TRUE),
  (5, 'Wonton Soup',           7.50, TRUE);

-- Delivery Agents
INSERT INTO delivery_agents (name, status) VALUES
  ('James Walker',  'AVAILABLE'),
  ('Lisa Chen',     'AVAILABLE'),
  ('Marcus Davis',  'AVAILABLE'),
  ('Nina Patel',    'AVAILABLE'),
  ('Oscar Nguyen',  'AVAILABLE');

-- Sample Order (Alice orders from Bella Italia)
INSERT INTO orders (user_id, status) VALUES (1, 'DELIVERED');

INSERT INTO order_items (order_id, item_id, quantity) VALUES
  (1, 1, 1),  -- Margherita Pizza x1
  (1, 2, 2),  -- Pasta Carbonara x2
  (1, 4, 1);  -- Garlic Bread x1

INSERT INTO deliveries (order_id, agent_id, assigned_at, delivered_at) VALUES
  (1, 1, NOW() - INTERVAL '2 hours', NOW() - INTERVAL '1 hour');

INSERT INTO payments (order_id, amount, status) VALUES
  (1, 46.49, 'COMPLETED');

-- Sample Order 2 (Bob orders from Burger Palace)
INSERT INTO orders (user_id, status) VALUES (2, 'OUT_FOR_DELIVERY');

INSERT INTO order_items (order_id, item_id, quantity) VALUES
  (2, 9,  2),  -- Classic Burger x2
  (2, 11, 1),  -- Loaded Fries x1
  (2, 12, 2);  -- Vanilla Milkshake x2

INSERT INTO deliveries (order_id, agent_id, assigned_at) VALUES
  (2, 2, NOW() - INTERVAL '30 minutes');

INSERT INTO payments (order_id, amount, status) VALUES
  (2, 52.97, 'COMPLETED');

-- Sample Order 3 (Carol orders from Sushi Zen — still PREPARING)
INSERT INTO orders (user_id, status) VALUES (3, 'PREPARING');

INSERT INTO order_items (order_id, item_id, quantity) VALUES
  (3, 13, 1),  -- Salmon Sashimi
  (3, 14, 2),  -- Dragon Roll
  (3, 15, 2);  -- Miso Soup

INSERT INTO payments (order_id, amount, status) VALUES
  (3, 59.46, 'PENDING');
