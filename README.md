# CodeSphere — Pattern Coding Platform

A modern coding platform for students to practice pattern-based programming challenges. Features instant grading, real-time feedback, admin-managed questions, and scheduled assessments.

## Features

- **Instant Challenges** — Practice pattern problems with immediate grading
- **Scheduled Assessments** — Timed exams set by instructors
- **Multi-language Support** — JavaScript, Python, and Java
- **Admin Panel** — Add/manage questions, view all submissions, monitor students
- **Role-based Access** — Separate student and admin interfaces
- **JWT Authentication** — Secure login & registration
- **Dark Theme UI** — Premium, modern interface

---

## Prerequisites

- **Node.js** v18+ and npm
- **MySQL** 8.0+ (local or managed)

---

## Quick Start (Development)

### 1. Clone & install

```bash
git clone <your-repo-url>
cd coding-platform

# Install frontend dependencies
npm install

# Install backend dependencies
cd coding-platform-backend
npm install
cd ..
```

### 2. Set up MySQL

Create the database:

```bash
cd coding-platform-backend
node init-db.js
cd ..
```

This creates the `codesphere_db` database, tables, and seeds a default admin account:
- **Email:** `admin@codesphere.com`
- **Password:** `admin@123`

### 3. Configure environment

Edit `coding-platform-backend/.env`:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=codesphere_db
JWT_SECRET=change_this_to_a_long_random_string
PORT=5000
```

Edit `.env` (root):

```env
REACT_APP_API_URL=http://localhost:5000
```

### 4. Run (development)

In **two terminals**:

```bash
# Terminal 1 — Backend
cd coding-platform-backend
npm run dev

# Terminal 2 — Frontend
npm start
```

Frontend runs at `http://localhost:3000`, backend at `http://localhost:5000`.

---

## Production Deployment

### Option A: Single-command deploy

```bash
# Build frontend + start backend (serves everything on one port)
npm run deploy
```

This builds the React app into `./build` and starts the Express server which serves both the API and the static frontend on port 5000.

### Option B: Manual steps

```bash
# 1. Build frontend
npm run build

# 2. Start backend (serves the build folder)
cd coding-platform-backend
NODE_ENV=production node server.js
```

### Environment for production

Root `.env`:
```env
REACT_APP_API_URL=
```
> Leave empty so the frontend makes relative API calls (same-origin).

Backend `.env`:
```env
DB_HOST=your-mysql-host
DB_PORT=3306
DB_USER=your-db-user
DB_PASSWORD=your-db-password
DB_NAME=codesphere_db
JWT_SECRET=generate_a_64_char_random_string
PORT=5000
NODE_ENV=production
```

---

## Hosting Guides

### Railway / Render

1. Push code to GitHub
2. Connect the repo to Railway/Render
3. Set the **build command**: `npm install && npm run build && cd coding-platform-backend && npm install`
4. Set the **start command**: `cd coding-platform-backend && node server.js`
5. Add all environment variables from `coding-platform-backend/.env.example`
6. Add a MySQL add-on and set `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`

### VPS (Ubuntu)

```bash
# Install Node.js, npm, MySQL
sudo apt update && sudo apt install -y nodejs npm mysql-server

# Clone and build
git clone <repo> && cd coding-platform
npm install && npm run build
cd coding-platform-backend && npm install

# Set up MySQL
mysql -u root -e "CREATE DATABASE codesphere_db"
node init-db.js

# Configure .env files, then start with PM2
npm install -g pm2
pm2 start server.js --name codesphere
pm2 save && pm2 startup
```

---

## Project Structure

```
coding-platform/
├── public/                  # Static assets
├── src/                     # React frontend
│   ├── pages/
│   │   ├── AdminPanel.js    # Admin dashboard, questions, submissions
│   │   ├── InstantTest.js   # Instant challenge code editor
│   │   ├── ScheduledTest.js # Scheduled assessment code editor
│   │   ├── ResultsDashboard.js
│   │   ├── LandingPage.js
│   │   ├── LoginPage.js
│   │   ├── RegisterPage.js
│   │   └── TestPage.js      # Mode selection (instant / scheduled)
│   ├── App.js               # Routes & navbar
│   ├── AuthContext.js        # JWT auth state management
│   ├── ProtectedRoute.js    # Route guards
│   └── index.css            # Design system
├── coding-platform-backend/
│   ├── server.js            # Express API + SPA server
│   ├── db.js                # MySQL connection + schema
│   ├── init-db.js           # One-time DB setup script
│   └── .env                 # Backend secrets
├── .env                     # Frontend env vars
└── package.json
```

---

## API Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/auth/register` | — | Register student |
| POST | `/api/auth/login` | — | Login |
| GET | `/api/auth/me` | JWT | Current user |
| GET | `/api/questions?section=instant` | JWT | List questions (filterable) |
| POST | `/api/questions` | Admin | Create question |
| PUT | `/api/questions/:id` | Admin | Update question |
| DELETE | `/api/questions/:id` | Admin | Delete question |
| POST | `/api/submit` | JWT | Submit code |
| GET | `/api/results` | JWT | User's submissions |
| GET | `/api/admin/submissions` | Admin | All submissions |
| GET | `/api/admin/students` | Admin | All students |
| GET | `/api/health` | — | Health check |

---

## License

ISC
