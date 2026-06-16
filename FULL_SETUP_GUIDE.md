# Full Setup Guide

This guide is the most detailed entry point for developers, administrators, and business stakeholders. It explains how to prepare, install, run, and validate the entire Dardir Pharmacy VIP Platform.

## 1. Prerequisites

Before running the project locally, make sure you have:

- Node.js 20.x installed
- npm installed (comes with Node.js)
- Docker and Docker Compose installed (optional for containerized setup)
- PostgreSQL installed locally or access to a hosted PostgreSQL service
- A modern browser such as Chrome, Edge, or Firefox

## 2. Repository layout

The project root contains:

- `client/` — frontend application
- `server/` — backend API and Prisma database configuration
- `docker-compose.yml` — local container orchestration for backend, frontend, and PostgreSQL
- `.env.example` — environment variable template for development
- `README.md` — overview and entry point

## 3. Local setup steps

### 3.1 Install backend dependencies

Open Terminal 1 and run:

```bash
cd server
npm install
```

This installs all backend dependencies including Express, Prisma, JWT, bcrypt, Socket.IO, and development tools.

### 3.2 Install frontend dependencies

Open Terminal 2 and run:

```bash
cd client
npm install
```

This installs React, Vite, Tailwind CSS, Axios, Socket.IO client, and TypeScript support.

### 3.3 Configure environment variables

Copy the example file in the root directory to create your runtime environment.

```bash
cp .env.example .env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Open `.env` and verify the values match your local setup.

### 3.4 Initialize the database

The backend uses Prisma and PostgreSQL. If you are running PostgreSQL locally, ensure the database is available.

In Terminal 1:

```bash
cd server
npm run prisma:generate
npm run prisma:migrate
npm run seed
```

These commands:

- generate Prisma client code
- create the database schema
- populate seed data if available

### 3.5 Run the backend

In Terminal 1, start the backend server:

```bash
cd server
npm run dev
```

This starts the backend on port `4000` by default.

### 3.6 Run the frontend

In Terminal 2, start the frontend application:

```bash
cd client
npm run dev
```

This starts Vite on port `5173` by default.

### 3.7 Confirm local URLs

Open your browser to:

- `http://localhost:5173` — frontend application
- `http://localhost:4000/api` — backend API base

## 4. How ports work in this project

The project uses separate ports for frontend and backend:

- Frontend: `5173`
- Backend: `4000`

The frontend sends API requests to `http://localhost:4000/api` using the `VITE_API_URL` environment variable.

### Why this separation?

Keeping frontend and backend on different ports is standard when developing modern web apps. It allows:

- independent development and hot reload
- isolated build processes
- strong separation of concerns
- simplified CORS and API proxy behavior

## 5. Starting and stopping services

### Start backend

```bash
cd server
npm run dev
```

### Stop backend

Press `Ctrl + C` in the backend terminal.

### Restart backend

Stop the terminal with `Ctrl + C` and rerun `npm run dev`.

### Start frontend

```bash
cd client
npm run dev
```

### Stop frontend

Press `Ctrl + C` in the frontend terminal.

### Restart frontend

Stop the terminal with `Ctrl + C` and rerun `npm run dev`.

## 6. Running the full stack with Docker Compose

If you prefer containerized local development, use Docker Compose from the project root.

```bash
docker-compose up --build
```

This starts:

- `postgres` database
- `server` backend
- `client` frontend

### Stop Docker Compose

```bash
docker-compose down
```

## 7. Production build commands

### Backend production build

```bash
cd server
npm run build
npm start
```

### Frontend production build

```bash
cd client
npm run build
npm run preview
```

### Notes

- `npm run build` compiles TypeScript and bundles static assets.
- `npm start` runs the compiled backend code from `dist/`.
- `vite preview` serves the production-ready frontend build.

## 8. Common validation steps

### Verify backend routes

Open:

- `http://localhost:4000/api/auth/login`
- `http://localhost:4000/api/products`

### Verify frontend display

Open:

- `http://localhost:5173`

If the frontend loads and login works, the local stack is configured correctly.

## 9. Developer notes

- Always keep `client` and `server` updated separately.
- Do not commit sensitive secrets to source control.
- Use `.env.example` as the public template.
- Use the `server/src` folder for backend logic and `client/src` for frontend logic.

## 10. Next steps after setup

Once running locally, you can:

- log in as a VIP client, staff, or owner
- place orders
- manage products
- view order history
- update order statuses
- use the admin/owner dashboard

If you need help with configuration or production deployment, consult `DEPLOYMENT_GUIDE.md` and `TROUBLESHOOTING.md`.
