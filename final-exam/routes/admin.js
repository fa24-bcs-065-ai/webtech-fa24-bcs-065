const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/Product');
const requireAdmin = require('../middleware/auth');

const router = express.Router();

// GET /admin/login - public, shows login form
router.get('/login', (req, res) => {
  res.render('admin/login', {
    storeName: 'Uniworth',
    error: req.flash('error')
  });
});

// POST /admin/login - public, checks ADMIN_PASSWORD
router.post('/login', (req, res) => {
  const password = String(req.body.password || '');

  if (password === process.env.ADMIN_PASSWORD) {
    req.session.isAdmin = true;
    return res.redirect('/admin/products');
  }

  return res.status(401).render('admin/login', {
    storeName: 'Uniworth',
    error: ['Invalid password.']
  });
});

// Everything below this line requires an active admin session
router.use(requireAdmin);

// POST /admin/logout - destroys the session
router.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/admin/login');
  });
});

function collectErrors(err) {
  if (err.name === 'ValidationError') {
    return Object.values(err.errors).map((e) => e.message);
  }
  if (err.name === 'CastError') {
    return [`Invalid value for "${err.path}".`];
  }
  return null;
}

// GET /admin/products - list all products
router.get('/products', async (req, res, next) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.render('admin/products', {
      storeName: 'Uniworth',
      products,
      success: req.flash('success')
    });
  } catch (err) {
    next(err);
  }
});

// GET /admin/products/new - blank create form
router.get('/products/new', (req, res) => {
  res.render('admin/product-form', {
    storeName: 'Uniworth',
    mode: 'new',
    productId: null,
    values: {},
    errors: []
  });
});

// POST /admin/products - create a product
router.post('/products', async (req, res, next) => {
  try {
    const { name, price, category, image, description, stock } = req.body;
    await Product.create({ name, price, category, image, description, stock });
    req.flash('success', 'Product created');
    res.redirect('/admin/products');
  } catch (err) {
    const errors = collectErrors(err);
    if (errors) {
      return res.status(422).render('admin/product-form', {
        storeName: 'Uniworth',
        mode: 'new',
        productId: null,
        values: req.body,
        errors
      });
    }
    next(err);
  }
});

// GET /admin/products/:id/edit - edit form pre-filled
router.get('/products/:id/edit', async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).render('404', { storeName: 'Uniworth' });
    }

    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).render('404', { storeName: 'Uniworth' });
    }

    res.render('admin/product-form', {
      storeName: 'Uniworth',
      mode: 'edit',
      productId: product._id,
      values: product,
      errors: []
    });
  } catch (err) {
    next(err);
  }
});

// POST /admin/products/:id - update a product
router.post('/products/:id', async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).render('404', { storeName: 'Uniworth' });
    }

    const { name, price, category, image, description, stock } = req.body;

    const updated = await Product.findByIdAndUpdate(
      req.params.id,
      { name, price, category, image, description, stock },
      { new: true, runValidators: true, context: 'query' }
    );

    if (!updated) {
      return res.status(404).render('404', { storeName: 'Uniworth' });
    }

    req.flash('success', 'Product updated');
    res.redirect('/admin/products');
  } catch (err) {
    const errors = collectErrors(err);
    if (errors) {
      return res.status(422).render('admin/product-form', {
        storeName: 'Uniworth',
        mode: 'edit',
        productId: req.params.id,
        values: Object.assign({}, req.body, { _id: req.params.id }),
        errors
      });
    }
    next(err);
  }
});

// POST /admin/products/:id/delete - remove a product
router.post('/products/:id/delete', async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).render('404', { storeName: 'Uniworth' });
    }

    const deleted = await Product.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).render('404', { storeName: 'Uniworth' });
    }

    req.flash('success', 'Product deleted');
    res.redirect('/admin/products');
  } catch (err) {
    next(err);
  }
});

module.exports = router;
