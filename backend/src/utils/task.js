export function parseDeadline(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw Object.assign(new Error('Deadline must be YYYY-MM-DD.'), {status:400});
  const date = new Date(`${value}T23:59:59.999Z`);
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0,10) !== value) throw Object.assign(new Error('Invalid deadline.'), {status:400});
  return date;
}
export function progress(task, now = new Date()) {
  const deadline = new Date(task.deadline);
  if (now <= deadline) return 'In Progress';
  return task.status === 'DONE' && task.completedAt && new Date(task.completedAt) <= deadline ? 'Achieved' : 'Failed';
}
export function taskFields(body = {}) {
  const {title, description, deadline} = body;
  if (typeof title !== 'string' || !title.trim() || title.trim().length > 200) throw Object.assign(new Error('Title is required (maximum 200 characters).'), {status:400});
  if (typeof description !== 'string' || !description.trim() || description.trim().length > 5000) throw Object.assign(new Error('Description is required (maximum 5000 characters).'), {status:400});
  return {title:title.trim(), description:description.trim(), deadline:parseDeadline(deadline)};
}
export function serialize(task) {
  return {id:String(task._id), title:task.title, description:task.description, status:task.status, createdOn:task.createdOn, deadline:task.deadline, completedAt:task.completedAt, progress:progress(task), hasFile:Boolean(task.fileName), fileName:task.fileName || null};
}
