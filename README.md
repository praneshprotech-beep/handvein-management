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

Run MongoDB locally, or set `MONGODB_URI` to your MongoDB connection string. The API uses `mongodb://127.0.0.1:27017/hand-vein-management` by default. Configure `MONGODB_URI`, `JWT_SECRET`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` in the existing `server/.env` file. `JWT_SECRET` must be a private, random value of at least 32 characters. Keep this file private, never put secrets in frontend code, and do not commit credentials.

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

Most API endpoints use JSON request and response bodies; task attachment uploads use `multipart/form-data`. User records are stored in MongoDB and retain the hand-vein registration fields used by the dashboard. The registration and User Management pages use Axios for create, read, update, and delete operations; user input is validated and normalized by both the form and MongoDB schema. To connect Atlas, set `MONGODB_URI` in `server/.env` to your cluster connection string. Keep this file private and never commit database credentials.

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/` or `/api` | Show the API endpoint directory as JSON |
| GET | `/api/health` | Check API availability |
| POST | `/api/auth/register` | Create an account with name, email, department, age, and password |
| POST | `/api/auth/login` | Verify credentials and set a signed, HttpOnly JWT cookie |
| POST | `/api/auth/logout` | Clear the authentication cookie |
| GET | `/api/auth/me` | Return the signed-in account |
| GET, POST | `/api/users` | List or create hand-vein users (requires login) |
| GET, PUT, PATCH, DELETE | `/api/users/:id` | Read, update, or delete a hand-vein user (requires login) |
| GET, POST | `/api/tasks` | List or create tasks (requires login) |
| GET, PUT, PATCH, DELETE | `/api/tasks/:id` | Read, update, or delete a task (requires login) |
| POST | `/api/tasks/:id/attachments` | Upload up to 5 task images (5 MB each, requires login) |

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
