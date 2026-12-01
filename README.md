# Task Manager — MERN + Material UI

Take-home assignment implementation. Five-column task table, CRUD, PDF upload/view/download, completion and deadline-based progress. No authentication (not requested).

## Setup (Windows PowerShell)

Prerequisites: Node.js 22, npm and a running MongoDB Community Server or MongoDB Atlas connection.

From the project root:

```powershell
npm install
Copy-Item backend/.env.example backend/.env
```

Edit `backend/.env` to set `MONGODB_URI` if needed. The default uses local MongoDB on port 27017. Then:

```powershell
npm run dev
```

Open http://localhost:5173. Backend: http://localhost:5000/api/health. Vite proxies `/api` to port 5000. On macOS/Linux use `cp backend/.env.example backend/.env` instead. To run services separately: `npm run dev -w backend` and `npm run dev -w frontend`.

Optional: `npm run seed` inserts the assignment's historical Study TypeScript sample (currently Failed). `npm test` runs dependency-free unit tests. `npm run build` creates frontend/dist. For deployment serve the built frontend with a reverse proxy for `/api`, or set `VITE_API_URL` before building and configure `CLIENT_ORIGIN` on the backend. Do not expose this unauthenticated demo to public untrusted traffic.

## API

| Method | Endpoint | Purpose |
|---|---|---|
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

Six unit tests cover deadline inclusivity, failed and achieved states, late completion, invalid dates and required fields. These passed in the development environment. npm registry DNS access and MongoDB runtime were unavailable there, so dependency installation, browser rendering, production build and live API/database integration remain unverified. No lockfile was generated; run npm install and commit the generated package-lock.json.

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
