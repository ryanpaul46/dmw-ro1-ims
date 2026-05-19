# DMW Regional Office 1 — Information Management System

## Tech Stack
- **Frontend**: Vite + React + Bootstrap 5 + Bootstrap Icons + Axios + React Router
- **Backend**: Node.js + Express.js
- **Database**: PostgreSQL
- **Auth**: JWT + bcryptjs

## Setup

### 1. Create PostgreSQL Database
```sql
CREATE DATABASE dmw_ro1_ims;
```

### 2. Configure Environment
Edit `backend/.env`:
```
DATABASE_URL=postgresql://<user>:<password>@localhost:5432/dmw_ro1_ims
JWT_SECRET=your_secret_key
```

### 3. Install Dependencies
```bash
cd backend && npm install
cd ../frontend && npm install
```

### 4. Seed Database
```bash
cd backend && npm run seed
```

### 5. Run
```bash
# Terminal 1 - Backend
cd backend && npm run dev

# Terminal 2 - Frontend
cd frontend && npm run dev
```

## Default Credentials
| Username | Password  | Role  |
|----------|-----------|-------|
| admin    | admin123  | Admin |
| staff1   | staff123  | Staff |

## Features
- Login with JWT authentication
- Dashboard with statistics
- Client Records (CRUD + search + pagination)
- Transactions per client with status tracking
- User Management (Admin only)
