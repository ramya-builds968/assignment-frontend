import { useState } from "react";
import Login from "./Login";
import Assignments from "./Assignments";
import Attempt from "./Attempt";
import { getToken, getRole } from "./api";

export default function App() {
  const [loggedIn, setLoggedIn] = useState(!!getToken());
  const [attemptId, setAttemptId] = useState(null);

  function logout() {
    localStorage.removeItem("token");
    setAttemptId(null);
    setLoggedIn(false);
  }

  if (!loggedIn) return <Login onLogin={() => setLoggedIn(true)} />;

  return (
    <>
      <nav className="navbar">
        <span className="brand" onClick={() => setAttemptId(null)}>AssignHub</span>
        <div className="nav-right">
          <span className="badge">{getRole()}</span>
          <button className="btn btn-ghost" onClick={logout}>Log out</button>
        </div>
      </nav>
      {attemptId ? (
        <Attempt id={attemptId} onBack={() => setAttemptId(null)} />
      ) : (
        <Assignments onOpenAttempt={setAttemptId} />
      )}
    </>
  );
}