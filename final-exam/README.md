# Final Lab Exam - Uniworth E-commerce

Name: [YOUR NAME]
Registration No: FA24-BCS-065

Personal numbers:
- N = 65
- P = 8  (products to seed)
- S = 5  (products per page)
- L = 7  (low stock threshold)

## How to run
1. `npm install`
2. Copy `.env.example` to `.env` and fill in values
3. `npm run seed` (after Task 2 is added)
4. `npm start`

## Routes
- GET /                → home page, lists products
- GET /products/:id    → single product detail page

## Files changed
- app.js
- package.json
- views/index.ejs
- views/product.ejs
- views/partials/navbar.ejs
- views/partials/footer.ejs

## AI tools used
- Claude (Anthropic) — used to scaffold Express/EJS structure and convert static HTML to EJS partials/loops.
