const express = require('express');
const { body, param } = require('express-validator');
const { validate } = require('../middleware/validate');
const restaurantService = require('../services/restaurantService');

const router = express.Router();

// POST /restaurants
router.post('/',
  [
    body('name').trim().notEmpty().withMessage('Restaurant name is required'),
    body('location').trim().notEmpty().withMessage('Location is required'),
  ],
  validate,
  async (req, res, next) => {
    try {
      const restaurant = await restaurantService.createRestaurant(req.body);
      res.status(201).json({ success: true, data: restaurant });
    } catch (err) { next(err); }
  }
);

// GET /restaurants
router.get('/', async (req, res, next) => {
  try {
    const page   = parseInt(req.query.page   || '1');
    const limit  = parseInt(req.query.limit  || '20');
    const search = req.query.search || '';
    const result = await restaurantService.getAllRestaurants({ page, limit, search });
    res.json({ success: true, ...result });
  } catch (err) { next(err); }
});

// GET /restaurants/:id
router.get('/:id',
  [param('id').isInt({ min: 1 })],
  validate,
  async (req, res, next) => {
    try {
      const restaurant = await restaurantService.getRestaurantById(req.params.id);
      res.json({ success: true, data: restaurant });
    } catch (err) { next(err); }
  }
);

// GET /restaurants/:id/menu
router.get('/:id/menu',
  [param('id').isInt({ min: 1 })],
  validate,
  async (req, res, next) => {
    try {
      const menu = await restaurantService.getRestaurantMenu(req.params.id);
      res.json({ success: true, data: menu });
    } catch (err) { next(err); }
  }
);

module.exports = router;
