# Dardir Pharmacy VIP Platform

Welcome to the Dardir Pharmacy VIP Platform repository. This project combines a professional backend API, a polished React frontend, and PostgreSQL database support for a modern VIP pharmacy experience.

## Overview

The platform is designed to serve three user roles:

- `OWNER` — Full system administrator with product and user management, order analytics, and system control.
- `STAFF` — Order processing and order status management.
- `VIP_CLIENT` — VIP customer order placement, reorder capabilities, and order history.

The repository is divided into two main workspaces:

- `server/` — Express + TypeScript backend, Prisma ORM, PostgreSQL integration, authentication, authorization, and realtime socket notifications.
- `client/` — React + Vite + TypeScript frontend with responsive UI, role-based routes, and secure API integration.

## What is included

- Express API with JWT authentication and authorization
- PostgreSQL schema using Prisma ORM
- React-based VIP client portal, owner dashboard, and staff queue interface
- Role-based protected routes
- Cart, checkout, reorder, order history
- Product management, user management, inventory status, and dashboard analytics
- Docker Compose configuration for local environment
- Environment-based configuration and production build support

## Quick start

### Terminal 1: Backend

```bash
cd server
npm install
npm run dev
```

### Terminal 2: Frontend

```bash
cd client
npm install
npm run dev
```

Then open:

```text
http://localhost:5173
```

## Why this documentation set exists

This repository contains complete documentation for:

- local setup
- architecture and file structure
- backend routes and controllers
- frontend design and state flow
- database schema and relationships
- authentication and authorization patterns
- deployment and production considerations
- troubleshooting and maintenance

## Documentation files

- `FULL_SETUP_GUIDE.md`
- `PROJECT_STRUCTURE.md`
- `FRONTEND_GUIDE.md`
- `BACKEND_GUIDE.md`
- `DATABASE_GUIDE.md`
- `API_DOCUMENTATION.md`
- `AUTH_SYSTEM_GUIDE.md`
- `ADMIN_PANEL_GUIDE.md`
- `PRODUCT_MANAGEMENT_GUIDE.md`
- `ORDER_SYSTEM_GUIDE.md`
- `DEPLOYMENT_GUIDE.md`
- `ENVIRONMENT_VARIABLES_GUIDE.md`
- `TROUBLESHOOTING.md`
- `SECURITY_GUIDE.md`
- `HOW_TO_EDIT_THE_PROJECT.md`

## Contact

For future development, use this documentation as your source of truth before making changes. Keep the repository consistent by following the architecture and environment conventions set here.
