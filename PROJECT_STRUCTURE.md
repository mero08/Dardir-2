# Project Structure

This document explains the overall repository layout, the role of each folder and file, and how frontend and backend communicate.

## Root structure

```text
/ (project root)
├── client/              # Frontend React + Vite application
├── server/              # Backend Express + TypeScript API
├── docker-compose.yml   # Local container setup
├── .env.example         # Environment variable template
├── README.md            # Project overview and entry point
├── FULL_SETUP_GUIDE.md  # Detailed setup instructions
└── ... other docs ...
```

## server/ folder

```text
server/
├── Dockerfile
├── package.json
├── prisma/
│   ├── schema.prisma
│   └── seed.ts
├── src/
│   ├── app.ts
│   ├── config.ts
│   ├── index.ts
│   ├── prisma.ts
│   ├── socket.ts
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   ├── utils/
│   └── types/
└── tsconfig.json
```

### Important files in `server/`

- `package.json` — backend dependency and script configuration.
- `Dockerfile` — production-ready backend container build.
- `tsconfig.json` — TypeScript compiler settings.
- `prisma/schema.prisma` — database schema and enum definitions.
- `prisma/seed.ts` — seed script for initial data.
- `src/app.ts` — Express application setup with middleware and route registration.
- `src/index.ts` — server startup and Socket.IO initialization.
- `src/config.ts` — environment variable loader.
- `src/prisma.ts` — Prisma client instance.
- `src/socket.ts` — Socket.IO server and event emitters.
- `src/controllers/` — request handlers for auth, products, orders, users.
- `src/routes/` — route definitions and endpoint mapping.
- `src/middleware/` — authentication, authorization, and error handling.
- `src/utils/` — JWT signing/verification and payload validation.

## client/ folder

```text
client/
├── Dockerfile
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── tsconfig.json
├── tsconfig.node.json
├── vite.config.ts
├── src/
│   ├── api/
│   ├── components/
│   ├── context/
│   ├── hooks/
│   ├── pages/
│   ├── types.d.ts
│   ├── main.tsx
│   ├── App.tsx
│   ├── index.css
│   └── vite-env.d.ts
└── dist/ (build output)
```

### Important files in `client/`

- `package.json` — frontend dependencies and scripts.
- `Dockerfile` — production-ready frontend container build.
- `index.html` — Vite entrypoint for the React app.
- `vite.config.ts` — Vite tooling and development server config.
- `tsconfig.json` — TypeScript compiler options for React.
- `tsconfig.node.json` — Node-specific type support for Vite tooling.
- `src/main.tsx` — mounts the React application.
- `src/App.tsx` — application routes, layout, and protected route handling.
- `src/index.css` — global CSS styles plus Tailwind base styles.
- `src/vite-env.d.ts` — environment typing for Vite.
- `src/api/axios.ts` — centralized Axios instance for API calls.
- `src/api/socket.ts` — Socket.IO client connection.
- `src/context/` — auth and cart state providers.
- `src/pages/` — page-level views for login, VIP portal, admin, staff, and 404.
- `src/components/` — reusable UI components.

## How frontend and backend communicate

### API base URL

The frontend uses `VITE_API_URL` from `client/.env` to connect to the backend.

Example:

```text
VITE_API_URL=http://localhost:4000/api
```

Axios sends requests like:

- `GET /products`
- `POST /auth/login`
- `POST /orders`

### CORS and cookies

The backend allows requests from `CLIENT_URL` configured in `server/config.ts`.
The frontend sends cookies for JWT tokens by setting `withCredentials: true`.

### Request flow example

1. VIP client logs in at `http://localhost:5173/login`.
2. Frontend calls `POST /api/auth/login`.
3. Backend validates credentials and sets `accessToken` and `refreshToken` cookies.
4. Frontend fetches `GET /api/auth/profile` to load the user profile.
5. The client navigates to `/vip` and fetches products.

## Routing and flow

### Frontend route map

```text
/login          -> LoginPage
/vip            -> VipPortal (VIP_CLIENT only)
/admin          -> AdminDashboard (OWNER only)
/staff          -> StaffDashboard (STAFF only)
/*              -> NotFoundPage
```

### Backend route map

```text
/api/auth       -> auth routes
/api/products   -> product management
/api/orders     -> order processing
/api/users      -> user management
```

## Architecture diagrams

### High-level architecture

```text
[Browser] -> [client/React app] -> [Axios / Socket.IO]
                                    |
                                    v
                             [server/Express API]
                                    |
                                    v
                           [PostgreSQL via Prisma ORM]
```

### Backend request lifecycle

```text
Incoming request
  ↓
app.ts middleware: helmet, cors, json, cookieParser, xss-clean, rateLimit
  ↓
Route matching in routes/*.ts
  ↓
Authentication middleware (authenticate)
  ↓
Authorization middleware (authorize) if needed
  ↓
Controller executes business logic
  ↓
Prisma database query
  ↓
Response returned or error forwarded
  ↓
errorHandler formats response
```

### Frontend data flow

```text
User action -> Component event -> Context / API call -> Backend response -> State update -> UI render
```

## Why structure matters

This separation ensures:

- maintainability by keeping backend and frontend separate
- clear developer ownership of each layer
- scalable growth as new pages, APIs, and database models are added
- safe deployment via Docker or native builds

## Key takeaways

- `server/` is responsible for business logic, data, authentication, and realtime events.
- `client/` is responsible for user interface, role-based routing, API integration, and state management.
- `docker-compose.yml` connects the backend, frontend, and database for local integration testing.
- Documentation files in the root provide reference and onboarding for new team members.
