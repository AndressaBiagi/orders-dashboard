const Order = require('../models/Order');

/**
 * POST /api/orders
 * Create a new order
 */
exports.createOrder = async (req, res, next) => {
  try {
    const { customer, items } = req.body;

    // Validation
    if (!customer?.trim()) {
      const err = new Error('Customer is required and must be a non-empty string');
      err.status = 400;
      return next(err);
    }

    if (!Array.isArray(items) || items.length === 0) {
      const err = new Error('Items must be a non-empty array');
      err.status = 400;
      return next(err);
    }

    // Create order with default status 'Pendente'
    const newOrder = new Order({
      customer: customer.trim(),
      items,
      status: 'Pendente'
    });

    await newOrder.save();

    return res.status(201).json({
      success: true,
      message: 'Order created successfully',
      data: newOrder
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/orders
 * Get all orders sorted by creation date (descending)
 */
exports.getAllOrders = async (req, res, next) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: 'Orders retrieved successfully',
      data: orders,
      count: orders.length
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/orders/:id/status
 * Update order status
 */
exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // Validation: status is required
    if (!status) {
      const err = new Error('Status is required');
      err.status = 400;
      return next(err);
    }

    // Validation: status must be valid
    const validStatuses = ['Pendente', 'Processado'];
    if (!validStatuses.includes(status)) {
      const err = new Error(`Status must be one of: ${validStatuses.join(', ')}`);
      err.status = 400;
      return next(err);
    }

    // Validation: check if order exists and update
    const updatedOrder = await Order.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
    );

    if (!updatedOrder) {
      const err = new Error('Order not found');
      err.status = 404;
      return next(err);
    }

    return res.status(200).json({
      success: true,
      message: 'Order status updated successfully',
      data: updatedOrder
    });
  } catch (error) {
    next(error);
  }
};