const express = require('express');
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

// Task 6 will add GET/POST /admin/products routes below this line

module.exports = router;
