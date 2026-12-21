# Server - how to run

## Database it expects
- MongoDB running locally at `mongodb://localhost:27017/uniworth`
- Database name: `uniworth`
- Collections (created automatically): `products`, `users`, `orders`

## Steps
1. Start MongoDB on your computer.
2. `products.json` is already included in this folder with 50 sample products. Each product has: `id` (number), `name`, `price`, `image`, `sku`, `description`, `category`, `featured` (boolean). Edit/replace it if you want different products — just keep every `id` unique.
3. In this folder run:
   ```
   npm install
   npm run seed
   npm start
   ```
   `npm run seed` clears and reloads the `products` collection from `products.json` (run it again any time to reset the products).
4. Open http://localhost:3000

Optional environment variables: `MONGO_URL`, `JWT_SECRET`.

## API
| Method | URL | Login needed | Success | Errors |
|---|---|---|---|---|
| GET | `/api/products` (optional query: `category`, `featured`, `page`, `limit`) | no | 200 `{ products, total, page, pages }` | 500 |
| GET | `/api/products/:id` | no | 200 one product | 400 bad id, 404 not found |
| POST | `/api/auth/register` | no | 201 token + user | 400 invalid data, 409 email already used |
| POST | `/api/auth/login` | no | 200 token + user | 400 missing fields, 401 wrong email or password |
| POST | `/api/orders` (items need `id`, `qty`, `size`) | yes | 201 order id + total | 400 bad cart, missing size, or details, 401 not logged in |

Protected routes expect the header `Authorization: Bearer <token>`.

## Pages
- `/` — home, shows up to 4 featured products
- `/products` — all products, paginated, filterable by `?category=` or `?featured=true`
- `/product?id=` — single product detail with size selection
- `/cart` — cart + checkout
- `/login`, `/register`

## Middleware
- `middleware/logger.js` prints every request with its method, URL, status code and time.
- `middleware/auth.js` (`authRequired`) checks the JWT token and returns 401 if it is missing or invalid. It protects `POST /api/orders`.
