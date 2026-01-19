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
      message: 'Quantidade deve ser um número inteiro'
    }
  },
  unitPrice: {
    type: Number,
    required: [true, 'Unit price is required'],
    min: [0.01, 'Valor unitário deve ser pelo menos 0.01']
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
      message: 'Cliente não pode ser vazio'
    }
  },
  items: {
    type: [itemSchema],
    required: [true, 'Items are required'],
    validate: {
      validator: function(v) {
        return Array.isArray(v) && v.length >= 1;
      },
      message: 'Pedido deve ter pelo menos 1 item'
    }
  },
  total: {
    type: Number,
    required: false,
    min: 0
  },
  status: {
    type: String,
    enum: {
      values: ['Pendente', 'Processado'],
      message: 'O Status deve ser Pendente ou Processado'
    },
    default: 'Pendente'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

orderSchema.pre('save', async function(next) {
  if (this.items && this.items.length > 0) {
    this.total = this.items.reduce((acc, item) => {
      return acc + (item.quantity * item.unitPrice);
    }, 0);
    this.total = Math.round(this.total * 100) / 100;
  }
});

orderSchema.pre('findOneAndUpdate', async function(next) {
  const update = this.getUpdate();
  if (update.items && Array.isArray(update.items)) {
    const total = update.items.reduce((acc, item) => {
      return acc + (item.quantity * item.unitPrice);
    }, 0);
    update.total = Math.round(total * 100) / 100;
  }
});

const Order = mongoose.model('Order', orderSchema);

module.exports = Order;