const path = require('path');
const express = require('express');
const products = require('./products.json');

const app = express();
const PORT = 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.static(__dirname));

app.get('/', (req, res) => {
  res.render('index', { storeName: 'Uniworth' });
});

app.get('/product', (req, res) => {
  const idParam = Number(req.query.id);
  const selectedProduct = products.find((p) => p.id === idParam) || products[0];
  res.render('product', { storeName: 'Uniworth', product: selectedProduct });
});

app.get('/cart', (req, res) => {
  res.render('cart', { storeName: 'Uniworth' });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
