const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [
    {
      productId: Number,
      name: String,
      price: Number,
      qty: Number,
      size: String
    }
  ],
  total: { type: Number, required: true },
  customer: {
    name: String,
    email: String,
    phone: String,
    address: String
  },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Order', orderSchema);
