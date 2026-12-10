const BASE_URL = "http://localhost:3000"; // change 3000 to your backend's port

export const getToken = () => localStorage.getItem("token");

function payload() {
  try {
    return JSON.parse(atob(getToken().split(".")[1]));
  } catch {
    return null;
  }
}
export const getRole = () => payload()?.role || null;
export const getUserId = () => payload()?.id || null;

async function request(path, options = {}) {
  const token = getToken();
  const res = await fetch(BASE_URL + path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && token && path !== "/login") {
    localStorage.removeItem("token");
    window.location.reload();
  }
  if (!res.ok) throw new Error(data.error || "Something went wrong");
  return data;
}

export const login = (email, password) =>
  request("/login", { method: "POST", body: JSON.stringify({ email, password }) });
export const register = (name, email, password, role) =>
  request("/register", { method: "POST", body: JSON.stringify({ name, email, password, role }) });
export const getAssignments = () => request("/assignments");
export const createAssignment = (body) =>
  request("/assignments", { method: "POST", body: JSON.stringify(body) });
export const startAssignment = (id) => request(`/assignments/${id}/start`, { method: "POST" });
export const submitAttempt = (id, answer, link) =>
  request(`/attempts/${id}/submit`, { method: "POST", body: JSON.stringify({ answer, link }) });
export const getAttempt = (id) => request(`/attempts/${id}`);