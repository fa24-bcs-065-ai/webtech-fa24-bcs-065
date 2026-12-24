require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./models/Product');
const products = require('./products.json');

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => Product.deleteMany({}))
  .then(() => Product.insertMany(products))
  .then(() => {
    console.log(`Seeded ${products.length} products into the database.`);
    return mongoose.disconnect();
  })
  .catch((err) => {
    console.error('Seeding failed: ' + err.message);
    process.exit(1);
  });
