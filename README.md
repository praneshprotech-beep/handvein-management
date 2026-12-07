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

Run MongoDB locally, or set `MONGODB_URI` to your MongoDB connection string. The API uses `mongodb://127.0.0.1:27017/hand-vein-management` by default. Configure `MONGODB_URI`, `JWT_SECRET`, `GEMINI_API_KEY`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` in the existing `server/.env` file. `JWT_SECRET` must be a private, random value of at least 32 characters. Keep this file private, never put secrets in frontend code, and do not commit credentials. Since the JWT value was shared in chat, replace it with a new random value before using the app; this will invalidate existing login cookies.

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

During local development, Vite proxies frontend `/api` requests and `/socket.io` WebSocket traffic to the Express API. The UI displays the current Socket.IO connection ID; it is temporary per browser connection and is not a permanent scanner or user ID.

## API

Most API endpoints use JSON request and response bodies; task attachment uploads use `multipart/form-data`. User records are stored in MongoDB and retain the hand-vein registration fields used by the dashboard. Registration IDs are assigned by the API when a user profile is created. The registration and User Management pages use Axios for create, read, update, and delete operations; user input is validated and normalized by both the form and MongoDB schema. To connect Atlas, set `MONGODB_URI` in `server/.env` to your cluster connection string. Keep this file private and never commit database credentials.

The current backend stores profile details but does not connect to a hand-vein scanner, process biometric images, calculate verification matches, or persist verification attempts. The Verification, History, and Analytics screens clearly indicate when those metrics are unavailable rather than showing simulated biometric results.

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
