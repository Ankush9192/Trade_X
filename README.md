# TradeX - Virtual Stock Trading Platform (MERN Edition)

**TradeX** is a full-stack virtual stock-trading web application built for an academic college evaluation. It simulates real-world Indian (NSE/BSE) and US (NASDAQ) equity trading using virtual INR currency (₹1,00,000 starting cash), letting students practice trading, portfolio management, and market analysis without financial risk.

---

## 🛠 Tech Stack

### Frontend
- **React 18** (Functional components, hooks, Context API)
- **Vite** (Fast dev server and bundler)
- **Tailwind CSS** (Custom dark dashboard theme)
- **React Router DOM v6** (Protected client-side routing)
- **Axios** (Central HTTP client with JWT interceptors)
- **Lucide React** (Clean modern icons)

### Backend
- **Node.js** & **Express.js** (REST API)
- **MongoDB Atlas** & **Mongoose** (Database and ODM)
- **bcryptjs** (Password hashing with salt)
- **jsonwebtoken (JWT)** (Token-based authentication)
- **dotenv** (Environment variable management)
- **cors** (Cross-Origin Resource Sharing)
- **Alpha Vantage API** (End-of-day market data provider with 24h MongoDB caching)

---

## 🚀 Key Features

1. **Virtual Practice Capital**: Every registered user starts with **₹1,00,000** in practice funds.
2. **JWT Authentication & Registration**:
   - Secure registration with password hashing via `bcryptjs`.
   - Login with JSON Web Token (JWT) generation.
   - Protected routes guarded by JWT authorization middleware.
   - One-click demo login for easy college presentation walkthroughs.
3. **Backend-Driven Buy & Sell Engine**:
   - **Buy Orders**: Validates quantity, retrieves cached price, calculates `price × quantity`, verifies available cash, updates holdings with weighted average buy price, deducts cash, and records a transaction in MongoDB.
   - **Sell Orders**: Validates quantity, checks owned shares, calculates return, credits virtual cash, reduces/removes holdings, and records a transaction in MongoDB.
4. **Real Market Data with Alpha Vantage (Free Tier)**:
   - Fetches official **End-of-day market data** from Alpha Vantage.
   - Implements a **24-hour MongoDB cache** to respect the free 25 requests/day limit.
   - Gracefully serves cached data when rate limits are reached.
   - Clearly labels market data as **"End-of-day market data"** with the last updated timestamp.
5. **Portfolio & Holdings Valuation**:
   - Live portfolio recalculation: Total Value, Cash Balance, Invested Capital, and Overall P&L.
   - Capital allocation visual progress bar.
6. **Transaction Audit Trail**:
   - Complete history of all Buy and Sell orders with prices, quantities, totals, and timestamps.
7. **Watchlist**:
   - Persisted stock watchlists saved in MongoDB per user.

---

## 📂 Project Structure

```
Backend.tradeX/
├── index.html
├── package.json               # Root scripts (dev, build, server)
├── vite.config.js
├── tailwind.config.js
├── src/                       # Frontend React Application
│   ├── components/
│   │   ├── charts/            # Responsive SVG PriceChart & Sparkline
│   │   ├── common/            # Header, Sidebar, Badge, Notification
│   │   ├── portfolio/         # PortfolioSummary & HoldingsTable
│   │   ├── stocks/            # StockCard, StockTable, BuySellPanel
│   │   └── transactions/      # TransactionTable
│   ├── context/
│   │   ├── AuthContext.jsx    # Authentication & JWT session state
│   │   └── TradingContext.jsx # Backend-connected trading state
│   ├── data/
│   │   └── stocksData.js      # Baseline stock data & market indices
│   ├── pages/
│   │   ├── DashboardPage.jsx  # Metrics, market cards & active holdings
│   │   ├── ExplorePage.jsx    # Stock catalog with search & sector filters
│   │   ├── LoginPage.jsx      # Login page with demo access
│   │   ├── RegisterPage.jsx   # New user registration page
│   │   ├── PortfolioPage.jsx  # Positions & capital distribution
│   │   ├── StockDetailPage.jsx# Fundamentals, price chart & Buy/Sell panel
│   │   ├── TransactionsPage.jsx# Full order audit trail
│   │   └── WatchlistPage.jsx  # Monitored stocks
│   ├── services/
│   │   ├── api.js             # Central Axios instance with JWT interceptor
│   │   └── stockService.js    # Stock API abstraction calling backend
│   └── utils/
│       └── formatters.js      # Indian Rupee (₹), percentage & date formatters
│
└── backend/                   # Node.js & Express REST Backend
    ├── config/
    │   └── db.js              # MongoDB Atlas connection setup
    ├── controllers/
    │   ├── authController.js  # Register, login, getMe
    │   ├── stockController.js # List stocks, stock details, search
    │   ├── tradeController.js # Buy, sell, transaction history
    │   ├── portfolioController.js # Portfolio valuations
    │   └── watchlistController.js # Add/remove watchlist
    ├── middleware/
    │   └── authMiddleware.js  # JWT verification middleware
    ├── models/
    │   ├── User.js            # User schema with embedded holdings
    │   ├── Stock.js           # Stock cache schema for Alpha Vantage
    │   ├── Transaction.js     # Audit trail schema
    │   └── Watchlist.js       # User watchlist schema
    ├── routes/
    │   ├── authRoutes.js      # /api/auth routes
    │   ├── stockRoutes.js     # /api/stocks routes
    │   ├── tradeRoutes.js     # /api/trades routes
    │   ├── portfolioRoutes.js # /api/portfolio routes
    │   └── watchlistRoutes.js # /api/watchlist routes
    ├── services/
    │   ├── alphaVantageService.js # Alpha Vantage fetcher & 24h caching
    │   └── storageHelper.js   # Dual-mode storage (MongoDB Atlas + fallback)
    ├── server.js              # Express app entry point
    ├── .env.example           # Environment variable template
    └── .env                   # Local environment configuration
```

---

## 📡 REST API Reference

| Endpoint | Method | Access | Description |
|---|---|---|---|
| `/api/health` | `GET` | Public | Health check (server status, DB connection, uptime) |
| `/api/auth/register` | `POST` | Public | Register new user (returns JWT token & user profile) |
| `/api/auth/login` | `POST` | Public | Authenticate user (returns JWT token & user profile) |
| `/api/auth/me` | `GET` | Private | Get authenticated user profile |
| `/api/stocks` | `GET` | Public | Get all catalog stocks (from 24h MongoDB cache) |
| `/api/stocks/:symbol` | `GET` | Public | Get details for symbol (checks cache / refreshes Alpha Vantage) |
| `/api/stocks/search?q=` | `GET` | Public | Search stocks by name, symbol, or sector |
| `/api/trades/buy` | `POST` | Private | Execute buy order (`{ symbol, quantity }`) |
| `/api/trades/sell` | `POST` | Private | Execute sell order (`{ symbol, quantity }`) |
| `/api/trades/history` | `GET` | Private | Get user transaction history with pagination |
| `/api/portfolio` | `GET` | Private | Get user virtual balance, holdings & live P&L |
| `/api/watchlist` | `GET` | Private | Get user's saved watchlist |
| `/api/watchlist` | `POST` | Private | Add symbol to watchlist (`{ symbol }`) |
| `/api/watchlist/:symbol` | `DELETE` | Private | Remove symbol from watchlist |

---

## ⚙️ Environment Variables

Create a `backend/.env` file with the following variables:

```env
PORT=5001
NODE_ENV=development

# MongoDB Atlas Connection URI
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/tradex?retryWrites=true&w=majority

# JWT Secret Key
JWT_SECRET=tradex_jwt_secret_key_college_project_2026

# Alpha Vantage Free API Key (25 requests/day)
# Free key at: https://www.alphavantage.co/support/#api-key
ALPHA_VANTAGE_API_KEY=demo

# Frontend Client Origin for CORS
CLIENT_URL=http://localhost:5173
```

---

## 💻 Exact Commands to Run

### Step 1: Install Dependencies
```bash
# Install frontend dependencies
npm install

# Install backend dependencies
cd backend && npm install && cd ..
```

### Step 2: Start the Backend Server
```bash
# From root directory:
npm run server

# The backend will start on http://localhost:5001
# Health check available at: http://localhost:5001/api/health
```

### Step 3: Start the Frontend Application
```bash
# In a separate terminal window from root:
npm run dev

# Open http://localhost:5173 in your browser
```

### Step 4: Build for Production
```bash
npm run build
```
