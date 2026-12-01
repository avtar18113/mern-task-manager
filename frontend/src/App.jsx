import React, { useCallback, useEffect, useState } from "react";
import {
  Alert,
  AppBar,
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Fab,
  IconButton,
  Paper,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Toolbar,
  Tooltip,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import DownloadIcon from "@mui/icons-material/Download";
import TaskDialog from "./TaskDialog";
import { request, fileUrl } from "./api";
function deadlineLabel(date) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(date));
}
function Action({ label, children, ...props }) {
  return (
    <Tooltip title={label}>
      <span>
        <IconButton size="small" aria-label={label} {...props}>
          {children}
        </IconButton>
      </span>
    </Tooltip>
  );
}
export default function App() {
  const [tasks, setTasks] = useState([]),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [dialog, setDialog] = useState(null),
    [deleting, setDeleting] = useState(null),
    [busy, setBusy] = useState(false),
    [notice, setNotice] = useState("");
  const load = useCallback(async (signal) => {
    try {
      const data = await request("", { signal });
      if (!signal?.aborted) {
        setTasks(data);
        setError("");
      }
    } catch (err) {
      if (!signal?.aborted) setError(err.message);
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    const timer = setInterval(() => load(controller.signal), 30000);
    return () => {
      controller.abort();
      clearInterval(timer);
    };
  }, [load]);
  async function mutate(path, method, message) {
    if (busy) return;
    setBusy(true);
    try {
      await request(path, { method });
      setDeleting(null);
      setNotice(message);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  function saved() {
    setDialog(null);
    setNotice("Task saved successfully.");
    load();
  }
  return (
    <>
      <AppBar position="static" elevation={1}>
        <Toolbar>
          <Typography variant="h6" component="h1" sx={{ fontWeight: 600 }}>
            Task Manager
          </Typography>
        </Toolbar>
      </AppBar>
      <Container maxWidth="lg" sx={{ py: 4, pb: 12 }}>
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          sx={{ mb: 2 }}
        >
          <Box>
            <Typography variant="h5" fontWeight={600}>
              Tasks
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Manage your tasks and deadlines.
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setDialog({})}
          >
            Add Task
          </Button>
        </Stack>
        {error && (
          <Alert
            severity="error"
            sx={{ mb: 2 }}
            action={
              <Button color="inherit" onClick={() => load()}>
                Retry
              </Button>
            }
          >
            {error}
          </Alert>
        )}
        {loading ? (
          <Box sx={{ display: "grid", placeItems: "center", minHeight: 300 }}>
            <CircularProgress />
          </Box>
        ) : !tasks.length ? (
          <Paper
            variant="outlined"
            sx={{ minHeight: 360, display: "grid", placeItems: "center" }}
          >
            <Typography variant="h6">
              {error ? "Unable to load tasks" : "No tasks found!"}
            </Typography>
          </Paper>
        ) : (
          <TableContainer component={Paper} variant="outlined">
            <Table aria-label="Tasks" sx={{ minWidth: 720 }}>
              <TableHead>
                <TableRow sx={{ backgroundColor: "#f1f5f9" }}>
                  {[
                    "Title",
                    "Description",
                    "Deadline",
                    "Status",
                    "Actions",
                  ].map((label) => (
                    <TableCell key={label} sx={{ fontWeight: 700 }}>
                      {label}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {tasks.map((task) => (
                  <TableRow key={task.id} hover>
                    <TableCell
                      sx={{
                        fontWeight: 600,
                        maxWidth: 220,
                        overflowWrap: "anywhere",
                      }}
                    >
                      {task.title}
                    </TableCell>
                    <TableCell
                      sx={{
                        maxWidth: 340,
                        whiteSpace: "pre-wrap",
                        overflowWrap: "anywhere",
                      }}
                    >
                      {task.description}
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ whiteSpace: "nowrap" }}>
                        {deadlineLabel(task.deadline)}
                      </Typography>
                      <Typography
                        variant="caption"
                        color={
                          task.progress === "Failed"
                            ? "error.main"
                            : task.progress === "Achieved"
                            ? "success.main"
                            : "text.secondary"
                        }
                      >
                        {task.progress}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        size="small"
                        label={task.status}
                        color={task.status === "DONE" ? "success" : "warning"}
                      />
                    </TableCell>
                    <TableCell>
                      <Stack direction="row" spacing={0.25}>
                        {task.status === "TODO" && (
                          <Action
                            label={
                              task.progress === "Failed"
                                ? "Deadline passed"
                                : "Mark as Done"
                            }
                            color="success"
                            disabled={busy || task.progress === "Failed"}
                            onClick={() =>
                              mutate(
                                `/${task.id}/done`,
                                "PATCH",
                                "Task marked as done."
                              )
                            }
                          >
                            <CheckCircleIcon fontSize="small" />
                          </Action>
                        )}
                        {task.hasFile && (
                          <>
                            <Action
                              label="View PDF"
                              color="primary"
                              component="a"
                              href={fileUrl(task.id)}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <PictureAsPdfIcon fontSize="small" />
                            </Action>
                            <Action
                              label="Download PDF"
                              color="primary"
                              component="a"
                              href={fileUrl(task.id, true)}
                            >
                              <DownloadIcon fontSize="small" />
                            </Action>
                          </>
                        )}
                        <Action
                          label="Edit task"
                          color="secondary"
                          disabled={busy}
                          onClick={() => setDialog({ task })}
                        >
                          <EditIcon fontSize="small" />
                        </Action>
                        <Action
                          label="Delete task"
                          color="error"
                          disabled={busy}
                          onClick={() => setDeleting(task)}
                        >
                          <DeleteIcon fontSize="small" />
                        </Action>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Container>
      <Fab
        color="primary"
        aria-label="Add task"
        onClick={() => setDialog({})}
        sx={{ position: "fixed", bottom: 24, right: 24 }}
      >
        <AddIcon />
      </Fab>
      {dialog && (
        <TaskDialog
          task={dialog.task}
          onClose={() => setDialog(null)}
          onSaved={saved}
        />
      )}
      <Dialog
        open={Boolean(deleting)}
        onClose={busy ? undefined : () => setDeleting(null)}
      >
        <DialogTitle>Delete task?</DialogTitle>
        <DialogContent>
          <Typography>
            Delete “{deleting?.title}” and its attached PDF? This cannot be
            undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button disabled={busy} onClick={() => setDeleting(null)}>
            Cancel
          </Button>
          <Button
            disabled={busy}
            color="error"
            variant="contained"
            onClick={() => mutate(`/${deleting.id}`, "DELETE", "Task deleted.")}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
      <Snackbar
        open={Boolean(notice)}
        autoHideDuration={3500}
        onClose={() => setNotice("")}
        message={notice}
      />
    </>
  );
}
