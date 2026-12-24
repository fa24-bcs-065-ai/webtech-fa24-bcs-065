module.exports = function requireAdmin(req, res, next) {
  if (req.session && req.session.isAdmin) {
    return next();
  }

  req.flash('error', 'Please log in first');
  res.redirect('/admin/login');
};
