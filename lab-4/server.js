const path = require('path');
const express = require('express');

const app = express();
const PORT = 3000;

const products = [
  { id: 1, name: 'Crew Neck Shirt', price: 3500 },
  { id: 2, name: 'Formal Trouser', price: 4200 },
  { id: 3, name: 'Winter Sweater', price: 5800 },
  { id: 4, name: 'Denim Jeans', price: 6500 },
  { id: 5, name: 'Casual Shirt', price: 3200 },
  { id: 6, name: 'Baggy Pants', price: 5000 },
  { id: 7, name: 'Suit Jacket', price: 12000 },
  { id: 8, name: 'Polo Shirt', price: 2800 }
];

// Serve static files (index.html) from lab-4/
app.use(express.static(__dirname));

// Single required API endpoint
app.get('/api/products', (req, res) => {
  res.status(200).json(products);
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});