import 'dotenv/config';
import e from "express";

const app = e();
app.use(e.json());

let todos: {
  id: string;
  title: string;
  completed: boolean;
}[] = [];

app.get("/todos", (req, res) => {
  res.json(todos);
});

app.get("/todos/status/:status", (req, res) => {
  const { status } = req.params;
  if (status !== "completed" && status !== "incomplete") {
    return res.status(400).json({ error: "status must be 'completed' or 'incomplete'" });
  }
  res.json(todos.filter((t) => t.completed === (status === "completed")));
});

app.get("/todos/:id", (req, res) => {
  const todo = todos.find((t) => t.id === req.params.id);
  if (!todo) return res.status(404).json({ error: "Todo not found" });
  res.json(todo);
});

app.post("/todos", (req, res) => {
  const { title, completed } = req.body;
  if (!title || typeof title !== "string" || !title.trim()) {
    return res.status(400).json({ error: "Title is required" });
  }
  const todo = { id: crypto.randomUUID(), title, completed: completed ?? false };
  todos.push(todo);
  res.status(201).json(todo);
});

app.put("/todos/:id", (req, res) => {
  const { id } = req.params;
  if (!todos.find((t) => t.id === id)) {
    return res.status(404).json({ error: "Todo not found" });
  }

  const { title, completed } = req.body;
  if (title !== undefined && !title.trim()) {
    return res.status(400).json({ error: "Title cannot be empty" });
  }

  todos = todos.map((t) =>
    t.id === id ? { ...t, title: title ?? t.title, completed: completed ?? t.completed } : t
  );
  res.json(todos.find((t) => t.id === id));
});

app.delete("/todos/:id", (req, res) => {
  const exists = todos.find((t) => t.id === req.params.id);
  if (!exists) return res.status(404).json({ error: "Todo not found" });
  todos = todos.filter((t) => t.id !== req.params.id);
  res.json({ message: "Todo deleted" });
});

const PORT = Number(process.env.PORT) || 8000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});