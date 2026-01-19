const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');

/**
 * POST /api/orders
 * Create a new order
 * Body: { customer, items[] }
 * Returns: 201 (created) or 400 (validation error)
 */
router.post('/', orderController.createOrder);

/**
 * GET /api/orders
 * Get all orders sorted by creation date (descending)
 * Returns: 200 (all orders)
 */
router.get('/', orderController.getAllOrders);

/**
 * PATCH /api/orders/:id/status
 * Update order status
 * Body: { status: 'Pendente' | 'Processado' }
 * Returns: 200 (updated) or 404 (not found) or 400 (validation error)
 */
router.patch('/:id/status', orderController.updateOrderStatus);

module.exports = router;
