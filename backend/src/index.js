require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const helmet  = require('helmet');

const { consoleLogger, fileLogger, log } = require('./config/logger');
const { errorHandler, notFound }         = require('./middleware/errorHandler');

// Routes
const userRoutes       = require('./routes/users');
const restaurantRoutes = require('./routes/restaurants');
const menuItemRoutes   = require('./routes/menuItems');
const orderRoutes      = require('./routes/orders');
const deliveryRoutes   = require('./routes/deliveries');
const paymentRoutes    = require('./routes/payments');

const app = express();

// ─── Security ────────────────────────────────────────────────
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));

// ─── Body Parsing ─────────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ─── Logging ──────────────────────────────────────────────────
app.use(consoleLogger);
app.use(fileLogger);

// ─── Health Check ─────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'Smart Food Delivery API',
    timestamp: new Date().toISOString(),
  });
});

// ─── API Routes ───────────────────────────────────────────────
const API = '/api/v1';
app.use(`${API}/users`,        userRoutes);
app.use(`${API}/restaurants`,  restaurantRoutes);
app.use(`${API}/menu-items`,   menuItemRoutes);
app.use(`${API}/orders`,       orderRoutes);
app.use(`${API}/deliveries`,   deliveryRoutes);
app.use(`${API}/payments`,     paymentRoutes);

// ─── Error Handling ───────────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

// ─── Start ────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  log.info(`🚀 Smart Food Delivery API running on http://localhost:${PORT}`);
  log.info(`📋 Health check: http://localhost:${PORT}/health`);
});

module.exports = app;
