const Order = require('../models/Order');

/**
 * POST /api/orders
 * Create a new order
 */
exports.createOrder = async (req, res) => {
  try {
    const { customer, items } = req.body;

    // Validation
    if (!customer?.trim()) {
        return res.status(400).json({
            success: false,
            message: 'Customer is required and must be a non-empty string'
        });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Items must be a non-empty array'
      });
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
    // Handle Mongoose validation errors
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: messages
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message,
      errorType: error.name,
      orderId: req.params.id,
      timestamp: new Date().toISOString(),
    });
  }
};

/**
 * GET /api/orders
 * Get all orders sorted by creation date (descending)
 */
exports.getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: 'Orders retrieved successfully',
      data: orders,
      count: orders.length
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message,
      errorType: error.name,
      orderId: req.params.id,
      timestamp: new Date().toISOString(),
    });
  }
};

/**
 * PATCH /api/orders/:id/status
 * Update order status
 */
exports.updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // Validation: status is required
    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Status is required'
      });
    }

    // Validation: status must be valid
    const validStatuses = ['Pendente', 'Processado'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Status must be one of: ${validStatuses.join(', ')}`
      });
    }

    // Validation: check if order exists and update
    const updatedOrder = await Order.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
    );

    if (!updatedOrder) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Order status updated successfully',
      data: updatedOrder
    });
  } catch (error) {
    // Handle invalid MongoDB ID
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid order ID format'
      });
    }

    // Handle Mongoose validation errors
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: messages
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message,
      errorType: error.name,
      orderId: req.params.id,
      timestamp: new Date().toISOString(),

    });
  }
};