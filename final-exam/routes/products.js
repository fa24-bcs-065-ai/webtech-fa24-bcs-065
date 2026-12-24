const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/Product');

const router = express.Router();

// GET / - home page, lists all products from the database
router.get('/', async (req, res, next) => {
  try {
    const products = await Product.find();
    res.render('index', { storeName: 'Uniworth', products });
  } catch (err) {
    next(err);
  }
});

// GET /products/:id - single product detail page
router.get('/products/:id', async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).render('404', { storeName: 'Uniworth' });
    }

    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).render('404', { storeName: 'Uniworth' });
    }

    const stockStatus = product.stock > 0 ? 'In stock' : 'Out of stock';
    res.render('product', { storeName: 'Uniworth', product, stockStatus });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
