# Database Guide

This guide explains the project database design, schema, relations, and how to manage core data.

## 1. Database technology

The platform uses:

- PostgreSQL as the relational database engine
- Prisma ORM to map TypeScript code to the database schema
- `DATABASE_URL` for database connectivity

## 2. Prisma schema

The database schema is defined in `server/prisma/schema.prisma`.
It contains models for users, products, orders, order items, and audit logs.

### Key model definitions

#### `User`

Fields:

- `id` — UUID primary key
- `fullName` — user's real name
- `username` — unique username
- `phone` — unique phone number
- `passwordHash` — bcrypt hashed password
- `role` — `OWNER`, `STAFF`, or `VIP_CLIENT`
- `address` — shipping address
- `createdAt` — timestamp

Usage:

- authentication and authorization
- mapping orders to user accounts
- defining owner/staff behavior

#### `Product`

Fields:

- `id` — UUID primary key
- `name` — product title
- `activeIngredient` — active drug substance
- `category` — product classification
- `manufacturer` — brand or producer
- `price` — unit price
- `stock` — inventory quantity
- `createdAt` — timestamp

Usage:

- inventory management
- building the VIP catalog
- stock validation during checkout

#### `Order`

Fields:

- `id` — UUID primary key
- `userId` — owner of the order
- `totalPrice` — computed total
- `status` — order lifecycle state
- `createdAt` — timestamp

Usage:

- order tracking
- staff processing
- VIP order history

#### `OrderItem`

Fields:

- `id` — UUID primary key
- `orderId` — reference to the order
- `productId` — reference to the product
- `quantity` — quantity ordered
- `price` — price per item at checkout

Usage:

- line items in each order
- order detail display
- inventory decrement calculation

#### `AuditLog`

Fields:

- `id` — UUID primary key
- `userId` — user who performed the action
- `action` — action type string
- `metadata` — JSON object for context
- `timestamp` — action time

Usage:

- trace creation of orders and users
- support operational audits

## 3. Entity relationships

```text
User 1---* Order
Order 1---* OrderItem
Product 1---* OrderItem
User 1---* AuditLog
```

### Relationship details

- A `User` can create multiple `Order` records.
- Each `Order` can include many `OrderItem` entries.
- Each `OrderItem` belongs to one `Product`.
- `AuditLog` belongs to the actioning `User`.

## 4. Database operations in the project

### Create database connection

`server/src/prisma.ts` creates a `PrismaClient` instance.
All database queries use `prisma`.

### Apply schema migrations

```bash
cd server
npm run prisma:migrate
```

This command updates the PostgreSQL schema to match `schema.prisma`.

### Generate Prisma client

```bash
cd server
npm run prisma:generate
```

This command regenerates the TypeScript client used by the backend.

## 5. How data flows through the database

### Creating products

- `POST /api/products` uses `prisma.product.create`
- product fields are validated before insertion

### Updating product inventory

- `PUT /api/products/:id` uses `prisma.product.update`
- updates `price` and `stock`

### Creating orders

- `POST /api/orders` validates items and stock
- creates the `Order` with nested `OrderItem`s
- decrements `Product.stock`
- records an `AuditLog` entry

### Viewing orders

- `GET /api/orders` returns orders with user and product details
- `GET /api/orders/history` returns orders for the current VIP user

### Reordering

- `POST /api/orders/:id/reorder` clones an existing order if stock is available
- creates a new order and updates stock

## 6. Managing products and inventory

### Add a product

Use the admin dashboard or API:

```bash
POST /api/products
{
  "name": "Pain Relief 500",
  "activeIngredient": "Ibuprofen",
  "category": "Analgesic",
  "manufacturer": "Dardir Pharma",
  "price": 49.99,
  "stock": 120
}
```

### Edit a product

```bash
PUT /api/products/:id
{
  "name": "Pain Relief 500",
  "activeIngredient": "Ibuprofen",
  "category": "Analgesic",
  "manufacturer": "Dardir Pharma",
  "price": 44.99,
  "stock": 150
}
```

### Delete a product

```bash
DELETE /api/products/:id
```

### Check stock

Use `GET /api/products` to verify available inventory. Products with `stock <= 0` are displayed as out of stock.

## 7. Managing users and accounts

### Create an admin account

Use the owner route:

```bash
POST /api/users
{
  "fullName": "Admin User",
  "username": "owner1",
  "phone": "+201000000000",
  "password": "SecurePass123",
  "role": "OWNER",
  "address": "Cairo, Egypt"
}
```

### Create a staff account

```bash
POST /api/users
{
  "fullName": "Frontline Staff",
  "username": "staff1",
  "phone": "+201000000001",
  "password": "SecurePass123",
  "role": "STAFF",
  "address": "Cairo, Egypt"
}
```

### Create a VIP client

```bash
POST /api/users
{
  "fullName": "VIP Client",
  "username": "vip1",
  "phone": "+201000000002",
  "password": "SecurePass123",
  "role": "VIP_CLIENT",
  "address": "Cairo, Egypt"
}
```

## 8. Reset passwords

Password reset is not implemented in the current project. To reset a user password manually, update the `passwordHash` field in the database with a new bcrypt-hashed value or extend the backend with a password reset endpoint.

## 9. Database best practices

- Keep production schema and migration history under version control.
- Do not commit real secret values.
- Use `DATABASE_URL` to point to separate development, staging, and production databases.
- Use Prisma client generation after every schema change.
- Use audit logs for sensitive operations.

## 10. Schema migration commands

```bash
cd server
npm run prisma:generate
npm run prisma:migrate
```

If you migrate in production, use a safe migration strategy and test the schema before deploying.
