const express = require('express');
const Product = require('../models/Product');
const Order = require('../models/Order');
const authRequired = require('../middleware/auth');

const router = express.Router();

router.post('/', authRequired, async (req, res) => {
  const items = req.body.items;
  const customer = req.body.customer || {};

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: 'Your cart is empty.' });
  }

  const customerInfo = {
    name: String(customer.name || '').trim(),
    email: String(customer.email || '').trim(),
    phone: String(customer.phone || '').trim(),
    address: String(customer.address || '').trim()
  };

  if (!customerInfo.name || !customerInfo.email || !customerInfo.phone || !customerInfo.address) {
    return res.status(400).json({ message: 'Please fill in all delivery details.' });
  }

  try {
    const orderItems = [];
    let total = 0;

    for (const item of items) {
      const id = Number(item.id);
      const qty = Number(item.qty);
      const size = String(item.size || '').trim();

      if (!Number.isInteger(id) || !Number.isInteger(qty) || qty < 1) {
        return res.status(400).json({ message: 'Invalid item in cart.' });
      }

      if (!size) {
        return res.status(400).json({ message: 'Please select a size for every item before checking out.' });
      }

      const product = await Product.findOne({ id: id });
      if (!product) {
        return res.status(400).json({ message: 'Product ' + id + ' does not exist.' });
      }

      orderItems.push({
        productId: product.id,
        name: product.name,
        price: product.price,
        qty: qty,
        size: size
      });
      total = total + product.price * qty;
    }

    const order = await Order.create({
      user: req.userId,
      items: orderItems,
      total: total,
      customer: customerInfo
    });

    res.status(201).json({
      message: 'Order placed successfully.',
      orderId: order._id,
      total: total
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error.' });
  }
});

module.exports = router;
