-- ============================================================
-- Smart Food Delivery System — PostgreSQL Schema (3NF)
-- ============================================================

-- Drop existing tables (safe re-run)
DROP TABLE IF EXISTS payments CASCADE;
DROP TABLE IF EXISTS deliveries CASCADE;
DROP TABLE IF EXISTS order_items CASCADE;
DROP TABLE IF EXISTS orders CASCADE;
DROP TABLE IF EXISTS menu_items CASCADE;
DROP TABLE IF EXISTS delivery_agents CASCADE;
DROP TABLE IF EXISTS restaurants CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- ENUM types
DO $$ BEGIN
  CREATE TYPE order_status AS ENUM ('PLACED', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE agent_status AS ENUM ('AVAILABLE', 'BUSY');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE payment_status AS ENUM ('PENDING', 'COMPLETED', 'FAILED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ============================================================
-- USERS
-- ============================================================
CREATE TABLE users (
  user_id   SERIAL PRIMARY KEY,
  name      VARCHAR(100) NOT NULL,
  email     VARCHAR(150) NOT NULL UNIQUE,
  phone     VARCHAR(20),
  address   TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- RESTAURANTS
-- ============================================================
CREATE TABLE restaurants (
  restaurant_id SERIAL PRIMARY KEY,
  name          VARCHAR(150) NOT NULL,
  location      TEXT NOT NULL,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- MENU ITEMS
-- ============================================================
CREATE TABLE menu_items (
  item_id       SERIAL PRIMARY KEY,
  restaurant_id INTEGER NOT NULL REFERENCES restaurants(restaurant_id) ON DELETE CASCADE,
  name          VARCHAR(150) NOT NULL,
  price         NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
  availability  BOOLEAN NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_menu_items_restaurant_id ON menu_items(restaurant_id);

-- ============================================================
-- DELIVERY AGENTS
-- ============================================================
CREATE TABLE delivery_agents (
  agent_id   SERIAL PRIMARY KEY,
  name       VARCHAR(100) NOT NULL,
  status     agent_status NOT NULL DEFAULT 'AVAILABLE',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- ORDERS
-- ============================================================
CREATE TABLE orders (
  order_id   SERIAL PRIMARY KEY,
  user_id    INTEGER NOT NULL REFERENCES users(user_id) ON DELETE RESTRICT,
  status     order_status NOT NULL DEFAULT 'PLACED',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_orders_user_id ON orders(user_id);

-- ============================================================
-- ORDER ITEMS
-- ============================================================
CREATE TABLE order_items (
  order_item_id SERIAL PRIMARY KEY,
  order_id      INTEGER NOT NULL REFERENCES orders(order_id) ON DELETE CASCADE,
  item_id       INTEGER NOT NULL REFERENCES menu_items(item_id) ON DELETE RESTRICT,
  quantity      INTEGER NOT NULL CHECK (quantity > 0)
);

CREATE INDEX idx_order_items_order_id ON order_items(order_id);
CREATE INDEX idx_order_items_item_id  ON order_items(item_id);

-- ============================================================
-- DELIVERIES
-- ============================================================
CREATE TABLE deliveries (
  delivery_id  SERIAL PRIMARY KEY,
  order_id     INTEGER NOT NULL UNIQUE REFERENCES orders(order_id) ON DELETE CASCADE,
  agent_id     INTEGER NOT NULL REFERENCES delivery_agents(agent_id) ON DELETE RESTRICT,
  assigned_at  TIMESTAMPTZ DEFAULT NOW(),
  delivered_at TIMESTAMPTZ
);

CREATE INDEX idx_deliveries_order_id ON deliveries(order_id);
CREATE INDEX idx_deliveries_agent_id ON deliveries(agent_id);

-- ============================================================
-- PAYMENTS
-- ============================================================
CREATE TABLE payments (
  payment_id SERIAL PRIMARY KEY,
  order_id   INTEGER NOT NULL UNIQUE REFERENCES orders(order_id) ON DELETE CASCADE,
  amount     NUMERIC(10, 2) NOT NULL CHECK (amount >= 0),
  status     payment_status NOT NULL DEFAULT 'PENDING',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_payments_order_id ON payments(order_id);
