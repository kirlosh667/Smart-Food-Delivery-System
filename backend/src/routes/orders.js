const express = require('express');
const { body, param } = require('express-validator');
const { validate } = require('../middleware/validate');
const orderService = require('../services/orderService');

const router = express.Router();

// POST /orders — place order
router.post('/',
  [
    body('user_id').isInt({ min: 1 }).withMessage('Valid user_id required'),
    body('items').isArray({ min: 1 }).withMessage('At least one item required'),
    body('items.*.item_id').isInt({ min: 1 }).withMessage('Each item must have a valid item_id'),
    body('items.*.quantity').isInt({ min: 1 }).withMessage('Each item must have quantity >= 1'),
  ],
  validate,
  async (req, res, next) => {
    try {
      const result = await orderService.placeOrder(req.body);
      res.status(201).json({ success: true, data: result });
    } catch (err) { next(err); }
  }
);

// GET /orders — list all orders (admin)
router.get('/', async (req, res, next) => {
  try {
    const page  = parseInt(req.query.page  || '1');
    const limit = parseInt(req.query.limit || '20');
    const result = await orderService.getAllOrders({ page, limit });
    res.json({ success: true, ...result });
  } catch (err) { next(err); }
});

// GET /orders/:id
router.get('/:id',
  [param('id').isInt({ min: 1 })],
  validate,
  async (req, res, next) => {
    try {
      const order = await orderService.getOrderById(req.params.id);
      res.json({ success: true, data: order });
    } catch (err) { next(err); }
  }
);

// PATCH /orders/:id/status
router.patch('/:id/status',
  [
    param('id').isInt({ min: 1 }),
    body('status').notEmpty().withMessage('Status is required'),
  ],
  validate,
  async (req, res, next) => {
    try {
      const order = await orderService.updateOrderStatus(req.params.id, req.body.status);
      res.json({ success: true, data: order });
    } catch (err) { next(err); }
  }
);

module.exports = router;
