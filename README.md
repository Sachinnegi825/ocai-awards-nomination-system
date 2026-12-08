# OCAI Awards 2026 — Nomination & Management System

A full-stack **MERN (MongoDB, Express.js, React, Node.js)** web application built for **OCAI Awards 2026**. It provides a customer-facing nomination portal and a role-protected admin management dashboard with server-side business rule validation, JWT access/refresh token authentication, pagination, filtering, and automated integration tests.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 19, Vite, React Router v7, Axios, Tailwind CSS v4, Lucide Icons |
| **Backend** | Node.js, Express.js, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, Helmet, CORS, Morgan |
| **Database** | MongoDB |
| **Testing** | Vitest, Supertest, `mongodb-memory-server` |

---

## Key Features

### Customer Portal
- **Authentication**: Register, login, and logout with hashed passwords (`bcryptjs`) and JWT **access + refresh token** authentication.
- **Dynamic Award Catalog (`/`)**:
  - Fetches active award categories dynamically from MongoDB.
  - Supports search by keyword, domain filter, age-group filter, reset filters, and pagination.
  - **Nominate Now** button redirects to the nomination form with the chosen category pre-selected.
- **Nomination Submission (`/nominate`)**:
  - Choose **Nominate Self** (auto-fills profile details) or **Nominate Someone Else**.
  - Enforces all business rules on both client and server:
    1. A registered user can nominate in a **maximum of 2 distinct award categories**.
    2. **Duplicate nominations are prevented** (same user + category, or same nominee email + category).
    3. **Parent / Legal Guardian** fields appear and are required when age group is **8–17 years**.
    4. Automatically generates a unique **Nomination ID** (`OCAI-2026-XXXXXX`).
- **My Nominations (`/my-nominations`)**:
  - Displays category quota used (`X / 2`), status filters (`All`, `Pending`, `Accepted`, `Rejected`), and a detail modal showing nominee info, guardian details, biography, and admin remarks.

### Admin Portal
- **Dashboard (`/admin`)**: Displays live counts for Registered Users, Total Nominations, Pending, Accepted, and Rejected nominations, plus recent submissions.
- **Nomination Management (`/admin/nominations`)**: Server-side search (by ID, nominee name, email), status filtering, pagination, **Submitted By** visibility, detailed review modal, and **Accept / Reject** actions with admin remarks.
- **Award Management (`/admin/awards`)**: Create new award categories, edit titles/descriptions/eligibility criteria/age groups, and activate or deactivate categories.
- **User Management (`/admin/users`)**: Search registered users, view nomination counts, and inspect all nominations submitted by each user.

---

## Authentication & Token Refresh Flow

1. On **Register** or **Login**, the server issues:
   - A short-lived **Access Token** (`15m` default)
   - A long-lived **Refresh Token** (`7d` default, stored on the user record in MongoDB)
2. The Axios client ([client/src/api.js](client/src/api.js)) attaches the access token to every request.
3. If an API call returns `401` due to an expired access token, the Axios response interceptor automatically calls `POST /api/auth/refresh`, stores the new tokens, and retries the original request seamlessly.

---

## Project Structure

```text
├── client/                          # React + Vite + Tailwind CSS
│   ├── .env.example
│   └── src/
│       ├── api.js                   # Axios instance + refresh token interceptor
│       ├── components/              # Navbar, ProtectedRoute, StatusBadge
│       ├── context/AuthContext.jsx  # Auth state & token management
│       ├── pages/                   # Home, Login, Register, Nominate, MyNominations, Admin*
│       └── App.jsx
├── server/                          # Node.js + Express + Mongoose
│   ├── .env.example
│   ├── config/db.js                 # MongoDB connection
│   ├── controllers/                 # authController, awardController, nominationController, adminController
│   ├── middleware/
│   │   ├── auth.js                  # protect & authorizeRole(...roles)
│   │   └── errorHandler.js          # AppError, asyncHandler, centralized errorHandler
│   ├── models/                      # User.js, Award.js, Nomination.js
│   ├── routes/                      # auth.js, awards.js, nominations.js, admin.js
│   ├── tests/api.test.js            # Vitest + Supertest integration tests
│   ├── app.js                       # Express app configuration
│   ├── server.js                    # Server entry point
│   └── seed.js                      # Fictional sample data seeder
└── docs/
    ├── API.md                       # Detailed REST API documentation
    └── OCAI_Awards_2026.postman_collection.json
```

---

## Installation & Setup

### Prerequisites
- Node.js 20+ and npm
- MongoDB (local instance or MongoDB Atlas)

### 1. Clone & Configure Environment Variables
```bash
git clone https://github.com/Sachinnegi825/ocai-awards-nomination-system.git
cd ocai-awards-nomination-system

cp server/.env.example server/.env
cp client/.env.example client/.env
```
Update `server/.env` with your `MONGO_URI` and JWT secrets if needed.

### 2. Install Dependencies
```bash
cd server && npm install
cd ../client && npm install
```

### 3. Seed Fictional Sample Data
```bash
cd server
npm run seed
```

### 4. Run Development Servers
```bash
# Terminal 1 — Backend (http://localhost:5000)
cd server && npm run dev

# Terminal 2 — Frontend (http://localhost:5173)
cd client && npm run dev
```

---

## Demo Credentials (from `npm run seed`)

| Role | Email | Password | Notes |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@ocaiawards.org` | `Admin@2026` | Full admin dashboard access |
| **Customer** | `aarav.sharma@example.com` | `User@2026` | Already has 2/2 nominations seeded |
| **Customer** | `maya.patel@example.com` | `User@2026` | Has 1/2 nominations seeded |

---

## API Overview

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new customer account |
| `POST` | `/api/auth/login` | Public | Authenticate user & return tokens |
| `POST` | `/api/auth/refresh` | Public | Issue new access & refresh tokens |
| `POST` | `/api/auth/logout` | Auth | Revoke stored refresh token |
| `GET` | `/api/auth/me` | Auth | Get current logged-in user |
| `GET` | `/api/awards` | Public | List active awards (search, filter, paginate) |
| `POST` | `/api/nominations` | Customer | Submit a nomination |
| `GET` | `/api/nominations/me` | Customer | Fetch logged-in user's nominations |
| `GET` | `/api/admin/dashboard` | Admin | Fetch dashboard statistics |
| `GET` | `/api/admin/nominations` | Admin | List all nominations (search, filter, paginate) |
| `PATCH` | `/api/admin/nominations/:id/status` | Admin | Accept/Reject nomination & add remarks |
| `GET/POST` | `/api/admin/awards` | Admin | List all / Create award category |
| `PATCH` | `/api/admin/awards/:id` | Admin | Edit or activate/deactivate award |
| `GET` | `/api/admin/users` | Admin | List registered users |
| `GET` | `/api/admin/users/:id` | Admin | View user details & nominations |

For full request/response examples, see [docs/API.md](docs/API.md) or import [docs/OCAI_Awards_2026.postman_collection.json](docs/OCAI_Awards_2026.postman_collection.json) into Postman.

---

## Testing & Production Build

```bash
# Run backend automated integration tests
cd server && npm test

# Build frontend for production
cd client && npm run build
```
