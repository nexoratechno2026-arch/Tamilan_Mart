# Tamilan Mart 🌿
## Pure Homemade. Naturally Yours.

A full-stack e-commerce website for homemade natural products built with React.js, Node.js/Express, and MySQL.

---

## 🚀 Quick Start

### Prerequisites
- Node.js (v18+)
- MySQL Server running locally

---

### Step 1: Setup Database

1. Open MySQL Workbench or any MySQL client
2. Run the database script:
   ```bash
   mysql -u root -p < backend/database.sql
   ```
   This creates the `tamilanmart` database with all tables and seed data.

---

### Step 2: Configure Backend

Edit `backend/.env` with your MySQL credentials:
```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=tamilanmart
JWT_SECRET=tamilanmart_super_secret_jwt_key_2024
JWT_EXPIRES_IN=7d
WHATSAPP_NUMBER=+919999999999   # <-- Update this with your WhatsApp number!
```

---

### Step 3: Start Backend

Open **Terminal 1**:
```bash
cd backend
npm install   # (already done, but safe to re-run)
npm run dev
```

Backend runs at: **http://localhost:5000**

---

### Step 4: Start Frontend

Open **Terminal 2**:
```bash
cd frontend
npm run dev
```

Frontend runs at: **http://localhost:5173**

---

## 📁 Project Structure

```
Tamilan Mart 1/
├── backend/
│   ├── config/db.js              MySQL connection pool
│   ├── controllers/              All business logic
│   │   ├── authController.js     Register/Login/Forgot Password
│   │   ├── productController.js  Product CRUD + search
│   │   ├── categoryController.js Categories
│   │   ├── wishlistController.js Wishlist management
│   │   ├── orderController.js    Order creation (transactional)
│   │   ├── reviewController.js   Product reviews
│   │   └── profileController.js  Profile + password change
│   ├── middleware/
│   │   ├── authMiddleware.js     JWT verification
│   │   └── errorHandler.js      Global error handler
│   ├── routes/                   Express routers
│   ├── database.sql              Schema + seed data
│   ├── server.js                 Express entry point
│   └── .env                      Configuration
│
└── frontend/
    └── src/
        ├── components/
        │   ├── Navbar.jsx        Sticky nav with search & profile dropdown
        │   ├── Footer.jsx        Footer with WhatsApp CTA
        │   ├── ProductCard.jsx   Card with wishlist, buy now
        │   ├── SkeletonCard.jsx  Loading skeleton
        │   ├── StarRating.jsx    Interactive/display star rating
        │   ├── ProtectedRoute.jsx Route guard
        │   └── ScrollToTop.jsx   Scroll utility
        ├── context/
        │   ├── AuthContext.jsx   JWT auth state
        │   └── WishlistContext.jsx Wishlist state
        ├── pages/
        │   ├── Home.jsx          Hero + sections
        │   ├── Products.jsx      Listing + filters
        │   ├── ProductDetail.jsx Detail + reviews
        │   ├── CategoryPage.jsx  Category products
        │   ├── SearchPage.jsx    Search results
        │   ├── Login.jsx
        │   ├── Register.jsx
        │   ├── ForgotPassword.jsx
        │   ├── WishlistPage.jsx
        │   ├── CheckoutPage.jsx  Checkout + WhatsApp
        │   ├── OrdersPage.jsx    Order history
        │   ├── ProfilePage.jsx   Profile management
        │   └── NotFound.jsx      404 page
        └── services/api.js       Axios API calls
```

---

## 🔌 API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | ❌ | Register user |
| POST | `/api/auth/login` | ❌ | Login user |
| POST | `/api/auth/forgot-password` | ❌ | Reset password |
| GET | `/api/products` | ❌ | Get all products (paginated + filtered) |
| GET | `/api/products/featured` | ❌ | Featured products |
| GET | `/api/products/bestsellers` | ❌ | Best sellers |
| GET | `/api/products/new-arrivals` | ❌ | New arrivals |
| GET | `/api/products/trending` | ❌ | Trending |
| GET | `/api/products/search?q=` | ❌ | Search |
| GET | `/api/products/:id` | ❌ | Product detail |
| GET | `/api/categories` | ❌ | All categories |
| GET | `/api/wishlist` | ✅ | Get wishlist |
| POST | `/api/wishlist/add` | ✅ | Add to wishlist |
| DELETE | `/api/wishlist/remove/:id` | ✅ | Remove from wishlist |
| POST | `/api/orders` | ✅ | Create order |
| GET | `/api/orders` | ✅ | My orders |
| GET | `/api/orders/:id` | ✅ | Order detail |
| GET | `/api/reviews/:productId` | ❌ | Get reviews |
| POST | `/api/reviews/:productId` | ✅ | Add review |
| GET | `/api/profile` | ✅ | Get profile |
| PUT | `/api/profile` | ✅ | Update profile |
| PUT | `/api/profile/change-password` | ✅ | Change password |

---

## ⚙️ Configuration

### WhatsApp Number
Update in:
- `backend/.env` → `WHATSAPP_NUMBER=+91XXXXXXXXXX`
- `frontend/src/pages/CheckoutPage.jsx` → `const WHATSAPP_NUMBER = '91XXXXXXXXXX'`
- `frontend/src/components/Footer.jsx` → `const WHATSAPP_NUMBER = '91XXXXXXXXXX'`

### MySQL
Update `backend/.env`:
```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=tamilanmart
```

---

## 🎨 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React.js, Vite, Tailwind CSS v4 |
| Animations | Framer Motion |
| Icons | React Icons |
| HTTP Client | Axios |
| Backend | Node.js, Express.js |
| Auth | JWT + bcryptjs |
| Database | MySQL (mysql2/promise) |
| Notifications | React Hot Toast |

---

## 📱 Features

- ✅ Responsive design (mobile/tablet/desktop)
- ✅ JWT authentication (register/login/logout/forgot password)
- ✅ Product listing with filtering, sorting, pagination
- ✅ Product detail with image gallery, tabs, reviews
- ✅ Instant search with dropdown results
- ✅ Wishlist (add/remove, persisted to DB)
- ✅ Checkout with WhatsApp order redirect
- ✅ Order history with status tracker
- ✅ Customer profile & address management
- ✅ Star ratings & reviews
- ✅ Loading skeletons
- ✅ Toast notifications
- ✅ Sticky navbar with mobile hamburger menu
- ✅ SEO-friendly HTML structure

---

Made with 💚 in Tamil Nadu
