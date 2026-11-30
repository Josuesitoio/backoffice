const API_BASE = "https://portfolio-api-three-black.vercel.app/api/v1";
const TOKEN_KEY = "authToken";
const USER_KEY = "authUser";

function parseJwtPayload(token) {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const json = decodeURIComponent(
      atob(base64)
        .split("")
        .map((char) => "%" + ("00" + char.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    return JSON.parse(json);
  } catch {
    return null;
  }
}

export function getToken() {
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token || typeof token !== "string" || !token.trim()) {
    return null;
  }

  const parts = token.split(".");
  if (parts.length === 3) {
    const payload = parseJwtPayload(token);
    if (!payload) return null;
    if (typeof payload.exp === "number" && payload.exp * 1000 <= Date.now()) {
      clearSession();
      return null;
    }
  }

  return token;
}

export function isAuthenticated() {
  return Boolean(getToken());
}

export function saveSession(token, user = null) {
  localStorage.setItem(TOKEN_KEY, token);
  if (user) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function getUserId() {
  const user = getStoredUser();
  if (user?.id) return user.id;
  if (user?._id) return user._id;

  const token = getToken();
  if (!token) return null;
  const payload = parseJwtPayload(token);
  return payload?.id || payload?._id || payload?.userId || null;
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

function extractErrorMessage(data, fallback) {
  if (!data) return fallback;
  if (typeof data.message === "string" && data.message.trim()) return data.message;
  if (typeof data.error === "string" && data.error.trim()) return data.error;
  if (Array.isArray(data.errors) && data.errors.length > 0) {
    return data.errors.map((err) => err.msg || err.message || String(err)).join(", ");
  }
  return fallback;
}

async function apiRequest(path, options = {}, { auth = false } = {}) {
  const headers = {
    ...(options.headers || {})
  };

  if (options.body && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  if (auth) {
    const token = getToken();
    if (!token) {
      const error = new Error("Sesión no válida. Inicia sesión nuevamente.");
      error.status = 401;
      throw error;
    }
    headers["auth-token"] = token;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const error = new Error(
      extractErrorMessage(data, `Error en la solicitud (${response.status})`)
    );
    error.status = response.status;
    throw error;
  }

  return data;
}

export function registerUser(user) {
  return apiRequest("/auth/register", {
    method: "POST",
    body: JSON.stringify(user)
  });
}

export async function loginUser(credentials) {
  const data = await apiRequest("/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials)
  });

  if (!data?.token) {
    throw new Error("La respuesta del servidor no incluyó un token válido.");
  }

  saveSession(data.token, data.user || null);
  return data;
}

export function getProjects() {
  return apiRequest("/projects", { method: "GET" }, { auth: true });
}

export function getProjectById(projectId) {
  return apiRequest(
    `/projects/${encodeURIComponent(projectId)}`,
    { method: "GET" },
    { auth: true }
  );
}

export function createProject(project) {
  return apiRequest(
    "/projects",
    {
      method: "POST",
      body: JSON.stringify(project)
    },
    { auth: true }
  );
}

export function updateProject(projectId, updates) {
  return apiRequest(
    `/projects/${encodeURIComponent(projectId)}`,
    {
      method: "PUT",
      body: JSON.stringify(updates)
    },
    { auth: true }
  );
}

export function deleteProject(projectId) {
  return apiRequest(
    `/projects/${encodeURIComponent(projectId)}`,
    {
      method: "DELETE"
    },
    { auth: true }
  );
}
