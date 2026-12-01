import { useEffect, useState } from "react";

const API = "http://localhost:5002/api";

async function request(path, options = {}) {
  const response = await fetch(`${API}${path}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || "Something went wrong.");
  }

  return data;
}

function App() {
  const [user, setUser] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [checkingSession, setCheckingSession] = useState(true);
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    async function restoreSession() {
      try {
        const data = await request("/auth/me");
        setUser(data.user);
        const taskList = await request("/tasks");
        setTasks(taskList);
      } catch {
        // No active login yet; show the sign-in screen.
      } finally {
        setCheckingSession(false);
      }
    }

    restoreSession();
  }, []);

  async function handleAuth(event) {
    event.preventDefault();
    setError("");
    setBusy(true);

    try {
      const path = mode === "register" ? "/auth/register" : "/auth/login";
      const data = await request(path, {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });

      setUser(data.user);
      setTasks(await request("/tasks"));
      setPassword("");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleLogout() {
    setError("");

    try {
      await request("/auth/logout", { method: "POST" });
      setUser(null);
      setTasks([]);
      setEmail("");
      setPassword("");
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function handleCreateTask(event) {
    event.preventDefault();
    setError("");

    try {
      const task = await request("/tasks", {
        method: "POST",
        body: JSON.stringify({ title, description }),
      });

      setTasks((current) => [task, ...current]);
      setTitle("");
      setDescription("");
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function handleToggle(task) {
    setError("");

    try {
      const updated = await request(`/tasks/${task._id}`, {
        method: "PUT",
        body: JSON.stringify({ completed: !task.completed }),
      });

      setTasks((current) =>
        current.map((item) => (item._id === updated._id ? updated : item))
      );
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function handleEdit(task) {
    const newTitle = window.prompt("Update task title:", task.title);

    if (newTitle === null || !newTitle.trim()) return;

    setError("");

    try {
      const updated = await request(`/tasks/${task._id}`, {
        method: "PUT",
        body: JSON.stringify({ title: newTitle.trim() }),
      });

      setTasks((current) =>
        current.map((item) => (item._id === updated._id ? updated : item))
      );
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function handleDelete(taskId) {
    setError("");

    try {
      await request(`/tasks/${taskId}`, { method: "DELETE" });
      setTasks((current) => current.filter((task) => task._id !== taskId));
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  if (checkingSession) {
    return <div className="loading-screen">Checking your session…</div>;
  }

  if (!user) {
    return (
      <main className="auth-page">
        <section className="auth-card">
          <a className="wordmark" href="/">DAYMARK</a>
          <p className="eyebrow">A LITTLE MORE FOCUS</p>
          <h1>{mode === "login" ? "Welcome back." : "Make a fresh start."}</h1>
          <p className="muted">
            {mode === "login"
              ? "Sign in to see your personal task list."
              : "Create an account to start organizing your tasks."}
          </p>

          <form className="auth-form" onSubmit={handleAuth}>
            <label htmlFor="email">Email address</label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
            />

            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              minLength={8}
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="At least 8 characters"
            />

            {error && <p className="error-message">{error}</p>}

            <button className="primary-button" disabled={busy}>
              {busy
                ? "Please wait…"
                : mode === "login"
                  ? "Sign in"
                  : "Create account"}
            </button>
          </form>

          <p className="switch-mode">
            {mode === "login" ? "New here?" : "Already have an account?"}{" "}
            <button
              type="button"
              onClick={() => {
                setError("");
                setMode(mode === "login" ? "register" : "login");
              }}
            >
              {mode === "login" ? "Create an account" : "Sign in"}
            </button>
          </p>
        </section>
      </main>
    );
  }

  const completedCount = tasks.filter((task) => task.completed).length;

  return (
    <main className="dashboard">
      <header className="dashboard-header">
        <a className="wordmark" href="/">DAYMARK</a>
        <div className="account-area">
          <span>{user.email}</span>
          <button className="text-button" onClick={handleLogout}>Sign out</button>
        </div>
      </header>

      <section className="welcome">
        <p className="eyebrow">YOUR PERSONAL SPACE</p>
        <h1>Make room for<br /><em>what matters.</em></h1>
        <p className="muted">
          {tasks.length === 0
            ? "Start with one small thing you want to get done."
            : `${completedCount} of ${tasks.length} tasks complete. Keep going at your own pace.`}
        </p>
      </section>

      <section className="task-layout">
        <form className="new-task-card" onSubmit={handleCreateTask}>
          <p className="eyebrow">ADD A TASK</p>
          <h2>What’s on your mind?</h2>

          <label htmlFor="task-title">Task title</label>
          <input
            id="task-title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="e.g. Finish the project outline"
            maxLength={120}
            required
          />

          <label htmlFor="task-description">Details <span>(optional)</span></label>
          <textarea
            id="task-description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Add a little more context"
            rows={3}
          />

          {error && <p className="error-message">{error}</p>}

          <button className="primary-button">Add to my list <span>＋</span></button>
        </form>

        <section className="task-list-section">
          <div className="list-heading">
            <div>
              <p className="eyebrow">YOUR TASKS</p>
              <h2>Today’s list <span>{tasks.length}</span></h2>
            </div>
            <span className="list-mark">✳</span>
          </div>

          {tasks.length === 0 ? (
            <div className="empty-state">
              <span>☼</span>
              <p>Your list is clear.</p>
              <small>Add a task when you’re ready.</small>
            </div>
          ) : (
            <div className="task-list">
              {tasks.map((task) => (
                <article
                  className={task.completed ? "task-row completed" : "task-row"}
                  key={task._id}
                >
                  <button
                    className="check-button"
                    onClick={() => handleToggle(task)}
                    aria-label={task.completed ? "Mark incomplete" : "Mark complete"}
                  >
                    {task.completed ? "✓" : ""}
                  </button>

                  <div className="task-copy">
                    <h3>{task.title}</h3>
                    {task.description && <p>{task.description}</p>}
                  </div>

                  <div className="task-actions">
                    <button className="text-button" onClick={() => handleEdit(task)}>
                      Edit
                    </button>
                    <button
                      className="text-button delete-button"
                      onClick={() => handleDelete(task._id)}
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </section>

      <footer className="dashboard-footer">
        <span>DAYMARK TASK MANAGER</span>
        <span>Your tasks are private to your account.</span>
      </footer>
    </main>
  );
}

export default App;