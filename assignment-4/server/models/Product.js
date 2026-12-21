const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  id: { type: Number, required: true, unique: true },
  name: { type: String, required: true },
  price: { type: Number, required: true },
  image: { type: String, default: '' },
  sku: { type: String, default: '' },
  description: { type: String, default: '' },
  category: { type: String, default: 'general' },
  featured: { type: Boolean, default: false }
});

module.exports = mongoose.model('Product', productSchema);
