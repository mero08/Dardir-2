# Backend Guide

This guide explains the backend architecture, the Express server setup, route structure, middleware, authorization, database integration, and key business logic.

## 1. Backend overview

The backend is built with:

- Node.js
- Express
- TypeScript
- Prisma ORM
- PostgreSQL
- JWT-based authentication
- Socket.IO realtime notifications
- Security middleware: helmet, cors, xss-clean, express-rate-limit

The backend exposes a REST API under `/api` and supports role-based authorization for OWNER, STAFF, and VIP_CLIENT.

## 2. Backend folder structure

```text
server/src/
├── app.ts
├── config.ts
├── index.ts
├── prisma.ts
├── socket.ts
├── controllers/
├── middleware/
├── routes/
└── utils/
```

### File responsibilities

- `app.ts` — builds the Express app, applies global middleware, registers routes, and installs the error handler.
- `index.ts` — creates the HTTP server, initializes Socket.IO, and starts listening.
- `config.ts` — loads runtime environment values.
- `prisma.ts` — generates a singleton Prisma client instance.
- `socket.ts` — initializes real-time socket events and emits order updates.
- `controllers/` — holds the business logic for each feature area.
- `routes/` — maps URL paths to controller actions.
- `middleware/` — authentication, authorization, and error handling.
- `utils/` — shared helpers for JWT and validation.

## 3. Application setup in `app.ts`

The Express application configures:

- `helmet()` for security headers
- `cors()` for cross-origin request support
- `express.json()` and `express.urlencoded()` for JSON and form parsing
- `cookieParser()` to read JWT cookies
- `xss()` to sanitize request input
- rate limiting
- API routes for auth, products, orders, and users
- centralized error handling

### Why this order matters

Middleware order affects request processing:

- security middleware must run before routes
- body parsers must run before controllers that read request payloads
- authentication middleware must occur before protected route handlers

## 4. Configuration in `config.ts`

This file loads environment values using `dotenv`:

```ts
export const config = {
  port: Number(process.env.PORT || 4000),
  nodeEnv: process.env.NODE_ENV || "development",
  databaseUrl: process.env.DATABASE_URL || "",
  clientUrl: process.env.CLIENT_URL || "http://localhost:5173",
  jwtAccessSecret: process.env.JWT_ACCESS_TOKEN_SECRET || "access-secret",
  jwtRefreshSecret: process.env.JWT_REFRESH_TOKEN_SECRET || "refresh-secret",
  cookieSecure: process.env.COOKIE_SECURE === "true",
};
```

These values are used by the server and should be kept secret in production.

## 5. Route definitions

### `src/routes/auth.ts`

- `POST /api/auth/login`
- `POST /api/auth/refresh`
- `POST /api/auth/logout`
- `GET /api/auth/profile`

### `src/routes/products.ts`

- `GET /api/products`
- `GET /api/products/:id`
- `POST /api/products` (OWNER only)
- `PUT /api/products/:id` (OWNER only)
- `DELETE /api/products/:id` (OWNER only)

### `src/routes/orders.ts`

- `POST /api/orders` (VIP_CLIENT only)
- `GET /api/orders/history` (VIP_CLIENT only)
- `GET /api/orders` (OWNER, STAFF)
- `GET /api/orders/:id` (authenticated)
- `PATCH /api/orders/:id/status` (OWNER, STAFF)
- `POST /api/orders/:id/reorder` (VIP_CLIENT only)

### `src/routes/users.ts`

- `POST /api/users` (OWNER only)
- `GET /api/users` (OWNER only)

## 6. Authentication and authorization

### `authenticate` middleware

Loaded from `src/middleware/auth.ts`, it:

- checks for the `accessToken` cookie or the `Authorization` header
- verifies the token
- loads the user from the database
- attaches the user ID and role to `req.user`

### `authorize` middleware

Also in `src/middleware/auth.ts`, it checks whether the authenticated user role is permitted for a route.
Usage:

- `authorize("OWNER")`
- `authorize("OWNER", "STAFF")`
- `authorize("VIP_CLIENT")`

### Error handling

The middleware uses `http-errors` to create standardized errors.
All errors reach `src/middleware/errorHandler.ts`, which returns:

- JSON status
- friendly message
- error detail in development mode

## 7. JWT token handling

### `src/utils/jwt.ts`

Contains:

- `signAccessToken(userId, role)` — short-lived access token (15m)
- `signRefreshToken(userId, role)` — long-lived refresh token (7d)
- `verifyAccessToken(token)` — verify access token
- `verifyRefreshToken(token)` — verify refresh token

### Cookie storage

Access and refresh tokens are stored in HTTP-only cookies:

- `accessToken`
- `refreshToken`

This protects tokens from JavaScript access and prevents XSS leaks.

## 8. Controllers and business logic

### `authController.ts`

- `login` validates credentials and returns user profile with cookies
- `refreshToken` issues a new pair of tokens
- `logout` clears auth cookies
- `profile` returns the authenticated user

### `productController.ts`

- `getProducts` supports search and filtering
- `getProductById` retrieves a single product
- `createProduct` validates payload and creates a product
- `updateProduct` updates price and stock
- `deleteProduct` removes a product

### `orderController.ts`

- `createOrder` validates items, checks stock, creates an order, decrements stock, and emits realtime order events
- `getOrders` returns order list with user and product details
- `getOrderById` guards VIP clients to their own orders
- `updateOrderStatus` allows staff and owners to change status and emit updates
- `getOrderHistory` returns the current VIP user order history
- `reorder` creates a duplicate order if stock is available

### `userController.ts`

- `createUser` creates staff or VIP users with hashed password
- `getUsers` returns non-sensitive user profile details

## 9. Database logic with Prisma

### `src/prisma.ts`

Creates a shared PrismaClient instance used across the app.

### Schema models

- `User` — stores system users with roles
- `Product` — stores product catalog and inventory
- `Order` — stores orders and status
- `OrderItem` — stores line items for each order
- `AuditLog` — stores action history for traceability

### Access patterns

- `prisma.user.findUnique` validates login and loads profile
- `prisma.product.findMany` retrieves product lists with filters
- `prisma.order.create` creates orders with nested items
- `prisma.product.update` decrements stock during checkout
- `prisma.auditLog.create` records audit actions

## 10. Realtime socket server

### `src/socket.ts`

Configures Socket.IO with:

- open CORS origin to allow client connections
- event listeners for `joinRoom` and `disconnect`
- functions to broadcast `orderCreated` and `orderUpdated`

### Use cases

- Owner and staff dashboards can update automatically when orders change.

## 11. Security and validation

### Input validation

`src/utils/validators.ts` provides payload checks for:

- login credentials
- product creation and updates
- order creation
- user creation

### Security middleware

The backend uses:

- `helmet()` for headers hardening
- `cors()` to allow the client origin
- `xss-clean()` to sanitize request data
- `express-rate-limit` to limit abuse
- `cookie-parser` for secure auth cookies

## 12. Error flow

When a controller throws an error:

1. It gets passed to `next(error)`
2. `errorHandler` formats response
3. Response includes `success: false`, `message`, and extra detail in development

## 13. Routes and authorization summary

| Endpoint                  | HTTP   | Role          | Description              |
| ------------------------- | ------ | ------------- | ------------------------ |
| `/api/auth/login`         | POST   | Public        | Login with credentials   |
| `/api/auth/refresh`       | POST   | Public        | Refresh JWT cookies      |
| `/api/auth/logout`        | POST   | Authenticated | Logout and clear cookies |
| `/api/auth/profile`       | GET    | Authenticated | Get user profile         |
| `/api/products`           | GET    | Authenticated | List products            |
| `/api/products/:id`       | GET    | Authenticated | Get product detail       |
| `/api/products`           | POST   | OWNER         | Create product           |
| `/api/products/:id`       | PUT    | OWNER         | Update product           |
| `/api/products/:id`       | DELETE | OWNER         | Delete product           |
| `/api/orders`             | POST   | VIP_CLIENT    | Place an order           |
| `/api/orders/history`     | GET    | VIP_CLIENT    | View own orders          |
| `/api/orders`             | GET    | OWNER/STAFF   | List orders              |
| `/api/orders/:id`         | GET    | Authenticated | View order details       |
| `/api/orders/:id/status`  | PATCH  | OWNER/STAFF   | Update order status      |
| `/api/orders/:id/reorder` | POST   | VIP_CLIENT    | Reorder existing order   |
| `/api/users`              | POST   | OWNER         | Create staff or VIP user |
| `/api/users`              | GET    | OWNER         | List users               |

## 14. Maintenance notes

- Keep secrets out of code and source control.
- Use Prisma migrations to evolve the schema.
- Add new API endpoints in `src/routes` and `src/controllers`.
- Keep validation logic in `src/utils/validators.ts`.
- Keep role checks centralized in `src/middleware/auth.ts`.
- Use `src/socket.ts` to add more realtime events when needed.
