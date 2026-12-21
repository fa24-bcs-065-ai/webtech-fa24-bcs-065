const express = require('express');
const Product = require('../models/Product');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const filter = {};

    if (req.query.category) {
      filter.category = req.query.category;
    }

    if (req.query.featured === 'true') {
      filter.featured = true;
    }

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.max(0, parseInt(req.query.limit, 10) || 0); // 0 = return everything

    const total = await Product.countDocuments(filter);
    let query = Product.find(filter).select('-_id -__v').sort({ id: 1 });

    if (limit > 0) {
      query = query.skip((page - 1) * limit).limit(limit);
    }

    const products = await query;
    const pages = limit > 0 ? Math.max(1, Math.ceil(total / limit)) : 1;

    res.status(200).json({ products: products, total: total, page: page, pages: pages });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error.' });
  }
});

router.get('/:id', async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id)) {
    return res.status(400).json({ message: 'Product id must be a whole number.' });
  }

  try {
    const product = await Product.findOne({ id: id }).select('-_id -__v');

    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    res.status(200).json(product);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error.' });
  }
});

module.exports = router;
