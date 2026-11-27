# Hand Vein Biometric Management System

A responsive frontend-only Hand Vein dashboard built with React, Vite, Tailwind CSS v4, React Router, React Hook Form, Zod, and Lucide icons. The app includes dashboard, user registration, user management, simulated verification, and settings pages. Registered user profiles and local preferences are stored in the browser; this app does not connect to a biometric device, API, or database.

## Run locally

```sh
npm install
npm run dev
```

Use `npm run build` for a production build and `npm run lint` to check the source.

## Pages

- `/` — Hand Vein user count and recent registrations
- `/register` — Validated hand vein user registration
- `/users` — Search, view, and delete browser-stored registrations
- `/verification` — Simulated pass/fail verification (no hardware connected)
- `/settings` — Local notification and session preferences
- Header links (`/file`, `/edit`, `/help`, `/login`, `/logout`) show short Hand Vein demo messages; authentication is not connected.

## Source structure

- `src/components/layout/` — responsive navbar and router-driven sidebar
- `src/components/dashboard/` — reusable dashboard sections and cards
- `src/components/forms/` — validated Hand Vein registration form
- `src/components/ui/` — local Button and Card primitives
- `src/data/dashboardData.js` — sample dashboard data
- `src/lib/handVeinSchema.js` — Zod registration schema
- `src/App.jsx` — routes, shared layout, and local user persistence

The shadcn/ui generator settings are in `components.json`; Tailwind v4 is wired through the Vite plugin.
