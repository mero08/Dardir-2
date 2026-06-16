# API Documentation

This document defines the public REST API endpoints, required payloads, expected responses, and authorization requirements.

## Base URL

The backend API base is:

```text
http://localhost:4000/api
```

In production, replace `localhost:4000` with your deployed backend URL.

## Authentication

Authentication is handled using JWT tokens in HTTP-only cookies.

### Cookies

- `accessToken` — short-lived token for authenticated requests
- `refreshToken` — long-lived token to refresh the session

### Headers

Some requests may also accept `Authorization: Bearer <token>`.

## Endpoints

### 1. POST `/auth/login`

Authenticate a user and return profile data.

#### Request

```json
{
  "username": "username",
  "password": "password"
}
```

#### Response

```json
{
  "success": true,
  "data": {
    "id": "...",
    "fullName": "...",
    "username": "...",
    "role": "OWNER|STAFF|VIP_CLIENT",
    "phone": "...",
    "address": "..."
  }
}
```

#### Notes

- Sets `accessToken` and `refreshToken` cookies.
- Returns `401` for invalid credentials.

### 2. POST `/auth/refresh`

Refreshes the access and refresh tokens using the existing refresh token.

#### Request

No body required.

#### Response

```json
{
  "success": true
}
```

#### Notes

- Requires `refreshToken` cookie.
- Issues new cookies.

### 3. POST `/auth/logout`

Clears authentication cookies.

#### Response

```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

### 4. GET `/auth/profile`

Returns current authenticated user details.

#### Response

```json
{
  "success": true,
  "data": {
    "id": "...",
    "fullName": "...",
    "username": "...",
    "phone": "...",
    "role": "...",
    "address": "..."
  }
}
```

#### Notes

- Requires authentication.
- Returns `401` if access token is missing or invalid.

### 5. GET `/products`

Fetches product catalog.

#### Query parameters

- `search` — search by product name
- `category` — filter by category
- `manufacturer` — filter by manufacturer
- `activeIngredient` — filter by active ingredient

#### Response

```json
{
  "success": true,
  "data": [
    {
      "id": "...",
      "name": "...",
      "activeIngredient": "...",
      "category": "...",
      "manufacturer": "...",
      "price": 49.99,
      "stock": 100,
      "createdAt": "..."
    }
  ]
}
```

#### Notes

- Requires authentication for any role.

### 6. GET `/products/:id`

Fetch a single product by ID.

#### Response

```json
{
  "success": true,
  "data": { ... }
}
```

#### Notes

- Requires authentication.
- Returns `404` if not found.

### 7. POST `/products`

Create a new product. OWNER only.

#### Request body

```json
{
  "name": "...",
  "activeIngredient": "...",
  "category": "...",
  "manufacturer": "...",
  "price": 49.99,
  "stock": 100
}
```

#### Response

```json
{
  "success": true,
  "data": { ... }
}
```

#### Notes

- Returns `400` for invalid payload.
- Returns `403` for forbidden role.

### 8. PUT `/products/:id`

Update product details. OWNER only.

#### Request body

```json
{
  "name": "...",
  "activeIngredient": "...",
  "category": "...",
  "manufacturer": "...",
  "price": 44.99,
  "stock": 80
}
```

#### Notes

- Returns `404` if product does not exist.

### 9. DELETE `/products/:id`

Delete a product. OWNER only.

#### Response

```json
{
  "success": true,
  "message": "Product removed successfully"
}
```

### 10. POST `/orders`

Create a new order. VIP client only.

#### Request body

```json
{
  "address": "...",
  "items": [{ "productId": "...", "quantity": 2 }]
}
```

#### Response

```json
{
  "success": true,
  "data": { ... }
}
```

#### Notes

- Validates product existence and available stock.
- Deducts inventory stock.
- Emits a realtime `orderCreated` event.

### 11. GET `/orders/history`

Get past orders for the current VIP client.

#### Response

```json
{
  "success": true,
  "data": [ ... ]
}
```

### 12. GET `/orders`

Get all orders for OWNER and STAFF.

#### Response

```json
{
  "success": true,
  "data": [ ... ]
}
```

### 13. GET `/orders/:id`

Fetch a specific order.

#### Notes

- Authenticated users may access orders.
- VIP clients can only access their own orders.
- Returns `403` for unauthorized access.

### 14. PATCH `/orders/:id/status`

Update order status. OWNER and STAFF only.

#### Request body

```json
{
  "status": "CONFIRMED"
}
```

#### Notes

- Accepts valid statuses: `PENDING`, `CONFIRMED`, `PREPARING`, `OUT_FOR_DELIVERY`, `COMPLETED`, `CANCELED`
- Emits realtime `orderUpdated` event.

### 15. POST `/orders/:id/reorder`

Place a reorder using a previous order. VIP client only.

#### Notes

- Reuses the original order items.
- Checks stock for each product.
- Creates a new order record and decrements stock.

### 16. POST `/users`

Create a new user. OWNER only.

#### Request body

```json
{
  "fullName": "...",
  "username": "...",
  "phone": "...",
  "password": "...",
  "role": "VIP_CLIENT|STAFF",
  "address": "..."
}
```

### 17. GET `/users`

List users for OWNER.

#### Response

```json
{
  "success": true,
  "data": [
    {
      "id": "...",
      "fullName": "...",
      "username": "...",
      "phone": "...",
      "role": "...",
      "address": "...",
      "createdAt": "..."
    }
  ]
}
```

## Error responses

Standard error format:

```json
{
  "success": false,
  "message": "Error description"
}
```

When running in `development`, error responses also include `detail`.

## Notes for API clients

- Always include cookies by setting `withCredentials: true` in Axios.
- Use `POST /auth/refresh` regularly to keep sessions alive.
- Check user role before navigating to protected routes.
- Use `GET /auth/profile` to retrieve the current authenticated user.

## Example usage with Axios

```ts
import api from "../api/axios";

const response = await api.post("/auth/login", {
  username: "vip1",
  password: "SecurePass123",
});

const products = await api.get("/products");
```

## API security notes

- Sensitive operations are protected by role checks.
- The backend returns `401` for unauthenticated requests.
- The backend returns `403` for forbidden actions.
- Backend input validation rejects malformed or missing data.
