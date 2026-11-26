# Hand Vein Biometric Management Dashboard

A responsive frontend-only dashboard built with React, Vite, Tailwind CSS v4, shadcn/ui-style local components, and Lucide icons. All displayed users, verification activity, and device statuses are sample data; the dashboard does not connect to a biometric device, API, or database.

## Run locally

```sh
npm install
npm run dev
```

Use `npm run build` for a production build and `npm run lint` to check the source.

## Source structure

- `src/components/layout/` — responsive navbar and state-driven sidebar
- `src/components/dashboard/` — reusable dashboard sections and cards
- `src/components/ui/` — local Button and Card primitives
- `src/data/dashboardData.js` — sample dashboard data
- `src/lib/utils.js` — Tailwind class-name utility
- `src/App.jsx` — page state, search filtering, and simulated Promise-based system check

The shadcn/ui generator settings are in `components.json`; Tailwind v4 is wired through the Vite plugin.
