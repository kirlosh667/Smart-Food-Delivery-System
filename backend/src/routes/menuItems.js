const express = require('express');
const { body, param } = require('express-validator');
const { validate } = require('../middleware/validate');
const menuService = require('../services/menuService');

const router = express.Router();

// POST /menu-items
router.post('/',
  [
    body('restaurant_id').isInt({ min: 1 }).withMessage('Valid restaurant_id required'),
    body('name').trim().notEmpty().withMessage('Item name is required'),
    body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
    body('availability').optional().isBoolean(),
  ],
  validate,
  async (req, res, next) => {
    try {
      const item = await menuService.createMenuItem(req.body);
      res.status(201).json({ success: true, data: item });
    } catch (err) { next(err); }
  }
);

// GET /menu-items/:restaurant_id
router.get('/:restaurant_id',
  [param('restaurant_id').isInt({ min: 1 })],
  validate,
  async (req, res, next) => {
    try {
      const items = await menuService.getMenuByRestaurant(req.params.restaurant_id);
      res.json({ success: true, data: items });
    } catch (err) { next(err); }
  }
);

// PATCH /menu-items/:id
router.patch('/:id',
  [param('id').isInt({ min: 1 })],
  validate,
  async (req, res, next) => {
    try {
      const item = await menuService.updateMenuItem(req.params.id, req.body);
      res.json({ success: true, data: item });
    } catch (err) { next(err); }
  }
);

module.exports = router;
