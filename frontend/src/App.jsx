import { useEffect, useState } from "react";

const API = "http://localhost:8000/api/tasks";

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState("normal");
  const [message, setMessage] = useState("");

  const loadTasks = async () => {
    const res = await fetch(API);
    setTasks(await res.json());
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    const res = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, priority }),
    });

    if (!res.ok) {
      const err = await res.json();
      setMessage(`Error: ${err.detail}`);
      return;
    }

    setTitle("");
    setMessage("Task added");
    loadTasks();
  };

  const handleToggle = async (id) => {
    await fetch(`${API}/${id}/toggle`, { method: "PATCH" });
    loadTasks();
  };

  const testSlow = async () => {
    setMessage("Running slow request...");
    const res = await fetch(`${API}/slow`);
    const data = await res.json();
    setMessage(data.status);
  };

  const testError = async () => {
    const res = await fetch(`${API}/error`);
    setMessage(`Server returned HTTP ${res.status}`);
  };

  const testJsError = () => {
    setMessage("Triggered unhandled JS error (check Loki)");
    setTimeout(() => {
      throw new Error("Simulated unhandled frontend JS error");
    }, 0);
  };

  return (
    <div style={{ maxWidth: 540, margin: "40px auto", fontFamily: "sans-serif" }}>
      <h2>Task Manager</h2>

      <form onSubmit={handleAdd} style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="New task (try 'urgent fix')..."
          style={{ flex: 1, padding: 8 }}
        />
        <select value={priority} onChange={(e) => setPriority(e.target.value)}>
          <option value="normal">Normal</option>
          <option value="high">High</option>
        </select>
        <button type="submit">Add</button>
      </form>

      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        <button onClick={testSlow}>Test Slow Endpoint</button>
        <button onClick={testError}>Test 500 Error</button>
        <button onClick={testJsError}>Test Unhandled JS Error</button>
      </div>

      {message && <p style={{ color: "#444" }}>{message}</p>}

      <ul style={{ listStyle: "none", padding: 0 }}>
        {Array.isArray(tasks) && tasks.map((t) => (
          <li
            key={t.id}
            onClick={() => handleToggle(t.id)}
            style={{
              padding: "10px",
              marginBottom: "8px",
              border: "1px solid #ddd",
              cursor: "pointer",
              textDecoration: t.completed ? "line-through" : "none",
            }}
          >
            <strong>[{t.priority.toUpperCase()}]</strong> {t.title}
          </li>
        ))}
      </ul>
    </div>
  );
}