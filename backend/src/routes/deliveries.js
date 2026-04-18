const express = require('express');
const { body, param } = require('express-validator');
const { validate } = require('../middleware/validate');
const deliveryService = require('../services/deliveryService');

const router = express.Router();

// GET /deliveries — list all deliveries
router.get('/', async (req, res, next) => {
  try {
    const page  = parseInt(req.query.page  || '1');
    const limit = parseInt(req.query.limit || '20');
    const result = await deliveryService.getAllDeliveries({ page, limit });
    res.json({ success: true, ...result });
  } catch (err) { next(err); }
});

// GET /deliveries/agents — list all delivery agents
router.get('/agents', async (req, res, next) => {
  try {
    const agents = await deliveryService.getDeliveryAgents();
    res.json({ success: true, data: agents });
  } catch (err) { next(err); }
});

// POST /deliveries/assign — auto-assign delivery agent
router.post('/assign',
  [
    body('order_id').isInt({ min: 1 }).withMessage('Valid order_id required'),
  ],
  validate,
  async (req, res, next) => {
    try {
      const result = await deliveryService.assignDelivery(req.body);
      res.status(201).json({ success: true, data: result });
    } catch (err) { next(err); }
  }
);

// PATCH /deliveries/:id/status — update delivery status
router.patch('/:id/status',
  [
    param('id').isInt({ min: 1 }),
    body('status').notEmpty().withMessage('Status is required'),
  ],
  validate,
  async (req, res, next) => {
    try {
      const result = await deliveryService.updateDeliveryStatus(req.params.id, req.body.status);
      res.json({ success: true, data: result });
    } catch (err) { next(err); }
  }
);

module.exports = router;
