# ShopSphere – Full-Stack E-Commerce Application

A complete full-stack e-commerce web application built for the **Devixo Solutions Web Development Internship – Task 04 (Week 4)**.
Customers can browse, search and filter products, manage a cart, and check out with a mock payment. Admins get a dashboard to manage products, orders and users.

**Live Demo:** [ADD YOUR LIVE LINK HERE]
**GitHub Repository:** https://github.com/rashid-ahmad199/E-Commerce-web-task-4

---

## Features

**Authentication & Security**
- User registration, login and logout (JWT, 7-day sessions)
- Password validation (8+ characters, letters and numbers) and bcrypt hashing (12 rounds)
- Protected pages (client) and protected API routes (server)
- Role-based access: `user` and `admin`
- Input validation, NoSQL-injection-safe inputs, Helmet security headers, auth rate limiting, centralized error handling

**Store (Customers)**
- Product listing with search, category filter, price range, sorting and pagination
- Shopping cart (persisted in the browser) with quantity controls
- Checkout with a **mock payment flow** (no real card data is stored or charged)
- Order history with order cancellation (stock is restored)

**Admin Dashboard**
- Statistics: revenue, orders, products, customers
- Recent activity, orders-by-status summary and low-stock alerts
- Full **CRUD** for products (create, read, update, delete) with search and pagination
- Order management (filter by status, update status) and user management
- **CSV export** for orders and products

**UI/UX:** responsive, mobile-friendly, consistent professional design.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | HTML5, CSS3, Vanilla JavaScript |
| Backend | Node.js, Express |
| Database | MongoDB (Mongoose ODM) |
| Auth | JSON Web Tokens, bcryptjs |
| Security | Helmet, express-rate-limit |

## Folder Structure

```
ecommerce-app/
├── client/
│   ├── css/style.css
│   ├── js/ (api.js, auth.js, shop.js, cart.js, orders.js, admin.js)
│   ├── index.html  login.html  register.html
│   ├── cart.html   orders.html admin.html
├── server/
│   ├── config/db.js
│   ├── middleware/ (auth.js, error.js)
│   ├── models/ (User.js, Product.js, Order.js)
│   ├── routes/ (auth.js, products.js, orders.js, admin.js)
│   ├── seed.js
│   └── server.js
├── screenshots/
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Getting Started

**Prerequisites:** Node.js 18+ and a MongoDB database (local, or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster).

```bash
git clone https://github.com/rashid-ahmad199/E-Commerce-web-task-4.git
cd E-Commerce-web-task-4
npm install
cp .env.example .env      # then edit .env with your MONGO_URI and JWT_SECRET
npm run seed              # creates the admin account + 12 sample products
npm start                 # http://localhost:5000
```

**Demo admin login (created by seed):** `admin@shopsphere.com` / `Admin@123`
Register a new account on the site to test the customer flow.

**Mock payment:** use any 16-digit card number (e.g. `4242 4242 4242 4242`), any future `MM/YY`, any 3-digit CVC. A card ending in `0000` simulates a declined payment.

## Environment Variables

| Variable | Description |
|---|---|
| `PORT` | Server port (default 5000) |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Long random string used to sign tokens |
| `DNS_SERVERS` | Optional. Set to `8.8.8.8,1.1.1.1` if you get `querySrv EREFUSED` locally |

## API Overview

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register |
| POST | `/api/auth/login` | Public | Login |
| GET | `/api/auth/me` | User | Current user |
| GET | `/api/products` | Public | List with search/filter/sort/pagination |
| GET | `/api/products/categories` | Public | Category list |
| GET | `/api/products/:id` | Public | Single product |
| POST / PUT / DELETE | `/api/products[/:id]` | Admin | Create / update / delete product |
| POST | `/api/orders` | User | Checkout (mock payment) |
| GET | `/api/orders/mine` | User | My orders |
| PUT | `/api/orders/:id/cancel` | User | Cancel own order |
| GET | `/api/admin/stats` | Admin | Dashboard statistics |
| GET / PUT | `/api/admin/orders[/:id]` | Admin | List / update order status |
| GET / DELETE | `/api/admin/users[/:id]` | Admin | List / delete users |
| GET | `/api/admin/export/orders.csv` | Admin | CSV export |
| GET | `/api/admin/export/products.csv` | Admin | CSV export |

## Deployment (Render + MongoDB Atlas)

1. Create a free MongoDB Atlas cluster, add a database user, and allow network access from `0.0.0.0/0`. Copy the connection string.
2. Push this project to GitHub.
3. On [Render](https://render.com): **New → Web Service** → connect the repo.
4. Build command: `npm install` · Start command: `npm start`
5. Add environment variables `MONGO_URI` and `JWT_SECRET`.
6. After the first deploy, run the seed once (set `MONGO_URI` locally to the Atlas string and run `npm run seed`).

## Screenshots

### Customer pages
| Home / Shop | Search |
|---|---|
| ![Home](screenshots/01-home-desktop.png) | ![Search](screenshots/10-search-desktop.png) |

| Register | Login |
|---|---|
| ![Register](screenshots/02-register-desktop.png) | ![Login](screenshots/03-login-desktop.png) |

| Cart & Mock Checkout | My Orders |
|---|---|
| ![Cart](screenshots/04-cart-desktop.png) | ![Orders](screenshots/05-orders-desktop.png) |

### Admin dashboard
| Dashboard | Products (CRUD) |
|---|---|
| ![Dashboard](screenshots/06-admin-dashboard-desktop.png) | ![Products](screenshots/07-admin-products-desktop.png) |

| Orders | Users |
|---|---|
| ![Admin Orders](screenshots/08-admin-orders-desktop.png) | ![Users](screenshots/13-admin-users-desktop.png) |

### Validation & security
| Invalid login | Password validation |
|---|---|
| ![Invalid login](screenshots/11-validation-login.png) | ![Password validation](screenshots/12-validation-register.png) |

### Mobile (responsive)
<img src="screenshots/09-home-mobile.png" alt="Mobile home page" width="300">

## Author

**Rashid Ahmad** – Web Development Intern, Devixo Solutions

## License

MIT
