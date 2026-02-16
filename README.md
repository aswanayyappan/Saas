# 🛒 NovaMart — Multi-Vendor E-Commerce Platform

A full-stack, production-grade e-commerce marketplace built with **microservices architecture**. Features multi-vendor support, real-time notifications, Stripe payments, and a premium dark-themed React frontend.

---

## ⚡ Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 19, Vite 7, React Router v7, Framer Motion, Axios |
| **Backend** | Node.js, Express, Microservices Architecture |
| **Database** | MongoDB (separate DB per service) |
| **Cache** | Redis |
| **Message Queue** | RabbitMQ (inter-service communication) |
| **Payments** | Stripe (Checkout Sessions + Webhooks) |
| **Process Manager** | PM2 (clustering support) |
| **Containerization** | Docker Compose (MongoDB, Redis, RabbitMQ) |

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    React Frontend (:5173)                    │
│  Dark Glassmorphism UI · Role-based Auth · Framer Motion    │
└────────────────────────────┬────────────────────────────────┘
                             │ HTTP
┌────────────────────────────▼────────────────────────────────┐
│                   API Gateway (:3000)                        │
│            Rate Limiting · CORS · Proxy Routing              │
└──┬──────────┬──────────┬──────────┬──────────┬──────────────┘
   │          │          │          │          │
┌──▼──┐  ┌───▼──┐  ┌───▼──┐  ┌───▼──┐  ┌───▼───────┐
│Auth │  │Prod- │  │Order │  │Pay-  │  │Notifica-  │
│:3001│  │uct   │  │:3003 │  │ment  │  │tion :3005 │
│     │  │:3002 │  │      │  │:3004 │  │           │
└──┬──┘  └──┬───┘  └──┬───┘  └──┬───┘  └───┬───────┘
   │        │         │         │           │
   │    MongoDB    MongoDB   MongoDB    MongoDB
   │   (products)  (orders) (payments) (notifications)
 MongoDB
 (auth)
         ┌──────────────────────────┐
         │   RabbitMQ (Events)      │
         │  Redis (Cache/Sessions)  │
         └──────────────────────────┘
```

---

## 📁 Project Structure

```
├── backend/
│   ├── gateway/              # API Gateway (reverse proxy)
│   ├── services/
│   │   ├── auth-service/     # Registration, login, JWT, profiles, addresses
│   │   ├── product-service/  # Products CRUD, categories, search
│   │   ├── order-service/    # Cart, orders, order status management
│   │   ├── payment-service/  # Stripe checkout sessions & webhooks
│   │   └── notification-service/ # Reviews, notifications, emails
│   ├── shared/               # Shared middleware (auth, error handling)
│   ├── admin/                # Admin-specific routes
│   ├── docker-compose.yml    # MongoDB, Redis, RabbitMQ containers
│   └── ecosystem.config.js   # PM2 cluster configuration
│
├── frontend/
│   └── src/
│       ├── components/       # Reusable UI & layout components
│       │   ├── ui/           # Button, Input, Card, Modal, Loader, Badge, Rating, EmptyState
│       │   └── layout/       # Navbar, Footer, Sidebar, Layout
│       ├── context/          # AuthContext (JWT, role-based access)
│       ├── pages/            # All page components
│       │   ├── Home.jsx      # Landing with hero, features, trending
│       │   ├── Products.jsx  # Listing with filters, search, sort
│       │   ├── ProductDetail.jsx # Detail view with reviews
│       │   ├── Cart.jsx      # Shopping cart with quantity controls
│       │   ├── Checkout.jsx  # Address selection + Stripe payment
│       │   ├── Login.jsx     # Split-screen auth with gradient panel
│       │   ├── Register.jsx  # Registration with role selector
│       │   ├── Profile.jsx   # Edit profile, password, addresses
│       │   ├── Orders.jsx    # Order history with expandable cards
│       │   ├── seller/       # Seller dashboard (product CRUD, orders)
│       │   └── admin/        # Admin dashboard (user management, stats)
│       └── services/         # 9 API service modules (Axios)
│
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** v18+
- **Docker** & Docker Compose
- **PM2** (optional, for production): `npm install -g pm2`

### 1. Clone the Repository

```bash
git clone https://github.com/aswanayyappan/Saas.git
cd Saas
```

### 2. Start Infrastructure (MongoDB, Redis, RabbitMQ)

```bash
cd backend
docker-compose up -d
```

This starts:
- **MongoDB** on port `27017`
- **Redis** on port `6379`
- **RabbitMQ** on port `5672` (management UI: `15672`)

### 3. Configure Environment

```bash
cp .env.example .env
# Edit .env with your Stripe keys and JWT secret
```

### 4. Start Backend Services

**Option A — PM2 (recommended):**
```bash
npm run start:all
npm run logs          # View all service logs
```

**Option B — Individual services:**
```bash
npm run start:gateway      # :3000
npm run start:auth         # :3001
npm run start:product      # :3002
npm run start:order        # :3003
npm run start:payment      # :3004
npm run start:notification # :3005
```

### 5. Start Frontend

```bash
cd frontend
npm install
npm run dev
# → http://localhost:5173
```

---

## 🔑 API Endpoints

| Path | Service | Key Operations |
|---|---|---|
| `/api/auth` | Auth | `POST /register`, `POST /login`, `GET /me`, `PUT /update-profile`, `POST /address` |
| `/api/products` | Product | `GET /`, `GET /:id`, `POST /` (seller), `PUT /:id` (seller), `DELETE /:id` |
| `/api/categories` | Product | `GET /`, `POST /` (admin), `PUT /:id` (admin), `DELETE /:id` (admin) |
| `/api/cart` | Order | `GET /`, `POST /`, `PUT /:itemId`, `DELETE /:itemId`, `DELETE /clear` |
| `/api/orders` | Order | `POST /`, `GET /my-orders`, `GET /seller-orders`, `PUT /:id/status` |
| `/api/payments` | Payment | `POST /create-checkout-session`, `POST /webhook` |
| `/api/reviews` | Notification | `GET /product/:id`, `POST /product/:id` |
| `/api/admin` | Admin | `GET /dashboard`, `GET /users`, `PUT /users/:id/role`, `DELETE /users/:id` |

---

## 👥 User Roles

| Role | Capabilities |
|---|---|
| **Customer** | Browse, cart, checkout, orders, reviews, profile |
| **Seller** | Everything above + product CRUD, order management, revenue stats |
| **Admin** | Everything above + user management, platform analytics, category CRUD |

---

## 🎨 Frontend Design

- **Dark glassmorphism** theme with `backdrop-filter: blur` cards
- **Violet/Cyan/Emerald** accent palette with smooth gradients
- **Framer Motion** animations — staggered cards, page transitions, micro-interactions
- **Responsive** — mobile-first with breakpoints at 480px, 768px, 1024px
- **Split-screen auth** pages with animated gradient orbs

---

## 📦 Environment Variables

```env
# MongoDB
MONGO_URI=mongodb://admin:admin123@localhost:27017

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# RabbitMQ
RABBITMQ_URL=amqp://guest:guest@localhost:5672

# JWT
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRE=7d

# Stripe
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Ports
GATEWAY_PORT=3000
AUTH_SERVICE_PORT=3001
PRODUCT_SERVICE_PORT=3002
ORDER_SERVICE_PORT=3003
PAYMENT_SERVICE_PORT=3004
NOTIFICATION_SERVICE_PORT=3005
```

---

## 📜 License

MIT