import { useEffect, useState } from "react";
import { getAssignments, createAssignment, startAssignment, getRole, getUserId } from "./api";

const key = (assignmentId) => `${getUserId()}:${assignmentId}`;
const saved = () => {
  try { return JSON.parse(localStorage.getItem("attempts")) || {}; } catch { return {}; }
};

export default function Assignments({ onOpenAttempt }) {
  const role = getRole();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", time_limit_minutes: 30 });

  async function load() {
    try { setItems(await getAssignments()); }
    catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);

  async function handleCreate(e) {
    e.preventDefault();
    setError("");
    try {
      await createAssignment({ ...form, time_limit_minutes: Number(form.time_limit_minutes) });
      setForm({ title: "", description: "", time_limit_minutes: 30 });
      setShowForm(false);
      load();
    } catch (err) { setError(err.message); }
  }

  async function handleStart(id) {
    setError("");
    const all = saved();
    if (all[key(id)]) return onOpenAttempt(all[key(id)]);
    try {
      const attempt = await startAssignment(id);
      localStorage.setItem("attempts", JSON.stringify({ ...all, [key(id)]: attempt.id }));
      onOpenAttempt(attempt.id);
    } catch (err) { setError(err.message); }
  }

  return (
    <div className="container">
      <div className="page-head">
        <div>
          <h1>Assignments</h1>
          <span className="muted">{items.length} available</span>
        </div>
        {role === "admin" && (
          <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
            {showForm ? "Cancel" : "+ New assignment"}
          </button>
        )}
      </div>

      {error && <div className="error">{error}</div>}

      {showForm && (
        <form className="card" style={{ marginBottom: 20 }} onSubmit={handleCreate}>
          <div className="field">
            <label>Title</label>
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div className="field">
            <label>Description</label>
            <textarea style={{ minHeight: 100 }} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="field">
            <label>Time limit (minutes)</label>
            <input type="number" min="1" value={form.time_limit_minutes} onChange={(e) => setForm({ ...form, time_limit_minutes: e.target.value })} />
          </div>
          <button className="btn btn-primary" type="submit">Create assignment</button>
        </form>
      )}

      {loading ? <p className="muted">Loading...</p> : items.length === 0 ? (
        <div className="card"><p className="muted">No assignments yet.</p></div>
      ) : (
        <div className="grid">
          {items.map((a) => (
            <div className="card" key={a.id}>
              <h3>{a.title}</h3>
              <p className="muted" style={{ margin: 0, flex: 1 }}>{a.description}</p>
              <div><span className="badge">{a.time_limit_minutes} min</span></div>
              {role === "student" && (
                <button className="btn btn-primary" onClick={() => handleStart(a.id)}>
                  {saved()[key(a.id)] ? "Continue" : "Start"}
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}