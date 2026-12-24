require('dotenv').config();
const path = require('path');
const express = require('express');
const mongoose = require('mongoose');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));

// Dummy data for now — Task 3 replaces this with real DB reads via Product.find()
const dummyProducts = [
  {
    _id: '1',
    name: 'Crew Neck Shirt',
    price: 3500,
    image: 'https://dummyimage.com/600x600/eeeeee/999999.png&text=Crew+Neck+Shirt',
    category: 'shirts',
    description: 'A premium crew neck shirt crafted from high quality fabric.',
    stock: 10
  }
];

app.get('/', (req, res) => {
  res.render('index', { storeName: 'Uniworth', products: dummyProducts });
});

app.get('/products/:id', (req, res) => {
  const product = dummyProducts.find(p => p._id === req.params.id) || dummyProducts[0];
  res.render('product', { storeName: 'Uniworth', product });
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
