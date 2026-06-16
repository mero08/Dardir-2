# Authentication System Guide

This guide explains how authentication works in the Dardir Pharmacy VIP Platform, including JWT token handling, login flow, role enforcement, and cookie-based session management.

## 1. Authentication overview

The system uses JSON Web Tokens (JWT) and HTTP-only cookies for secure authentication.

### Key points

- `accessToken` is a short-lived JWT used for API requests.
- `refreshToken` is a longer-lived JWT used to refresh the session.
- Both tokens are stored in HTTP-only cookies to prevent JavaScript access.
- Access is enforced through middleware in the backend.

## 2. Login flow

1. User submits credentials on the login page.
2. Frontend sends `POST /api/auth/login`.
3. Backend validates credentials using the Prisma `User` table.
4. Backend creates JWTs and sets cookies:
   - `accessToken` expires in 15 minutes
   - `refreshToken` expires in 7 days
5. Backend returns user profile data.
6. Frontend stores basic user details in context and local storage for role detection.

## 3. Token generation

Implemented in `server/src/utils/jwt.ts`:

- `signAccessToken(userId, role)`
- `signRefreshToken(userId, role)`

Example:

```ts
return jwt.sign({ sub: userId, role }, config.jwtAccessSecret, {
  expiresIn: "15m",
});
```

The payload includes:

- `sub` — user ID
- `role` — user role

## 4. Cookie configuration

Cookies are set as HTTP-only and `sameSite: lax`.
If `COOKIE_SECURE` is `true`, cookies are only sent over HTTPS.

This prevents client-side JavaScript from reading tokens and reduces XSS risk.

## 5. Protected routes

### Backend guards

`server/src/middleware/auth.ts` provides:

- `authenticate` — verifies access token and loads the user
- `authorize(...allowedRoles)` — checks user role against allowed roles

Example usage:

```ts
router.post("/", authenticate, authorize("VIP_CLIENT"), createOrder);
```

### Frontend guards

`client/src/App.tsx` uses `ProtectedRoute`:

- checks `user` and `loading`
- verifies role membership
- redirects to `/login` when unauthorized

## 6. Refresh token flow

### Endpoint: `POST /api/auth/refresh`

- reads `refreshToken` cookie
- verifies the token
- issues new `accessToken` and `refreshToken`
- returns `success: true`

This keeps the user session alive without asking for credentials again.

## 7. Logout flow

### Endpoint: `POST /api/auth/logout`

- clears both `accessToken` and `refreshToken`
- returns a success message
- frontend calls this when the user logs out

## 8. Role system

The backend uses these roles:

- `OWNER` — full administrative privileges
- `STAFF` — order processing and status updates
- `VIP_CLIENT` — order placement and history access

### Role-based route protection

| Role         | Allowed resources                                   |
| ------------ | --------------------------------------------------- |
| `OWNER`      | product management, user management, all order data |
| `STAFF`      | order queue, status updates, order listing          |
| `VIP_CLIENT` | product browsing, order creation, order history     |

## 9. Creating accounts

### Create owner account

Use seed data or direct database insert. The code currently does not provide a public owner signup endpoint.

### Create staff or VIP accounts

The owner can create staff and VIP accounts through `POST /api/users`.

Example request:

```json
{
  "fullName": "Front Desk",
  "username": "staff1",
  "phone": "+201000000001",
  "password": "StrongPass123",
  "role": "STAFF",
  "address": "Cairo"
}
```

## 10. Password hashing

The backend uses bcrypt to hash user passwords before storage.

Example:

```ts
const passwordHash = await bcrypt.hash(req.body.password, 10);
```

This ensures raw passwords are never saved to the database.

## 11. Token verification and security

### Access token verification

`verifyAccessToken(token)` returns a payload with `sub` and `role`.
If verification fails, the user receives `Unauthorized`.

### Refresh token verification

`verifyRefreshToken(token)` validates session renewal. If refresh token is invalid or expired, the user must log in again.

## 12. Backend security considerations

- Use strong secrets in production for `JWT_ACCESS_TOKEN_SECRET` and `JWT_REFRESH_TOKEN_SECRET`.
- Set `COOKIE_SECURE=true` in production to require HTTPS.
- Use short access token lifetimes and refresh tokens for session safety.
- Keep authorization logic centralized to prevent privilege escalation.

## 13. Recommendations for improvements

- Add a password reset workflow with email verification.
- Add account lockout after repeated failed login attempts.
- Implement refresh token invalidation on logout or rotation.
- Add MFA for owner and staff roles.
- Add an explicit admin user management UI.

## 14. Troubleshooting auth issues

- If login fails, verify that the user exists and the password is correct.
- If cookies are not sent, ensure the frontend is using `withCredentials: true`.
- If the access token expires, call `POST /api/auth/refresh`.
- If a VIP client sees a forbidden page, verify that their role is correctly stored in the backend and front end.
