# Hand Vein Biometric Management

A React and Express hand-vein biometric management dashboard. The application includes user registration, management, verification demo, API persistence, Axios domain whitelisting, and a React Error Boundary.

## Run locally

Install the server and client dependencies:

```sh
cd server
npm install
cd ../client
npm install
```

Run MongoDB locally, or set `MONGODB_URI` to your MongoDB connection string. The API uses `mongodb://127.0.0.1:27017/hand-vein-management` by default. To configure it with environment variables, copy `server/.env.example` to `server/.env` and update the values.

Start the API (from the repository root):

```sh
npm run server
```

Start the React application in a second terminal (from the repository root):

```sh
npm run client
```

Open http://localhost:5173. The API runs at http://localhost:5000.

During local development, Vite proxies frontend `/api` requests to the Express API so they remain same-origin in the browser.

## API

The API uses JSON request and response bodies. User records are stored in MongoDB and retain the hand-vein registration fields used by the dashboard. The registration and User Management pages use Axios for create, read, update, and delete operations; user input is validated and normalized by both the form and MongoDB schema. To connect Atlas, set `MONGODB_URI` in `server/.env` to your cluster connection string. Keep this file private and never commit database credentials.

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/` or `/api` | Show the API endpoint directory as JSON |
| GET | `/api/health` | Check API availability |
| GET, POST | `/api/users` | List users or create a user |
| GET, PUT, PATCH, DELETE | `/api/users/:id` | Read, update, or delete a user by MongoDB ID or registration ID |
| GET, POST | `/api/tasks` | List tasks or create a task |
| GET, PUT, PATCH, DELETE | `/api/tasks/:id` | Read, update, or delete a task by MongoDB ID |

Task fields include `title`, optional `description`, `status` (`pending`, `in_progress`, or `completed`), optional `dueDate`, and optional `assignedTo` (a user MongoDB ID).

## Checks

```sh
cd client
npm run build
npm run lint
```
