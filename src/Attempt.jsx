import { useEffect, useState } from "react";
import { getAttempt, submitAttempt } from "./api";

function format(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

export default function Attempt({ id, onBack }) {
  const [attempt, setAttempt] = useState(null);
  const [answer, setAnswer] = useState("");
  const [link, setLink] = useState("");
  const [left, setLeft] = useState(0);
  const [error, setError] = useState("");

  const load = () => getAttempt(id).then(setAttempt).catch((e) => setError(e.message));
  useEffect(() => { load(); }, [id]);

  useEffect(() => {
    if (!attempt || attempt.status !== "in_progress") return;
    const tick = () => {
      const ms = new Date(attempt.deadline) - Date.now();
      setLeft(ms);
      if (ms <= 0) load();
    };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [attempt]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      await submitAttempt(id, answer, link);
      load();
    } catch (err) {
      setError(err.message);
      load();
    }
  }

  if (!attempt) {
    return (
      <div className="container">
        {error ? <div className="error">{error}</div> : <p className="muted">Loading...</p>}
      </div>
    );
  }

  const inProgress = attempt.status === "in_progress";
  const checks = attempt.checks;

  return (
    <div className="container" style={{ maxWidth: 720 }}>
      <button className="btn btn-ghost" onClick={onBack} style={{ marginBottom: 16 }}>
        Back
      </button>
      <div className="card">
        <div className="page-head">
          <h2 style={{ margin: 0 }}>Assignment attempt</h2>
          <span className={`badge ${attempt.status === "reviewed" ? "ok" : attempt.status === "timed_out" ? "bad" : ""}`}>
            {attempt.status.replace("_", " ")}
          </span>
        </div>
        {error && <div className="error">{error}</div>}

        {inProgress ? (
          <form onSubmit={handleSubmit}>
            <p className="muted" style={{ margin: 0 }}>Time left</p>
            <div className={`timer ${left < 60000 ? "low" : ""}`}>{format(left)}</div>
            <div className="field" style={{ marginTop: 16 }}>
              <label>Your answer</label>
              <textarea value={answer} onChange={(e) => setAnswer(e.target.value)} />
            </div>
            <div className="field">
              <label>Link (optional)</label>
              <input placeholder="https://..." value={link} onChange={(e) => setLink(e.target.value)} />
            </div>
            <button className="btn btn-primary" type="submit">Submit</button>
          </form>
        ) : attempt.status === "timed_out" ? (
          <p className="muted">Time ran out before this attempt was submitted.</p>
        ) : (
          <>
            <p className="muted" style={{ margin: 0 }}>Your score</p>
            <div className="score">{attempt.score}</div>
            <div className="checks">
              {checks &&
                [
                  ["Answer is not empty", checks.answer_not_empty],
                  ["Link is valid", checks.link_valid],
                  ["Answer is long enough", checks.answer_long_enough],
                ].map(([label, ok]) => (
                  <div className="check" key={label}>
                    <span>{label}</span>
                    <span className={`badge ${ok ? "ok" : "bad"}`}>{ok ? "Passed" : "Failed"}</span>
                  </div>
                ))}
            </div>
            <h3>Your answer</h3>
            <p style={{ whiteSpace: "pre-wrap" }}>{attempt.answer}</p>
            {attempt.link && (
              <a href={attempt.link} target="_blank" rel="noreferrer">{attempt.link}</a>
            )}
          </>
        )}
      </div>
    </div>
  );
}