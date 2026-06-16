# Admin Panel Guide

This guide explains every feature of the admin/owner dashboard and how the owner can manage products, users, orders, and analytics.

## 1. Admin dashboard overview

The admin dashboard is available to users with the `OWNER` role only.
It provides a management console for:

- inventory and product management
- VIP user creation
- order queue monitoring
- business analytics

## 2. Access

The admin panel is available at:

```text
http://localhost:5173/admin
```

Users must log in and have the `OWNER` role.

## 3. Main dashboard features

### 3.1 Business analytics

The dashboard displays:

- total revenue from orders
- total order count
- VIP user count

#### How it works

- `api.get("/orders")` fetches all order data
- `api.get("/products")` fetches products
- `api.get("/users")` fetches users
- Revenue is calculated by summing `order.totalPrice`
- Low stock products are highlighted when stock is below or equal to 10

### 3.2 Inventory management

Owner can:

- create new products
- update product price and stock
- delete products

#### Product creation

The admin fills a form with:

- name
- active ingredient
- category
- manufacturer
- price
- stock

This submits to:

- `POST /api/products`

#### Product editing

The admin can update price and stock inline for each product.
This uses:

- `PUT /api/products/:id`

#### Product deletion

The owner can remove products using:

- `DELETE /api/products/:id`

### 3.3 VIP user creation

The owner can create VIP users so that customers may place orders.

Required fields:

- `fullName`
- `username`
- `phone`
- `password`
- `role` (`VIP_CLIENT` or `STAFF`)
- `address`

The request targets:

- `POST /api/users`

### 3.4 Order queue

The order queue displays recent orders with:

- order ID
- customer name
- customer phone
- status
- total amount
- item count

This is read-only in the current owner dashboard, but it is useful for monitoring.

## 4. UI components in the admin panel

### Stats cards

The top section shows aggregated metrics.
Each card is derived from API responses and helps the owner understand order performance.

### Product management interface

The admin panel provides:

- a product list display
- editable price and stock fields
- update and delete buttons

### User creation form

The user creation form is separate and allows the owner to create VIP and staff accounts.

### Order queue section

The order queue is displayed as a list of order cards.
This is useful for monitoring, but direct status updates are handled by staff.

## 5. How admin features map to backend routes

| Feature        | Endpoint                   | Role  |
| -------------- | -------------------------- | ----- |
| Create product | POST `/api/products`       | OWNER |
| Update product | PUT `/api/products/:id`    | OWNER |
| Delete product | DELETE `/api/products/:id` | OWNER |
| Create user    | POST `/api/users`          | OWNER |
| List orders    | GET `/api/orders`          | OWNER |
| List users     | GET `/api/users`           | OWNER |

## 6. Data flow for admin actions

### Creating a product

1. Fill form in admin UI.
2. Click `Create Product`.
3. Frontend sends `POST /api/products`.
4. Backend validates and inserts product.
5. UI refreshes data and clears the form.

### Updating a product

1. Change `price` or `stock` in the product row.
2. Click `Update`.
3. Frontend sends `PUT /api/products/:id`.
4. Backend updates the record.
5. UI refreshes product list.

### Deleting a product

1. Click `Delete` on the product row.
2. Frontend sends `DELETE /api/products/:id`.
3. Backend removes the product.
4. UI refreshes product list.

### Creating a user

1. Fill the user creation form.
2. Click `Create User`.
3. Frontend sends `POST /api/users`.
4. Backend validates and stores the new user.
5. UI refreshes the user list.

## 7. Realtime updates

The admin dashboard connects to Socket.IO and listens for:

- `orderCreated`
- `orderUpdated`

This ensures the dashboard data remains fresh when staff or VIP clients update orders.

## 8. Owner best practices

- Keep the admin panel locked behind secure owner credentials.
- Use a strong admin password and `OWNER` role only for trusted personnel.
- Use the user creation form only for staff and VIP clients.
- Review low-stock alerts and update inventory promptly.
- Use the revenue and order metrics as quick operational indicators.

## 9. Notes for evolution

The admin panel is designed to be extended with:

- product categories and labels
- stock replenishment workflows
- user role management screens
- analytics charts and reports
- order detail and refund capability

## 10. Troubleshooting admin panel issues

- If admin routes fail, verify the current user is `OWNER`.
- If data does not refresh, ensure Socket.IO is connected and your backend is running.
- If product creation fails, inspect the backend validation errors in the browser console.
- If logout occurs unexpectedly, check cookie settings and token expiration.
