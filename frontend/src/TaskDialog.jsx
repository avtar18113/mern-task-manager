import React, { useState } from "react";
import {Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, TextField, Typography,} from "@mui/material";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import { request } from "./api";
export default function TaskDialog({ task, onClose, onSaved }) {
  const [fields, setFields] = useState({
    title: task?.title || "",
    description: task?.description || "",
    deadline: task?.deadline?.slice(0, 10) || "",
  });
  const [file, setFile] = useState(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  function change(e) {
    setFields((old) => ({ ...old, [e.target.name]: e.target.value }));
  }
  function selectFile(e) {
    const picked = e.target.files?.[0];
    e.target.value = "";
    if (!picked) return;
    if (picked.type !== "application/pdf" || picked.size > 5 * 1024 * 1024) {
      setError("Select a PDF file of up to 5 MB.");
      return;
    }
    setFile(picked);
    setError("");
  }
  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    setError("");
    if (
      !fields.title.trim() ||
      !fields.description.trim() ||
      !fields.deadline
    ) {
      setError("Complete all required fields.");
      return;
    }
    setBusy(true);
    try {
      const body = new FormData();
      Object.entries(fields).forEach(([key, value]) => body.append(key, value));
      if (file) body.append("file", file);
      await request(task ? `/${task.id}` : "", {
        method: task ? "PUT" : "POST",
        body,
      });
      onSaved();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Dialog
      open
      onClose={busy ? undefined : onClose}
      fullWidth
      maxWidth="sm"
      aria-labelledby="task-dialog-title"
    >
      <form onSubmit={submit}>
        <DialogTitle id="task-dialog-title">
          {task ? "Edit Task" : "Add Task"}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            {error && <Alert severity="error">{error}</Alert>}
            <TextField
              autoFocus
              required
              fullWidth
              label="Title"
              name="title"
              value={fields.title}
              onChange={change}
              slotProps={{ htmlInput: { maxLength: 200 } }}
              disabled={busy}
            />
            <TextField
              required
              fullWidth
              multiline
              minRows={3}
              label="Description"
              name="description"
              value={fields.description}
              onChange={change}
              slotProps={{ htmlInput: { maxLength: 5000 } }}
              disabled={busy}
            />
            <TextField
              required
              fullWidth
              type="date"
              label="Deadline"
              name="deadline"
              value={fields.deadline}
              onChange={change}
              slotProps={{ inputLabel: { shrink: true } }}
              disabled={busy}
            />
            {!task && (
              <>
                <Button
                  component="label"
                  variant="outlined"
                  startIcon={<UploadFileIcon />}
                  disabled={busy}
                  sx={{ alignSelf: "flex-start" }}
                >
                  Upload PDF
                  <input
                    hidden
                    type="file"
                    accept="application/pdf,.pdf"
                    onChange={selectFile}
                  />
                </Button>
                <Typography variant="caption" color="text.secondary">
                  Optional · PDF only · Max 5 MB
                </Typography>
                {file && (
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <Typography
                      variant="body2"
                      sx={{ overflowWrap: "anywhere" }}
                    >
                      {file.name}
                    </Typography>
                    <Button
                      size="small"
                      onClick={() => setFile(null)}
                      disabled={busy}
                    >
                      Remove
                    </Button>
                  </Stack>
                )}
              </>
            )}
            {task?.hasFile && (
              <Typography variant="body2" color="text.secondary">
                Existing PDF: {task.fileName}
              </Typography>
            )}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={busy}>
            {busy ? "Saving…" : task ? "Update" : "Save"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
