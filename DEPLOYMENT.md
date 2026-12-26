# JordanHarvest deployment — Neon + Render + Vercel

Architecture: Neon (PostgreSQL database) → Render (backend API, Docker) →
Vercel (frontend). Deploy in that order.

> **Security first:** earlier versions of this repo committed a database
> connection string, a JWT signing key, and a hard-coded admin password.
> Treat all of those as compromised. Generate fresh values and enter them
> only in Render — never commit them and never paste them into chat.

## 1. Neon (database)

1. Go to [console.neon.tech](https://console.neon.tech) → **New Project**.
2. Name: `jordan-harvest`
3. Region: **AWS eu-central-1 (Frankfurt)** — same region as Render.
4. Copy the **pooled** connection string (host contains `-pooler`). Keep it
   private; you will paste it into Render in the next step. It looks like:
   `postgresql://user:password@ep-xxxx-pooler.eu-central-1.aws.neon.tech/dbname?sslmode=require`

The backend accepts this `postgresql://` URI directly. On first start it
applies the EF Core PostgreSQL migration and seeds roles, role permissions,
6 agricultural groups, and the admin user.

## 2. Render (backend)

1. Go to [dashboard.render.com](https://dashboard.render.com) →
   **New → Blueprint**.
2. Select the `Esruuw/JordanHarvest_Management` repository, branch `main`.
   Render reads `render.yaml` and creates the `jordan-harvest-api` Docker
   web service (Frankfurt, free plan, health check `/health`).
3. When prompted, fill in the environment variables:

   | Variable | Value |
   |---|---|
   | `ConnectionStrings__DefaultConnection` | Neon **pooled** connection string from step 1 |
   | `Jwt__Key` | Fresh random secret, at least 32 characters (e.g. `openssl rand -base64 48`) |
   | `Jwt__Issuer` | `JordanHarvest` (pre-filled) |
   | `Jwt__Audience` | `JordanHarvestUsers` (pre-filled) |
   | `Jwt__ExpiryMinutes` | `480` (pre-filled) |
   | `Seed__AdminPassword` | The password you choose for username `admin` |
   | `Cors__AllowedOrigins` | Temporarily `http://localhost:5173`; update in step 4 |
   | `ASPNETCORE_ENVIRONMENT` | `Production` (pre-filled) |

   **Set `Seed__AdminPassword` before the first deploy starts.** The admin
   user is only seeded when the Users table is empty; if it is blank on
   first start, startup fails with a clear error and no admin is created.
   Changing it later does not reset an existing admin's password.
4. Deploy, then verify: open `https://jordan-harvest-api.onrender.com/health`
   — it should return `{"status":"ok"}`. Note the actual URL Render assigns;
   if the name was taken, use the assigned URL everywhere below.
   (Free services sleep when idle; the first request can take ~1 minute.)

## 3. Vercel (frontend)

1. Go to [vercel.com](https://vercel.com) → **Add New → Project** and import
   `Esruuw/JordanHarvest_Management`.
2. **Root Directory:** `frontend`
3. Framework preset: **Vite** (build `npm run build`, output `dist`).
4. Environment variable, set **before** the first production build
   (Vite bakes it into the bundle at build time):

   | Variable | Value |
   |---|---|
   | `VITE_API_URL` | `https://jordan-harvest-api.onrender.com` |

   Origin only — **no `/api` suffix**; the frontend adds `/api/...` paths
   itself. If you change this later, redeploy the frontend.
5. Deploy and note the production URL, e.g.
   `https://jordan-harvest.vercel.app`.

## 4. CORS + login test

1. In Render → `jordan-harvest-api` → **Environment**, set
   `Cors__AllowedOrigins` to the exact Vercel origin from step 3
   (e.g. `https://jordan-harvest.vercel.app`, no trailing slash).
   Save and let the service redeploy.
2. Open the Vercel site and log in with username `admin` and the
   `Seed__AdminPassword` you set in step 2. Allow ~1 minute for a sleeping
   free backend to wake on the first attempt.
3. After login, change/rotate credentials as needed and create real users
   with their roles.

## Local development

- Backend: set `ConnectionStrings__DefaultConnection` (local PostgreSQL),
  `Jwt__Key` (32+ chars) and, for a fresh database, `Seed__AdminPassword`,
  then `dotnet run` in `backend/`.
- Frontend: `npm install && npm run dev` in `frontend/` — the Vite dev
  proxy forwards `/api` to `http://localhost:5114`, or set `VITE_API_URL`
  in `frontend/.env` (see `frontend/.env.example`).
