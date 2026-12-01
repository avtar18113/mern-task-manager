# Task Manager — MERN + Material UI

Take-home assignment implementation. Five-column task table, CRUD, PDF upload/view/download, completion and deadline-based progress. No authentication (not requested).

## Live deployment

| Service | URL |
|---|---|
| Frontend (Vercel) | https://mern-task-manager-chi.vercel.app/ |
| Backend (Render) | https://mern-task-manager-api-mfk5.onrender.com/api |
| Health endpoint | https://mern-task-manager-api-mfk5.onrender.com/api/health |
| Task API | https://mern-task-manager-api-mfk5.onrender.com/api/tasks |
| Source code | https://github.com/avtar18113/mern-task-manager |

The frontend is deployed on Vercel, the Express API on Render, and the database is hosted on MongoDB Atlas. The repository uses npm workspaces to manage both applications.

## Features

- Responsive five-column task table using React and Material UI.
- Add, edit, delete and mark tasks as done.
- Optional PDF attachment with inline viewing and download.
- Deadline-based progress: In Progress, Achieved and Failed.
- Server-side validation and centralized API error handling.

## Architecture

```mermaid
flowchart LR
    A[React + MUI / Vercel] -->|REST API| B[Express / Render]
    B -->|Mongoose| C[(MongoDB Atlas)]
```

## Setup (Windows PowerShell)

Prerequisites: Node.js 22 or 24, npm and a running MongoDB Community Server or MongoDB Atlas connection. Local deployment was reported working with Node.js 24.15.0.

From the project root:

```powershell
git clone https://github.com/avtar18113/mern-task-manager.git
cd mern-task-manager
npm ci
Copy-Item backend/.env.example backend/.env
```

Edit `backend/.env` to set `MONGODB_URI` if needed. The default uses local MongoDB on port 27017. Then:

```powershell
npm run dev
```

Open http://localhost:5173. Backend: http://localhost:5000/api/health. Vite proxies `/api` to port 5000. On macOS/Linux use `cp backend/.env.example backend/.env` instead. To run services separately: `npm run dev -w backend` and `npm run dev -w frontend`.

Optional: `npm run seed` inserts the assignment's historical Study TypeScript sample (currently Failed). `npm test` runs dependency-free unit tests. `npm run build` creates frontend/dist. For deployment serve the built frontend with a reverse proxy for `/api`, or set `VITE_API_URL` before building and configure `CLIENT_ORIGIN` on the backend. Do not expose this unauthenticated demo to public untrusted traffic.

## Environment configuration

Create `backend/.env` from the example and configure:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/task_manager
CLIENT_ORIGIN=http://localhost:5173
```

For Atlas, substitute your own database connection string. Never commit credentials. The backend workspace uses a DNS preload to work around the local Windows SRV resolution issue. If external DNS is blocked on your network, adjust the preload or use the Atlas-provided standard connection string.

Production configuration:

| Platform | Variable | Value |
|---|---|---|
| Render | MONGODB_URI | Private Atlas connection string |
| Render | CLIENT_ORIGIN | https://mern-task-manager-chi.vercel.app |
| Vercel | VITE_API_URL | https://mern-task-manager-api-mfk5.onrender.com/api |

Render supplies the PORT variable. The frontend uses the configured API URL at build time. The API is an unauthenticated assignment demo; use only non-sensitive test data and PDFs. CORS is not access control.

## API

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/health | Health check |
| GET | /api/tasks | List tasks without PDF bytes |
| GET | /api/tasks/:id | Retrieve one task |
| POST | /api/tasks | Create (multipart title, description, deadline, optional file) |
| PUT | /api/tasks/:id | Update (multipart title, description, deadline) |
| PATCH | /api/tasks/:id/done | Mark done before deadline |
| GET | /api/tasks/:id/file | View PDF inline |
| GET | /api/tasks/:id/file?download=1 | Download PDF |
| DELETE | /api/tasks/:id | Delete task and attachment |

Date input: YYYY-MM-DD. Responses contain id, title, description, deadline, createdOn, status, completedAt, progress, hasFile and fileName. Errors use `{message}` with appropriate HTTP status codes.

## Design decisions

- MongoDB Buffer stores PDF bytes; 5 MiB maximum, MIME and PDF signature checks (not malware scanning or full PDF parsing). File bytes are excluded from list responses.
- Deadline is inclusive through 23:59:59.999 UTC on the selected date; timezone unspecified in brief. Dates are displayed in UTC. Past deadlines are allowed for historical data. Late completion is rejected (409). Editing can change the deadline and progress is recalculated against the updated deadline.
- `completedAt` is an additional field to verify timely completion. `fileName` stores attachment metadata. Status remains TODO or DONE; progress remains In Progress until the deadline expires, then Achieved if completed in time or Failed otherwise. No scheduled database mutation required. UI refreshes every 30 seconds.
- Edit dialog keeps the original PDF, matching the reference screenshot with no upload control. PDF replacement/removal was not specified.
- UI follows the reference five-column table, blue app bar, floating add button, empty state and dialogs. Additional visible Add Task button improves discoverability.

## Verification

Six unit tests cover deadline inclusivity, failed and achieved states, late completion, invalid dates and required fields. All six passed when rerun against the original source archive on December 1, 2026. The public repository contains the dependency lockfile. Local operation and deployment were reported successful by the project owner; independent live API and browser acceptance testing were not completed during the review.

Run `npm test` for the unit suite and `npm run build` to verify the frontend production build. The following manual checks should be completed on the deployed application before submission.

Manual acceptance checks after installing:
1. Empty list displays No tasks found.
2. Add a future task with and without PDF; verify TODO and In Progress.
3. Reject blank fields, non-PDF and files over 5 MiB.
4. View and download PDF, edit text/date and confirm original PDF persists.
5. Mark a future task DONE; it remains In Progress before the deadline.
6. Create a historical TODO; it shows Failed and completion is disabled.
7. Test a historical DONE fixture in MongoDB with completedAt before deadline; verify Achieved.
8. Delete a task and confirm its attachment is gone. Refresh browser to verify persistence.
9. Check narrow viewport, keyboard dialog navigation, API error handling.
