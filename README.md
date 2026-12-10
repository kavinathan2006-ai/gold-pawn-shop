# Gold Pawn Shop Management System

## Secure local setup

This project uses **Supabase (PostgreSQL and Auth)** through the Express backend.

1. Run `backend/database/schema.sql` in the Supabase SQL Editor.
2. Copy `backend/.env.example` to `backend/.env` and add the Supabase URL, publishable key, secret key, and `CLIENT_URL=http://localhost:5173`.
3. Run `npm install` in both the project root and `backend`.
4. Start the backend with `npm run dev` from `backend`, then start the web app with `npm run dev` from the root.

On first run, the app opens a setup screen where you create the owner account and a strong password. Future visits require that account to sign in. Loan, payment, and interest records are stored through the backend; browser local storage is used only for the short-lived sign-in token, not business records.

### Deploying the frontend (Vercel)

The React app is ready to deploy as a static Vercel website. Before deploying it, deploy the Express API separately and obtain its public HTTPS URL.

1. In the Vercel project settings, set `VITE_API_URL` to `https://YOUR-BACKEND-URL/api`.
2. Deploy this repository with build command `npm run build` and output directory `dist`.
3. In the deployed backend environment set `CLIENT_URL` to the exact Vercel website URL, for example `https://gold-pawn-shop.vercel.app`.
4. In Supabase **Authentication → URL Configuration**, set the Site URL to that same Vercel URL and add it, plus `/reset-password` and `/set-password`, to Redirect URLs.

Never put `SUPABASE_SECRET_KEY` in the frontend or in a `VITE_` environment variable. The browser calls Express; Express securely calls Supabase.

### Important operations

- Use `POST /api/loans/accrue-interest` as an OWNER or MANAGER to post due monthly interest. It only processes active loans and retains each loan's monthly anniversary.
- Use `GET /api/reports/portfolio` for active/overdue exposure, collateral value, and loan-to-value ratio.
- Do not commit `backend/.env`. It contains database and cryptographic secrets.

---

# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
