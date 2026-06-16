# Frontend Guide

This document explains how the frontend application works, how pages and components are organized, and how the UI connects to backend APIs.

## 1. Frontend overview

The frontend is built with:

- React 18
- Vite
- TypeScript
- Tailwind CSS
- React Router v6
- Axios for API communication
- Socket.IO client for realtime updates

The app is designed for role-specific experiences for:

- VIP clients
- Admin / owner
- Staff

## 2. Core frontend files

### `client/src/main.tsx`

This is the application entrypoint:

- imports React and ReactDOM
- wraps the app in `BrowserRouter`
- renders `App` into the DOM

### `client/src/App.tsx`

This file defines the route structure and application shell:

- `AuthProvider` and `CartProvider` wrap the app
- `Layout` provides navigation, header, and theme switching
- `ProtectedRoute` enforces role-based access
- Routes:
  - `/login`
  - `/vip`
  - `/admin`
  - `/staff`
  - `/` redirects to login
  - `*` shows `NotFoundPage`

### `client/src/index.css`

This file contains global CSS styles and Tailwind utility support. It also switches between light and dark styling.

### `client/src/vite-env.d.ts`

Defines TypeScript types for `import.meta.env` variables used by Vite.

## 3. API integration

### `client/src/api/axios.ts`

This file creates a shared Axios instance:

```ts
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
});
```

Key points:

- `baseURL` uses the environment variable defined in `.env`.
- `withCredentials: true` ensures cookies are sent to the backend.

### `client/src/api/socket.ts`

This file creates a Socket.IO client connection:

- connects to the backend base URL
- uses websocket transport

It enables realtime updates for order creation and order status changes.

## 4. State and context

### `AuthContext`

- stores the current authenticated user
- loads the session from the backend using `/auth/refresh`
- fetches the user profile
- provides `login` and `logout`

### `CartContext`

- stores current cart items for VIP checkout
- provides `addItem`, `removeItem`, `updateQuantity`, and `clearCart`
- computes cart total value

## 5. Pages and user flows

### `LoginPage`

Purpose:

- authenticate users
- collect username and password
- redirect users based on role

Behavior:

- calls `login(username, password)`
- if role is `OWNER`, redirect to `/admin`
- if role is `STAFF`, redirect to `/staff`
- if role is `VIP_CLIENT`, redirect to `/vip`

### `VipPortal`

Designed for VIP clients.

Features:

- product search filters
- product listing
- add-to-cart
- checkout with COD
- order history
- reorder previous orders

State:

- products
- search filters
- order history
- notification message

Integration:

- `GET /products`
- `GET /orders/history`
- `POST /orders`
- `POST /orders/:id/reorder`

### `AdminDashboard`

Designed for the owner role.

Features:

- product creation
- product updates and deletion
- VIP user creation
- order queue preview
- analytics summary

Integration:

- `GET /products`
- `GET /orders`
- `GET /users`
- `POST /products`
- `PUT /products/:id`
- `DELETE /products/:id`
- `POST /users`

### `StaffDashboard`

Designed for Shopify/processing staff.

Features:

- live order queue
- select order details
- update order statuses

Integration:

- `GET /orders`
- `PATCH /orders/:id/status`

### `NotFoundPage`

Fallback page for unsupported routes.

## 6. Components

### `Layout`

The shared layout component provides:

- top navigation
- logout button
- theme toggle
- role-aware quick links
- `QuickCallButton` floating support widget

### `ProductCard`

Displays product details and stock availability.
Includes an add button that is disabled when stock is zero.

### `CartDrawer`

A drawer component for cart management with:

- quantity update
- remove item
- subtotal summary
- checkout button

### `Modal`

A reusable modal wrapper for future dialog features.

### `QuickCallButton`

Provides contact action for phone and WhatsApp.
It automatically switches layout for mobile devices.

## 7. Hooks

### `useDebouncedValue`

This custom hook delays updates for the search input.
It avoids excessive API calls while the user types.

## 8. Routing and access control

The app uses `ProtectedRoute` in `App.tsx`:

- verifies authentication state
- checks allowed roles
- redirects unauthorized users to `/login`

This is the core guard for role-based navigation.

## 9. Theme and responsive design

The app uses Tailwind CSS for responsive UI.

Key points:

- `darkMode` state toggles `dark` class on the root `<div>`.
- layout and components adapt to mobile widths.
- `QuickCallButton` uses `window.innerWidth` to decide mobile/desktop UI.

## 10. Auth handling on the frontend

The frontend stores user role in `localStorage` for quick access, but it relies on backend session cookies for security.

Authentication flow:

1. User logs in.
2. Backend issues cookies.
3. Frontend calls profile endpoint to retrieve user info.
4. Protected routes use context state and role checks.

## 11. Notes for developers

- Add new pages under `src/pages`.
- Keep route definitions centralized in `App.tsx`.
- Reuse `api/axios.ts` for all backend requests.
- Use `AuthContext` and `CartContext` for shared state.
- Keep UI components stateless whenever possible.

## 12. Changing the frontend safely

- Use `npm run dev` during development.
- Use `npm run build` before production deployment.
- Do not hardcode API URLs; use `VITE_API_URL`.
- Keep `client/src/types.d.ts` synchronized with backend response shapes.
