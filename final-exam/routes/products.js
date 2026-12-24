const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/Product');

const router = express.Router();
const PRODUCTS_PER_PAGE = 5; // S = (N mod 4) + 4, N = 65 -> S = 5
const LOW_STOCK_THRESHOLD = 7; // L = (N mod 6) + 2, N = 65 -> L = 7

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// GET / - home page: search, filter, sort, paginate products from the database
router.get('/', async (req, res, next) => {
  try {
    const q = (req.query.q || '').trim();
    const category = (req.query.category || '').trim();
    const sort = ['price_asc', 'price_desc', 'newest'].includes(req.query.sort)
      ? req.query.sort
      : 'newest';

    const filter = {};
    if (q) {
      filter.name = { $regex: escapeRegex(q), $options: 'i' };
    }
    if (category) {
      filter.category = category;
    }

    let sortOption = { createdAt: -1 };
    if (sort === 'price_asc') sortOption = { price: 1 };
    if (sort === 'price_desc') sortOption = { price: -1 };

    const total = await Product.countDocuments(filter);
    const totalPages = Math.max(1, Math.ceil(total / PRODUCTS_PER_PAGE));

    let page = parseInt(req.query.page, 10);
    if (!Number.isInteger(page) || page < 1) page = 1;
    if (page > totalPages) page = totalPages;

    const products = await Product.find(filter)
      .sort(sortOption)
      .skip((page - 1) * PRODUCTS_PER_PAGE)
      .limit(PRODUCTS_PER_PAGE);

    const categories = await Product.distinct('category');

    res.render('index', {
      storeName: 'Uniworth',
      products,
      total,
      page,
      totalPages,
      q,
      category,
      sort,
      categories,
      lowStockThreshold: LOW_STOCK_THRESHOLD
    });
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
