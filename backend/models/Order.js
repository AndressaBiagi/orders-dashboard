const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema({
  product: {
    type: String,
    required: [true, 'Product is required'],
    trim: true
  },
  quantity: {
    type: Number,
    required: [true, 'Quantity is required'],
    min: [1, 'Quantity must be at least 1'],
    validate: {
      validator: Number.isInteger,
      message: 'Quantity must be an integer'
    }
  },
  unitPrice: {
    type: Number,
    required: [true, 'Unit price is required'],
    min: [0.01, 'Unit price must be greater than 0']
  }
}, { _id: false });

const orderSchema = new mongoose.Schema({
  customer: {
    type: String,
    required: [true, 'Customer is required'],
    trim: true,
    validate: {
      validator: function(v) {
        return v && v.trim().length > 0;
      },
      message: 'Customer cannot be empty'
    }
  },
  items: {
    type: [itemSchema],
    required: [true, 'Items are required'],
    validate: {
      validator: function(v) {
        return Array.isArray(v) && v.length >= 1;
      },
      message: 'Order must have at least 1 item'
    }
  },
  total: {
    type: Number,
    required: true,
    min: 0
  },
  status: {
    type: String,
    enum: {
      values: ['Pendente', 'Processado'],
      message: 'Status must be Pendente or Processado'
    },
    default: 'Pendente'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

orderSchema.pre('save', function(next) {
  if (this.items && this.items.length > 0) {
    this.total = this.items.reduce((acc, item) => {
      return acc + (item.quantity * item.unitPrice);
    }, 0);
    this.total = Math.round(this.total * 100) / 100;
  }
  next();
});

orderSchema.pre('findOneAndUpdate', function(next) {
  const update = this.getUpdate();
  if (update.items && Array.isArray(update.items)) {
    const total = update.items.reduce((acc, item) => {
      return acc + (item.quantity * item.unitPrice);
    }, 0);
    update.total = Math.round(total * 100) / 100;
  }
  next();
});

const Order = mongoose.model('Order', orderSchema);

module.exports = Order;