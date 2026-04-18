const express = require('express');
const { body, param, query } = require('express-validator');
const { validate } = require('../middleware/validate');
const userService = require('../services/userService');

const router = express.Router();

// POST /users — create user
router.post('/',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('phone').optional().trim(),
    body('address').optional().trim(),
  ],
  validate,
  async (req, res, next) => {
    try {
      const user = await userService.createUser(req.body);
      res.status(201).json({ success: true, data: user });
    } catch (err) { next(err); }
  }
);

// GET /users — list all users (paginated)
router.get('/',
  async (req, res, next) => {
    try {
      const page  = parseInt(req.query.page  || '1');
      const limit = parseInt(req.query.limit || '20');
      const result = await userService.getAllUsers({ page, limit });
      res.json({ success: true, ...result });
    } catch (err) { next(err); }
  }
);

// GET /users/:id — get user by ID
router.get('/:id',
  [param('id').isInt({ min: 1 }).withMessage('User ID must be a positive integer')],
  validate,
  async (req, res, next) => {
    try {
      const user = await userService.getUserById(req.params.id);
      res.json({ success: true, data: user });
    } catch (err) { next(err); }
  }
);

// GET /users/:id/orders — get user order history
router.get('/:id/orders',
  [param('id').isInt({ min: 1 })],
  validate,
  async (req, res, next) => {
    try {
      const { placeOrder, getUserOrders } = require('../services/orderService');
      const page  = parseInt(req.query.page  || '1');
      const limit = parseInt(req.query.limit || '20');
      const result = await getUserOrders(req.params.id, { page, limit });
      res.json({ success: true, ...result });
    } catch (err) { next(err); }
  }
);

module.exports = router;
