# VEINX · Hand Vein Biometric Management

A React and Express hand-vein biometric management dashboard presented as VEINX, an Obsidian Noir biometric intelligence platform. The application includes account authentication, database-backed user registration and management, live Socket.IO connection status, API persistence, Axios domain whitelisting, and a React Error Boundary.

## Run locally

Install the server and client dependencies:

```sh
cd server
npm install
cd ../client
npm install
```

Run MongoDB locally, or set `MONGODB_URI` to your MongoDB connection string. Copy `server/.env.example` to `server/.env` and configure `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URLS`, `GEMINI_API_KEY`, `GEMINI_API_BASE_URL`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`. `JWT_SECRET` must be a private, random value of at least 32 characters. Keep this file private, never put secrets in frontend code, and do not commit credentials.

Copy `client/.env.example` to `client/.env` for local development. `VITE_API_URL` is the public base URL of the backend API; it is exposed in the browser bundle, so only put the API's public URL there, never secrets.

The AI endpoints require a Google Gemini API key in `GEMINI_API_KEY`; optionally set `GEMINI_MODEL` (defaults to `gemini-3.5-flash-lite`). The key stays on the server and is never sent to the browser. Task summaries send the task title, description, status, and due date to Google Gemini; attachments and biometric user profiles are excluded. Avoid storing sensitive personal or biometric information in task text.

Start the API (from the repository root):

```sh
npm run server
```

Start the React application in a second terminal (from the repository root):

```sh
npm run client
```

Open http://localhost:5173. The API runs at http://localhost:5000.

During local development, the frontend connects directly to the API configured by `VITE_API_URL`. `CLIENT_URLS` controls which frontend origins can use the API and accepts a comma-separated list. The UI shows connection status without displaying Socket.IO connection IDs or database identifiers.

## Deploy to Vercel and Render

- Deploy `client/` to Vercel. Set `VITE_API_URL` to the public Render API URL (for example, `https://<your-service>.onrender.com`) in the Vercel project environment variables, then redeploy.
- Deploy `server/` as a Render Web Service with build command `npm install` and start command `npm start`.
- Set the server environment variables in Render: `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URLS` (the exact Vercel site origin; comma-separate any additional allowed origins). To allow this team's Vercel previews, add `https://handvein-management-*-pranesh-raj.vercel.app`. Wildcard entries are HTTPS-only and should be restricted to your project and team. Set `NODE_ENV=production`. Render provides `PORT`.
- The frontend and backend use separate origins in this setup. Production auth cookies are therefore `Secure` and `SameSite=None`; the browser requires HTTPS for them.
- Do not put backend secrets in Vercel variables prefixed with `VITE_`; Vite embeds those values in public browser code.

## API

Most API endpoints use JSON request and response bodies; task attachment uploads use `multipart/form-data`. User profiles and their verification status are stored in MongoDB. User create, edit, delete, and status changes are recorded in the authenticated activity-history endpoint. Socket.IO broadcasts a non-sensitive change event so connected clients refresh profiles and history without reloading. The API assigns internal record references when profiles are created; these references are not displayed in the UI except for the generated user ID in activity history. To connect Atlas, set `MONGODB_URI` in `server/.env` to your cluster connection string. Keep this file private and never commit database credentials.

The current backend does not connect to a hand-vein scanner, process or store biometric images, calculate verification matches, or persist scan attempts. The Verification Lab lets an administrator update a profile's manual review status; it does not claim that a biometric scan was performed. The UI clearly distinguishes this status from unavailable scanner metrics.

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/` or `/api` | Show the API endpoint directory as JSON |
| GET | `/api/health` | Check API availability |
| POST | `/api/auth/register` | Create an account with name, email, department, age, and password |
| POST | `/api/auth/login` | Verify credentials and set a signed, HttpOnly JWT cookie |
| POST | `/api/auth/logout` | Clear the authentication cookie |
| GET | `/api/auth/me` | Return the signed-in account |
| GET, POST | `/api/users` | List hand-vein users (login); create (admin) |
| GET, PUT, PATCH, DELETE | `/api/users/:id` | Read (login); update or delete (admin) |
| PATCH | `/api/users/:id/verification` | Update a profile's manual review status (admin) |
| GET | `/api/users/activities` | List recent registration, profile, and status changes (login) |
| GET, POST | `/api/tasks` | List (login); create (admin) |
| GET, PUT, PATCH, DELETE | `/api/tasks/:id` | Read (login); update or delete (admin) |
| POST | `/api/tasks/:id/attachments` | Upload up to 5 task images (admin; 5 MB each) |
| POST | `/api/ai/chat` | Ask the AI assistant (login; 5 AI requests/minute/account) |
| POST | `/api/ai/tasks/:id/summarize` | Summarize a task (login; shared AI rate limit) |

The dashboard and protected pages require a signed-in account. New browser sessions start at account registration or login; the authentication cookie is scoped to the current browser session rather than persisted for 24 hours.

New accounts always receive the `member` role; the registration endpoint ignores any requested role. Authenticated members can read user/task records and use AI, but only admins can create, modify, or delete user/task records and upload task attachments. Promote or demote an existing account from the server directory with `npm run account:role -- <email> <admin|member>`. This command requires access to the configured MongoDB database. The sidebar hides admin pages for members and includes the AI Assistant for both roles; the API enforces the same permissions independently.

To try AI in Postman, sign in with `POST http://localhost:5000/api/auth/login` using JSON credentials and keep the returned `token` cookie in Postman's cookie jar. Then send `POST http://localhost:5000/api/ai/chat` with `Content-Type: application/json` and body `{"message":"What should I check before completing an enrollment task?"}`. To summarize a task, send `POST http://localhost:5000/api/ai/tasks/<task-id>/summarize` with JSON body `{}`. Both AI endpoints require a valid session and share a limit of 5 requests per minute per account; a `429` response means wait for the next window. Without `GEMINI_API_KEY`, the API responds with `503`.

Task fields include `title`, optional `description`, `status` (`pending`, `in_progress`, or `completed`), optional `dueDate`, optional `assignedTo` (a user MongoDB ID), and `attachments`. Each uploaded attachment stores its Cloudinary HTTPS address as `imageUrl` and Cloudinary public ID as `imagePublicId`, along with file metadata. Image selection is not available in the frontend; use the documented Postman endpoint.

Create a task with images in one request using `POST /api/tasks` and `multipart/form-data`. In Postman, add `title` (Text), `description` (Text), `status` (Text, such as `pending`), and `file` (File). You may also use `attachments` as the file key to attach multiple images. Alternatively, add images to an existing task with `POST /api/tasks/:id/attachments`, using the `attachments` file key. Both upload methods accept up to 5 images per request, 5 MB per image. Supported formats are JPEG, PNG, GIF, WebP, AVIF, BMP, and TIFF. The API uploads images to Cloudinary and stores each secure URL and its metadata in the task document; `GET /api/tasks` and `GET /api/tasks/:id` return the attachments. In Postman, remove any enabled form-data row with a blank key.

## Checks

```sh
cd server
npm test

cd ../client
npm run build
npm run lint
```
