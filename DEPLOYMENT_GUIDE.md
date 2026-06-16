# Deployment Guide

This guide explains how to deploy the Dardir Pharmacy VIP Platform to production, including VPS, Render, Railway, frontend deployment, backend deployment, environment setup, domain configuration, SSL, and process management.

## 1. Production build overview

Before deployment, both layers must be built:

- Backend: `npm run build`
- Frontend: `npm run build`

The production build outputs:

- backend compiled files in `server/dist`
- frontend static assets in `client/dist`

## 2. Prerequisites for production

- Node.js 20.x
- npm
- PostgreSQL instance
- Docker (optional)
- Nginx or a process manager like PM2
- A valid domain and SSL certificate (Let's Encrypt, Cloudflare, or managed provider)

## 3. Deploying on a VPS

### Step 1: Prepare the server

1. SSH into the VPS.
2. Install Node.js and npm.
3. Install PostgreSQL or connect to a managed database.
4. Clone the repository.

```bash
git clone <repo-url>
cd dardir
```

### Step 2: Configure environment

Create a `.env` file in both `server` and `client` if needed.

Example for backend `server/.env`:

```text
DATABASE_URL=postgresql://dardir_user:securepassword@localhost:5432/dardir_db
JWT_ACCESS_TOKEN_SECRET=supersecretaccesstokenkey
JWT_REFRESH_TOKEN_SECRET=supersecretrefreshtokenkey
NODE_ENV=production
PORT=4000
CLIENT_URL=https://your-domain.com
COOKIE_SECURE=true
```

Example for frontend `client/.env`:

```text
VITE_API_URL=https://your-domain.com/api
```

### Step 3: Install dependencies and build

```bash
cd server
npm install
npm run build
cd ../client
npm install
npm run build
```

### Step 4: Start backend with PM2

Install PM2 globally if not installed:

```bash
npm install -g pm2
```

Start the backend:

```bash
cd server
pm run start
# or with PM2
pm2 start npm --name dardir-server -- run start
```

### Step 5: Serve frontend

For production, use a static web server or Nginx to serve `client/dist`.

Using `serve`:

```bash
npm install -g serve
cd client
serve -s dist
```

Or use Nginx to proxy the frontend files.

### Step 6: Configure Nginx

Example Nginx site configuration:

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        root /path/to/dardir/client/dist;
        try_files $uri $uri/ /index.html;
    }

    location /api/ {
        proxy_pass http://localhost:4000/api/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
    }
}
```

Then reload Nginx:

```bash
sudo nginx -t
sudo systemctl reload nginx
```

### Step 7: Enable SSL

Use Certbot for HTTPS:

```bash
sudo apt update
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

Follow prompts to obtain and install SSL certificates.

## 4. Deploying on Render

Render is a managed deployment platform with built-in PostgreSQL support.

### Backend deployment

1. Create a new Web Service.
2. Connect the Git repository.
3. Set build command:
   - `npm install && npm run build`
4. Set start command:
   - `npm start`
5. Add environment variables in Render dashboard:
   - `DATABASE_URL`
   - `JWT_ACCESS_TOKEN_SECRET`
   - `JWT_REFRESH_TOKEN_SECRET`
   - `NODE_ENV=production`
   - `PORT=4000`
   - `CLIENT_URL=https://<frontend-url>`
   - `COOKIE_SECURE=true`

### Frontend deployment

1. Create a new Static Site.
2. Connect the Git repository.
3. Set build command:
   - `cd client && npm install && npm run build`
4. Set publish directory:
   - `client/dist`
5. Set environment variable:
   - `VITE_API_URL=https://<backend-url>/api`

### Notes

- Render manages HTTPS automatically.
- Use Render secrets to secure credentials.

## 5. Deploying on Railway

Railway supports full stack applications and managed databases.

### Backend service

1. Create a Railway project.
2. Add a new Node.js service.
3. Set the build command:
   - `npm install && npm run build`
4. Set the start command:
   - `npm start`
5. Configure environment variables as needed.

### PostgreSQL database

1. Add a PostgreSQL plugin.
2. Copy the generated `DATABASE_URL` into the backend environment.
3. Run Prisma migrations in Railway console:
   - `npm run prisma:migrate`

### Frontend service

1. Add a separate static site service.
2. Set build command:
   - `cd client && npm install && npm run build`
3. Set publish directory:
   - `client/dist`
4. Set `VITE_API_URL` to the backend API.

## 6. Frontend deployment notes

The frontend build is generated in `client/dist`.
It can be served by:

- Nginx or Apache
- Static site platforms (Vercel, Netlify, Render, Railway)
- Docker container

### Example Nginx config for frontend only

```nginx
server {
    listen 80;
    server_name your-domain.com;

    root /path/to/dardir/client/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

## 7. Backend deployment notes

The backend can run as a Node.js app or in Docker.

### Use PM2 for process management

```bash
pm2 start npm --name dardir-server -- run start
pm2 save
pm2 startup
```

### Restart backend

```bash
pm2 restart dardir-server
```

### View logs

```bash
pm2 logs dardir-server
```

## 8. Docker deployment notes

The repository includes Docker support.

### Build and run with Docker Compose

```bash
docker-compose up --build
```

### Access services

- Backend: `http://localhost:4000`
- Frontend: `http://localhost:5173`

### Stop containers

```bash
docker-compose down
```

## 9. Domain and SSL configuration

### Domain setup

1. Point your DNS A record to your server IP.
2. Configure Nginx to use the domain.
3. Update `CLIENT_URL` and `VITE_API_URL` to use the domain.

### SSL setup

Use a certificate manager or Certbot for HTTPS.
Always serve cookies over HTTPS in production with `COOKIE_SECURE=true`.

## 10. Production environment recommendations

- Set `NODE_ENV=production`.
- Keep `JWT_ACCESS_TOKEN_SECRET` and `JWT_REFRESH_TOKEN_SECRET` strong and private.
- Use a dedicated production PostgreSQL database.
- Keep backend and frontend environment variables separate.
- Deploy the backend and frontend behind HTTPS.

## 11. Health check and monitoring

Add monitoring for:

- server availability
- database connectivity
- API latency
- host CPU and memory usage
- PM2 process uptime

## 12. Rollback strategy

- Keep previous Docker images or releases available.
- Test migration in staging before applying to production.
- Use environment configuration to switch back if needed.

## 13. Production readiness checklist

- [ ] Build backend with `npm run build`
- [ ] Build frontend with `npm run build`
- [ ] Set production environment variables
- [ ] Enable HTTPS and secure cookies
- [ ] Configure a process manager like PM2
- [ ] Verify API and frontend connectivity
- [ ] Test login and role-based routes
- [ ] Confirm database migrations applied successfully

## 14. Common deployment commands

### Build backend

```bash
cd server
npm install
npm run build
```

### Start backend in production

```bash
cd server
npm start
```

### Build frontend

```bash
cd client
npm install
npm run build
```

### Preview frontend

```bash
cd client
npm run preview
```

### Docker compose

```bash
docker-compose up --build
```

### PM2 commands

```bash
pm2 start npm --name dardir-server -- run start
pm2 restart dardir-server
pm2 logs dardir-server
```
