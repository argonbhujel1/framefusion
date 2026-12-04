# Frame Fusion

Personalized photo gifts and keepsakes storefront.

## Stack
- React + Vite frontend
- Express + Node.js API
- Neon PostgreSQL database
- Cloudinary image uploads
- JWT-protected admin dashboard

## Neon database setup
1. Create a project at https://neon.tech.
2. Open the project dashboard and copy the pooled connection string from **Connect**.
3. In the backend Vercel project (Root Directory: `server`), add `DATABASE_URL` with that connection string.
4. Do not put `DATABASE_URL` in the frontend project.
5. Redeploy the backend. The API creates the required tables automatically on first connection.

## Local development
1. Copy `server/.env.example` to `server/.env`.
2. Set `DATABASE_URL`, `JWT_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD_HASH`.
3. Run `npm install` from the repository root.
4. Run `npm run dev`.
5. Open `http://localhost:5173`; the Vite proxy forwards `/api` to `http://localhost:5000`.

## Admin password hash
Generate a bcrypt hash using:
```bash
node -e "const b=require('bcryptjs'); console.log(b.hashSync('YOUR_STRONG_PASSWORD',12))"
```

## Vercel deployment (two projects)

### Backend
- Root Directory: `server`
- Add environment variables:
  - `DATABASE_URL` = Neon pooled PostgreSQL connection string
  - `JWT_SECRET`
  - `ADMIN_EMAIL`
  - `ADMIN_PASSWORD_HASH`
  - `CLIENT_URL` = frontend public origin (no trailing slash)
  - Cloudinary variables if image uploads are used
- Deploy and test `/api/health`. It should return `database: "connected"` and `provider: "Neon PostgreSQL"`.

### Frontend
- Root Directory: `client`
- Framework: Vite
- Build command: `npm run build`
- Output directory: `dist`
- No `VITE_API_URL` variable is needed. The `/api` rewrite proxies API requests to the backend.
- Optional `VITE_WHATSAPP_NUMBER`.

## Database tables
The API automatically creates `products`, `orders`, and `site_settings` tables in Neon. Existing MongoDB data is not automatically transferred; export/import it separately if you need to preserve existing products, orders, or contact settings.

## Current functionality
- Product catalogue and product management
- Customization order requests and order status management
- Public contact details editable from admin
- JWT-protected admin API
- Cloudinary photo uploads
- Neon PostgreSQL persistence


## Admin login and deployment configuration

In the **backend/server Vercel project**, set these Production Environment Variables:

- `ADMIN_EMAIL` = `framefusion@admin`
- `ADMIN_PASSWORD` = `framefusion@123`
- `JWT_SECRET` = a long random secret, not the admin password
- `DATABASE_URL` = the existing Neon PostgreSQL connection string
- `CLIENT_URL` = `https://client-five-zeta-95.vercel.app`

Remove an old `ADMIN_PASSWORD_HASH` if you want to use the plain `ADMIN_PASSWORD` value above. Redeploy the backend after saving environment variables. Redeploy the frontend after pushing these changes. Do not put these secrets in the frontend project.

The admin page uses the same-origin `/api` route so Vercel's rewrite is used consistently. The login identifier is accepted as text because `framefusion@admin` is not a conventional email domain.
