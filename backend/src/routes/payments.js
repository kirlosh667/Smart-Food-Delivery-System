const express = require('express');
const { body, param } = require('express-validator');
const { validate } = require('../middleware/validate');
const paymentService = require('../services/paymentService');

const router = express.Router();

// GET /payments — list all payments (admin)
router.get('/', async (req, res, next) => {
  try {
    const page  = parseInt(req.query.page  || '1');
    const limit = parseInt(req.query.limit || '20');
    const result = await paymentService.getAllPayments({ page, limit });
    res.json({ success: true, ...result });
  } catch (err) { next(err); }
});

// POST /payments — simulate payment
router.post('/',
  [
    body('order_id').isInt({ min: 1 }).withMessage('Valid order_id required'),
  ],
  validate,
  async (req, res, next) => {
    try {
      const payment = await paymentService.processPayment(req.body);
      res.status(200).json({ success: true, data: payment });
    } catch (err) { next(err); }
  }
);

// GET /payments/:order_id
router.get('/:order_id',
  [param('order_id').isInt({ min: 1 })],
  validate,
  async (req, res, next) => {
    try {
      const payment = await paymentService.getPaymentByOrderId(req.params.order_id);
      res.json({ success: true, data: payment });
    } catch (err) { next(err); }
  }
);

module.exports = router;
