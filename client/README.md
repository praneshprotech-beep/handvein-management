# VEINX · Biometric Intelligence

The React/Vite frontend for the Hand Vein Management application. VEINX uses an Obsidian Noir visual system with a responsive navigation shell, editorial overview, identity archive, enrollment form, verification capability status, analytics, activity history, and account screens.

The client uses the existing authenticated Express API for user records and activity history. The API assigns internal record references, which are not displayed in the interface except for generated user IDs in activity history. Socket.IO signals profile changes so connected clients refresh dashboard data. The hand-vein artwork is an inline SVG illustration; this frontend does not upload biometric images or simulate scanner matches. The Verification Lab can update manual review status but does not perform biometric verification.

## Run locally

From the repository root, start the API and frontend in separate terminals:

```sh
npm run server
npm run client
```

Copy `.env.example` to `.env` and set `VITE_API_URL` to the API's public base URL. During local development, this is commonly `http://localhost:5000`; in production, use the public Render service URL. The frontend connects directly to this API for HTTP and Socket.IO traffic. Configure database and server credentials in `server/.env`; never place secrets in frontend code.

## Checks

```sh
npm run lint
npm run build
```

## Main implementation

- `src/App.jsx` — routes, authentication, API data loading, and Socket.IO lifecycle
- `src/pages/` — overview, identity archive, registration, verification, analytics, history, and settings
- `src/components/layout/` — responsive sidebar, account header, and footer
- `src/components/forms/` — validated profile registration/edit flow
- `src/components/BiometricArtwork.jsx` — original inline hand-vein visual
- `src/veinx.css` — VEINX Obsidian Noir theme and responsive layout layer
