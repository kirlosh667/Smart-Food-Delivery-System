# 🍔 FoodRush — Smart Food Delivery System

A full-stack food delivery platform with real-time order tracking, delivery management, and payment simulation.

## 🏗️ Tech Stack

| Layer      | Technology              |
|------------|-------------------------|
| Frontend   | React + Vite + CSS      |
| Backend    | Node.js + Express.js    |
| Database   | PostgreSQL               |
| API Style  | REST (JSON)             |

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL 14+

### 1. Database Setup
```sql
-- Create the database
CREATE DATABASE food_delivery;

-- Connect and run schema + seed
\i backend/database/schema.sql
\i backend/database/seed.sql
```

### 2. Backend
```bash
cd backend
cp .env.example .env        # Edit with your DB credentials
npm install
npm start                   # http://localhost:5000
```

### 3. Frontend
```bash
cd frontend
npm install
npm run dev                 # http://localhost:5173
```

## 📋 API Endpoints

| Method | Endpoint                    | Description            |
|--------|-----------------------------|------------------------|
| POST   | /api/v1/users               | Create user            |
| GET    | /api/v1/users/:id           | Get user               |
| GET    | /api/v1/users/:id/orders    | User order history     |
| GET    | /api/v1/restaurants         | List restaurants       |
| POST   | /api/v1/restaurants         | Add restaurant         |
| GET    | /api/v1/restaurants/:id/menu| Get restaurant menu    |
| POST   | /api/v1/menu-items          | Add menu item          |
| POST   | /api/v1/orders              | Place order            |
| GET    | /api/v1/orders/:id          | Order details          |
| PATCH  | /api/v1/orders/:id/status   | Update order status    |
| POST   | /api/v1/deliveries/assign   | Assign delivery agent  |
| PATCH  | /api/v1/deliveries/:id/status| Update delivery status|
| POST   | /api/v1/payments            | Process payment        |
| GET    | /api/v1/payments/:order_id  | Get payment info       |

## 📱 UI Pages

- **/** — Home: restaurant discovery with search
- **/restaurant/:id** — Restaurant menu + add to cart
- **/cart** — Cart with order placement
- **/orders** — Order history + live tracking
- **/admin** — Admin panel (CRUD for restaurants/menu/orders/users)
- **/delivery** — Delivery dashboard (agent management)
- **/login** — Sign in / Sign up

## 🗄️ Database Schema (3NF)

```
users → orders → order_items → menu_items → restaurants
                ↓
           deliveries → delivery_agents
                ↓
            payments
```

## 🧠 Core Business Logic

- **Order Placement**: Atomic transaction — creates order, inserts items, calculates total, creates PENDING payment
- **Delivery Assignment**: Finds first AVAILABLE agent, sets status BUSY, creates delivery record, advances order to PREPARING
- **Payment**: 10% simulated failure rate; duplicate payment prevention via UNIQUE constraint
- **Status Flow**: PLACED → PREPARING → OUT_FOR_DELIVERY → DELIVERED

## 🔒 Features

- ✅ 3NF normalized PostgreSQL schema
- ✅ Indexed FK columns for query performance
- ✅ DB transactions for order + payment integrity
- ✅ Duplicate payment prevention
- ✅ Input validation on all endpoints
- ✅ Centralized error handling
- ✅ Request logging (Morgan)
- ✅ CORS + Helmet security headers
- ✅ Pagination on all list endpoints
