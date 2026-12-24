require('dotenv').config();
const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const flash = require('connect-flash');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));

app.use(
  session({
    secret: process.env.SESSION_SECRET || 'change_me',
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true }
  })
);
app.use(flash());

app.use('/admin', require('./routes/admin'));
app.use('/', require('./routes/products'));

// Catch-all 404 handler for unknown URLs
app.use((req, res) => {
  res.status(404).render('404', { storeName: 'Uniworth' });
});

// Error-handling middleware (four parameters) - registered last
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).render('500', { storeName: 'Uniworth' });
});

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('Connected to MongoDB');
    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Could not connect to MongoDB: ' + err.message);
    process.exit(1);
  });
