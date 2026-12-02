# Vault — Cloud File Storage Frontend

React + Vite frontend for the Cloud File Storage Spring Boot API.

## Run locally

```bash
npm install
cp .env.example .env
npm run dev
```

Set `VITE_API_URL` to the API base URL (including `/api`). The default in the app points to the deployed Railway API.

## Build

```bash
npm run build
```

## Deployment

Deploy this directory on Vercel with:
- Root Directory: `frontend`
- Framework: Vite
- Build Command: `npm run build`
- Output Directory: `dist`
- Environment Variable: `VITE_API_URL=https://cloud-file-storage-api-production.up.railway.app/api`

The API must allow the Vercel production origin through its CORS configuration.
