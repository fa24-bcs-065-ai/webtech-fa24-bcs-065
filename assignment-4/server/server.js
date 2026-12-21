const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const config = require('./config');
const logger = require('./middleware/logger');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '..', 'views'));

app.use(logger);
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

app.use('/api/products', require('./routes/products'));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/orders', require('./routes/orders'));

app.use('/api', (req, res) => {
  res.status(404).json({ message: 'API route not found.' });
});

app.get('/', (req, res) => {
  res.render('index', { storeName: 'Uniworth' });
});

app.get('/product', (req, res) => {
  res.render('product', { storeName: 'Uniworth' });
});

app.get('/products', (req, res) => {
  res.render('products', { storeName: 'Uniworth' });
});

app.get('/cart', (req, res) => {
  res.render('cart', { storeName: 'Uniworth' });
});

app.get('/login', (req, res) => {
  res.render('login', { storeName: 'Uniworth' });
});

app.get('/register', (req, res) => {
  res.render('register', { storeName: 'Uniworth' });
});

app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Request body is not valid JSON.' });
  }
  console.error(err);
  res.status(500).json({ message: 'Server error.' });
});

mongoose
  .connect(config.MONGO_URL)
  .then(() => {
    console.log('Connected to MongoDB');
    app.listen(config.PORT, () => {
      console.log('Server running at http://localhost:' + config.PORT);
    });
  })
  .catch((err) => {
    console.error('Could not connect to MongoDB: ' + err.message);
  });
