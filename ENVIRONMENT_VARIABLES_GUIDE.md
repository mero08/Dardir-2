# Environment Variables Guide

This guide explains every environment variable used by the project, what it does, example values, and how to configure them for development and production.

## 1. Environment file overview

The project uses a root `.env.example` file as a template. The actual environment values should be stored in `.env` files or platform environment variables.

- `server/` reads variables via `dotenv` in `server/src/config.ts`.
- `client/` reads Vite variables via `import.meta.env`.

## 2. Backend environment variables

### `DATABASE_URL`

- Description: Connection string for PostgreSQL.
- Example:
  - `postgresql://dardir_user:securepassword@localhost:5432/dardir_db`
- Notes:
  - Use separate values for development and production.
  - Do not commit production credentials.

### `JWT_ACCESS_TOKEN_SECRET`

- Description: Secret used to sign access tokens.
- Example:
  - `supersecretaccesstokenkey`
- Notes:
  - Must be a strong random string in production.
  - Changing this invalidates existing access tokens.

### `JWT_REFRESH_TOKEN_SECRET`

- Description: Secret used to sign refresh tokens.
- Example:
  - `supersecretrefreshtokenkey`
- Notes:
  - Keep this value private.
  - Use a unique value from the access token secret.

### `NODE_ENV`

- Description: Node environment mode.
- Example: `development` or `production`
- Notes:
  - In production, this disables detailed error output.

### `PORT`

- Description: Port used by the backend server.
- Example: `4000`
- Notes:
  - The frontend assumes this port for local development.

### `CLIENT_URL`

- Description: Allowed frontend origin for CORS.
- Example: `http://localhost:5173`
- Notes:
  - This should match the frontend URL.
  - In production, set this to your production frontend domain.

### `COOKIE_SECURE`

- Description: Whether cookies should be marked secure.
- Example: `false` or `true`
- Notes:
  - Use `true` in production when using HTTPS.
  - Use `false` in local development.

## 3. Frontend environment variables

### `VITE_API_URL`

- Description: Base API URL for frontend API requests.
- Example: `http://localhost:4000/api`
- Notes:
  - Must include `/api` when calling backend endpoints.
  - Use production backend URL in production.

## 4. `.env.example` reference

```text
# Backend environment variables
DATABASE_URL=postgresql://dardir_user:securepassword@localhost:5432/dardir_db
JWT_ACCESS_TOKEN_SECRET=supersecretaccesstokenkey
JWT_REFRESH_TOKEN_SECRET=supersecretrefreshtokenkey
NODE_ENV=development
PORT=4000
CLIENT_URL=http://localhost:5173
COOKIE_SECURE=false

# Frontend environment variables
VITE_API_URL=http://localhost:4000/api
```

## 5. Setting up `.env`

Copy the example file:

```bash
cp .env.example .env
```

For Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Update values with your local or production settings.

## 6. Production recommendations

- Use separate `.env` values for production and development.
- Keep secrets out of Git.
- Use secure random strings for JWT secrets.
- Set `COOKIE_SECURE=true` in production.
- Use `NODE_ENV=production` and `DATABASE_URL` to point to production PostgreSQL.

## 7. Example production values

```text
DATABASE_URL=postgresql://dardir_prod_user:ProdPassword@db.example.com:5432/dardir_prod
JWT_ACCESS_TOKEN_SECRET=superLongSecureRandomStringAccess
JWT_REFRESH_TOKEN_SECRET=superLongSecureRandomStringRefresh
NODE_ENV=production
PORT=4000
CLIENT_URL=https://app.dardirpharmacy.com
COOKIE_SECURE=true
VITE_API_URL=https://api.dardirpharmacy.com/api
```

## 8. Platform environment variable guidance

### Render / Railway / Vercel

- Add the same keys in the platform environment settings.
- Do not store `.env` files with secrets inside version control.
- Use service-specific configuration pages to manage secrets safely.

## 9. Troubleshooting environment issues

### Missing `DATABASE_URL`

- Error: cannot connect to database.
- Fix: set `DATABASE_URL` to a valid PostgreSQL URL.

### Invalid JWT secrets

- Error: token verification fails.
- Fix: verify `JWT_ACCESS_TOKEN_SECRET` and `JWT_REFRESH_TOKEN_SECRET`.

### API unreachable from frontend

- Error: `VITE_API_URL` points to the wrong address.
- Fix: update `VITE_API_URL` in `client/.env`.

### Cookie not sent

- Error: login does not persist.
- Fix: ensure `withCredentials: true` and `COOKIE_SECURE` is configured correctly.

## 10. Final guidance

Always use the `.env.example` file as the public reference. Never commit actual secret values. Use environment variables to separate local development from production deployments.
