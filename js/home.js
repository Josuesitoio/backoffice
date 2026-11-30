import {
  clearSession,
  createProject,
  deleteProject,
  getProjectById,
  getProjects,
  getStoredUser,
  getUserId,
  isAuthenticated,
  updateProject
} from "./api.js";

if (!isAuthenticated()) {
  clearSession();
  window.location.replace("login.html");
}

const userGreeting = document.getElementById("user-greeting");
const logoutButton = document.getElementById("logout-btn");
const toggleFormButton = document.getElementById("toggle-form-btn");
const cancelFormButton = document.getElementById("cancel-form-btn");
const projectFormSection = document.getElementById("project-form-section");
const projectForm = document.getElementById("project-form");
const formTitle = document.getElementById("form-title");
const saveProjectButton = document.getElementById("save-project-btn");
const projectsStatus = document.getElementById("projects-status");
const projectsCount = document.getElementById("projects-count");
const projectsEmpty = document.getElementById("projects-empty");
const projectsGrid = document.getElementById("projects-grid");
const projectTemplate = document.getElementById("project-card-template");

const titleInput = document.getElementById("project-title");
const descriptionInput = document.getElementById("project-description");
const technologiesInput = document.getElementById("project-technologies");
const repositoryInput = document.getElementById("project-repository");
const imagesInput = document.getElementById("project-images");

let editingProjectId = null;

function handleUnauthorized(error) {
  if (error?.status === 401 || error?.status === 403) {
    clearSession();
    window.location.replace("login.html");
    return true;
  }
  return false;
}

function showStatus(message, type = "info") {
  projectsStatus.textContent = message;
  projectsStatus.className = `status-message is-visible is-${type}`;
}

function clearStatus() {
  projectsStatus.textContent = "";
  projectsStatus.className = "status-message";
}

function renderUserGreeting() {
  const user = getStoredUser();
  if (user?.name) {
    const idLabel = user.itsonId ? ` / ID ${user.itsonId}` : "";
    userGreeting.textContent = `${user.name}${idLabel}`;
  } else {
    userGreeting.textContent = "Usuario autenticado";
  }
}

function openForm(project = null) {
  clearStatus();
  if (project) {
    editingProjectId = project._id || project.id;
    formTitle.textContent = "Actualizar proyecto";
    saveProjectButton.textContent = "Guardar cambios";
    titleInput.value = project.title || "";
    descriptionInput.value = project.description || "";
    technologiesInput.value = Array.isArray(project.technologies)
      ? project.technologies.join(", ")
      : "";
    repositoryInput.value = project.repository || "";
    imagesInput.value = Array.isArray(project.images) ? project.images.join(", ") : "";
  } else {
    editingProjectId = null;
    formTitle.textContent = "Agregar proyecto";
    saveProjectButton.textContent = "Guardar proyecto";
    projectForm.reset();
  }

  projectFormSection.hidden = false;
  toggleFormButton.textContent = "Ocultar formulario";
  projectFormSection.scrollIntoView({ behavior: "auto", block: "nearest" });
  titleInput.focus();
}

function closeForm() {
  editingProjectId = null;
  projectForm.reset();
  formTitle.textContent = "Agregar proyecto";
  saveProjectButton.textContent = "Guardar proyecto";
  projectFormSection.hidden = true;
  toggleFormButton.textContent = "Agregar proyecto";
}

function parseCommaList(value) {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function buildProjectCard(project, index) {
  const fragment = projectTemplate.content.cloneNode(true);
  const card = fragment.querySelector(".project-card");
  const indexTagEl = fragment.querySelector(".project-index-tag");
  const placeholderEl = fragment.querySelector(".project-diagram-placeholder");
  const imageEl = fragment.querySelector(".project-image");
  const titleEl = fragment.querySelector(".project-title");
  const descriptionEl = fragment.querySelector(".project-description");
  const stackCountEl = fragment.querySelector(".metric-stack-count");
  const repoStateEl = fragment.querySelector(".metric-repo-state");
  const techListEl = fragment.querySelector(".project-techs");
  const repoLinkEl = fragment.querySelector(".project-repo-link");
  const editButton = fragment.querySelector(".btn-edit-project");
  const deleteButton = fragment.querySelector(".btn-delete-project");

  const projectId = project._id || project.id;
  card.dataset.projectId = projectId || "";
  if (indexTagEl) {
    indexTagEl.textContent = `PRJ-${String(index + 1).padStart(2, "0")}`;
  }

  titleEl.textContent = project.title || "Proyecto sin título";
  descriptionEl.textContent = project.description || "Sin descripción registrada.";

  const firstImage = Array.isArray(project.images) ? project.images.find(Boolean) : null;
  if (firstImage) {
    imageEl.src = firstImage;
    imageEl.alt = `Vista técnica de ${project.title || "proyecto"}`;
    imageEl.hidden = false;
    if (placeholderEl) placeholderEl.hidden = true;
    imageEl.addEventListener("error", () => {
      imageEl.hidden = true;
      if (placeholderEl) placeholderEl.hidden = false;
    });
  } else {
    imageEl.hidden = true;
    if (placeholderEl) placeholderEl.hidden = false;
  }

  const technologies = Array.isArray(project.technologies) ? project.technologies : [];
  if (stackCountEl) {
    stackCountEl.textContent = String(technologies.length).padStart(2, "0");
  }

  techListEl.innerHTML = "";
  technologies.forEach((tech) => {
    const pill = document.createElement("span");
    pill.className = "tech-pill";
    pill.textContent = tech;
    techListEl.appendChild(pill);
  });

  if (project.repository) {
    repoLinkEl.href = project.repository;
    repoLinkEl.hidden = false;
    if (repoStateEl) repoStateEl.textContent = "PUBLICADO";
  } else {
    repoLinkEl.hidden = true;
    if (repoStateEl) repoStateEl.textContent = "NO DEFINIDO";
  }

  editButton.addEventListener("click", async () => {
    if (!projectId) {
      openForm(project);
      return;
    }

    editButton.disabled = true;
    deleteButton.disabled = true;
    editButton.textContent = "Cargando...";

    try {
      const response = await getProjectById(projectId);
      const latestProject = response?.project || response?.data || response || project;
      openForm(latestProject);
    } catch (error) {
      if (handleUnauthorized(error)) return;
      openForm(project);
      showStatus(
        error.message || "Se cargó la información local del proyecto para editar.",
        "info"
      );
    } finally {
      editButton.disabled = false;
      deleteButton.disabled = false;
      editButton.textContent = "Actualizar";
    }
  });

  deleteButton.addEventListener("click", async () => {
    if (!projectId) return;
    const confirmed = window.confirm(
      `¿Seguro que deseas eliminar el proyecto "${project.title || "seleccionado"}"?`
    );
    if (!confirmed) return;

    deleteButton.disabled = true;
    editButton.disabled = true;
    deleteButton.textContent = "Eliminando...";

    try {
      await deleteProject(projectId);
      if (editingProjectId === projectId) {
        closeForm();
      }
      showStatus("Proyecto eliminado correctamente.", "success");
      await loadProjects();
    } catch (error) {
      if (handleUnauthorized(error)) return;
      showStatus(error.message || "No se pudo eliminar el proyecto.", "error");
      deleteButton.disabled = false;
      editButton.disabled = false;
      deleteButton.textContent = "Eliminar";
    }
  });

  return fragment;
}

function renderProjects(projects) {
  projectsGrid.innerHTML = "";
  const total = projects.length;
  const padded = String(total).padStart(2, "0");
  projectsCount.textContent = `[${padded} ${total === 1 ? "PROYECTO" : "PROYECTOS"}]`;

  if (total === 0) {
    projectsEmpty.hidden = false;
    return;
  }

  projectsEmpty.hidden = true;
  projects.forEach((project, index) => {
    projectsGrid.appendChild(buildProjectCard(project, index));
  });
}

async function loadProjects() {
  projectsEmpty.hidden = true;
  projectsCount.textContent = "[CARGANDO...]";

  try {
    const result = await getProjects();
    const list = Array.isArray(result) ? result : result?.projects || result?.data || [];
    renderProjects(list);
  } catch (error) {
    if (handleUnauthorized(error)) return;
    projectsCount.textContent = "[00 PROYECTOS]";
    projectsEmpty.hidden = false;
    showStatus(error.message || "Error al cargar los proyectos.", "error");
  }
}

toggleFormButton?.addEventListener("click", () => {
  if (projectFormSection.hidden) {
    openForm(null);
  } else {
    closeForm();
  }
});

cancelFormButton?.addEventListener("click", () => {
  closeForm();
});

logoutButton?.addEventListener("click", () => {
  clearSession();
  window.location.replace("login.html");
});

projectForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearStatus();

  const title = titleInput.value.trim();
  const description = descriptionInput.value.trim();
  const technologies = parseCommaList(technologiesInput.value);
  const repository = repositoryInput.value.trim();
  const images = parseCommaList(imagesInput.value);

  const payload = {
    title,
    description,
    technologies,
    images
  };

  if (repository) {
    payload.repository = repository;
  }

  const userId = getUserId();
  if (userId) {
    payload.userId = userId;
  }

  saveProjectButton.disabled = true;
  saveProjectButton.textContent = editingProjectId ? "Actualizando..." : "Guardando...";

  try {
    if (editingProjectId) {
      await updateProject(editingProjectId, payload);
      showStatus("Proyecto actualizado correctamente.", "success");
    } else {
      await createProject(payload);
      showStatus("Proyecto creado correctamente.", "success");
    }

    closeForm();
    await loadProjects();
  } catch (error) {
    if (handleUnauthorized(error)) return;
    showStatus(error.message || "No se pudo guardar el proyecto.", "error");
  } finally {
    saveProjectButton.disabled = false;
    saveProjectButton.textContent = editingProjectId ? "Guardar cambios" : "Guardar proyecto";
  }
});

renderUserGreeting();
void loadProjects();
