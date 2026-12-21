# Server - how to run

## Database it expects
- MongoDB running locally at `mongodb://localhost:27017/uniworth`
- Database name: `uniworth`
- Collections (created automatically): `products`, `users`, `orders`

## Steps
1. Start MongoDB on your computer.
2. Copy your `products.json` from Assignment 3 into this `server/` folder. Each product needs: `id` (number), `name`, `price`, `image`, `sku`, `description`.
3. If your product images are local files, put them in `../public/` so the website can show them.
4. In this folder run:
   ```
   npm install
   npm run seed
   npm start
   ```
   `npm run seed` copies `products.json` into the database (run it again any time to reset the products).
5. Open http://localhost:3000

Optional environment variables: `MONGO_URL`, `JWT_SECRET`.

## API
| Method | URL | Login needed | Success | Errors |
|---|---|---|---|---|
| GET | `/api/products` | no | 200 list of products | 500 |
| GET | `/api/products/:id` | no | 200 one product | 400 bad id, 404 not found |
| POST | `/api/auth/register` | no | 201 token + user | 400 invalid data, 409 email already used |
| POST | `/api/auth/login` | no | 200 token + user | 400 missing fields, 401 wrong email or password |
| POST | `/api/orders` | yes | 201 order id + total | 400 bad cart or details, 401 not logged in |

Protected routes expect the header `Authorization: Bearer <token>`.

## Middleware
- `middleware/logger.js` prints every request with its method, URL, status code and time.
- `middleware/auth.js` (`authRequired`) checks the JWT token and returns 401 if it is missing or invalid. It protects `POST /api/orders`.
