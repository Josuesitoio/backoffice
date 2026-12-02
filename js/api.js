const API_BASE = "https://portfolio-api-three-black.vercel.app/api/v1";

async function registerUser(user) {
  const res = await fetch(API_BASE + "/auth/register", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(user)
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || "Error al registrar usuario");
  }
  return data;
}

async function loginUser(email, password) {
  const res = await fetch(API_BASE + "/auth/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      email: email,
      password: password
    })
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || "Error al iniciar sesión");
  }

  localStorage.setItem("authToken", data.token);
  if (data.user) {
    localStorage.setItem("authUser", JSON.stringify(data.user));
  }
  return data;
}

async function getProjects() {
  const token = localStorage.getItem("authToken");
  const res = await fetch(API_BASE + "/projects", {
    headers: {
      "auth-token": token
    }
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || "Error al obtener proyectos");
  }
  return data;
}

async function createProject(project) {
  const token = localStorage.getItem("authToken");
  const res = await fetch(API_BASE + "/projects", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "auth-token": token
    },
    body: JSON.stringify(project)
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || "Error al crear proyecto");
  }
  return data;
}

async function updateProject(id, project) {
  const token = localStorage.getItem("authToken");
  const res = await fetch(API_BASE + "/projects/" + id, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      "auth-token": token
    },
    body: JSON.stringify(project)
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || "Error al actualizar proyecto");
  }
  return data;
}

async function deleteProject(id) {
  const token = localStorage.getItem("authToken");
  const res = await fetch(API_BASE + "/projects/" + id, {
    method: "DELETE",
    headers: {
      "auth-token": token
    }
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || "Error al eliminar proyecto");
  }
  return data;
}
