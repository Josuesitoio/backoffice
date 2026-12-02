if (!localStorage.getItem("authToken")) {
  window.location.href = "login.html";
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

let editingId = null;

// Mostrar nombre del usuario guardado
const userText = localStorage.getItem("authUser");
let user = null;
try {
  if (userText) {
    user = JSON.parse(userText);
  }
} catch (e) {
  localStorage.removeItem("authUser");
}

if (user && user.name) {
  userGreeting.textContent = user.name;
} else {
  userGreeting.textContent = "Usuario";
}

// Convierte un texto separado por comas en un arreglo
function separarPorComas(texto) {
  if (texto === "") {
    return [];
  }
  const partes = texto.split(",");
  const lista = [];
  for (let i = 0; i < partes.length; i++) {
    const item = partes[i].trim();
    if (item !== "") {
      lista.push(item);
    }
  }
  return lista;
}

// Abrir formulario para crear o editar
function openForm(project) {
  if (project) {
    editingId = project._id || project.id;
    formTitle.textContent = "Actualizar proyecto";
    saveProjectButton.textContent = "Guardar cambios";
    titleInput.value = project.title || "";
    descriptionInput.value = project.description || "";
    technologiesInput.value = project.technologies ? project.technologies.join(", ") : "";
    repositoryInput.value = project.repository || "";
    imagesInput.value = project.images ? project.images.join(", ") : "";
  } else {
    editingId = null;
    formTitle.textContent = "Agregar proyecto";
    saveProjectButton.textContent = "Guardar proyecto";
    projectForm.reset();
  }

  projectFormSection.hidden = false;
  toggleFormButton.textContent = "Ocultar formulario";
  projectFormSection.scrollIntoView();
}

// Cerrar formulario
function closeForm() {
  editingId = null;
  projectForm.reset();
  formTitle.textContent = "Agregar proyecto";
  saveProjectButton.textContent = "Guardar proyecto";
  projectFormSection.hidden = true;
  toggleFormButton.textContent = "Agregar proyecto";
}

// Dibujar los proyectos en la pantalla
function renderProjects(projects) {
  projectsGrid.innerHTML = "";
  projectsCount.textContent = "[" + projects.length + " PROYECTOS]";

  if (projects.length === 0) {
    projectsEmpty.hidden = false;
    return;
  }

  projectsEmpty.hidden = true;

  for (let i = 0; i < projects.length; i++) {
    const project = projects[i];
    const id = project._id || project.id;

    const card = projectTemplate.content.cloneNode(true);
    const indexTag = card.querySelector(".project-index-tag");
    const placeholder = card.querySelector(".project-diagram-placeholder");
    const image = card.querySelector(".project-image");
    const title = card.querySelector(".project-title");
    const description = card.querySelector(".project-description");
    const stackCount = card.querySelector(".metric-stack-count");
    const repoState = card.querySelector(".metric-repo-state");
    const techList = card.querySelector(".project-techs");
    const repoLink = card.querySelector(".project-repo-link");
    const editButton = card.querySelector(".btn-edit-project");
    const deleteButton = card.querySelector(".btn-delete-project");

    indexTag.textContent = "PRJ-" + (i + 1);
    title.textContent = project.title || "";
    description.textContent = project.description || "";

    if (project.images && project.images.length > 0) {
      image.src = project.images[0];
      image.hidden = false;
      placeholder.hidden = true;
    } else {
      image.hidden = true;
      placeholder.hidden = false;
    }

    const technologies = project.technologies || [];
    stackCount.textContent = technologies.length;

    for (let j = 0; j < technologies.length; j++) {
      const pill = document.createElement("span");
      pill.className = "tech-pill";
      pill.textContent = technologies[j];
      techList.appendChild(pill);
    }

    if (project.repository) {
      repoLink.href = project.repository;
      repoLink.hidden = false;
      repoState.textContent = "PUBLICADO";
    } else {
      repoLink.hidden = true;
      repoState.textContent = "NO DEFINIDO";
    }

    editButton.addEventListener("click", function () {
      openForm(project);
    });

    deleteButton.addEventListener("click", async function () {
      const seguro = confirm("¿Deseas eliminar este proyecto?");
      if (!seguro) {
        return;
      }

      try {
        await deleteProject(id);
        projectsStatus.textContent = "Proyecto eliminado";
        projectsStatus.className = "status-message is-visible is-success";
        loadProjects();
      } catch (error) {
        projectsStatus.textContent = error.message;
        projectsStatus.className = "status-message is-visible is-error";
      }
    });

    projectsGrid.appendChild(card);
  }
}

// Cargar proyectos desde la API
async function loadProjects() {
  try {
    const data = await getProjects();
    let projects = data;
    if (data.projects) {
      projects = data.projects;
    }
    renderProjects(projects);
  } catch (error) {
    projectsStatus.textContent = error.message;
    projectsStatus.className = "status-message is-visible is-error";
  }
}

// Botón mostrar / ocultar formulario
toggleFormButton.addEventListener("click", function () {
  if (projectFormSection.hidden) {
    openForm(null);
  } else {
    closeForm();
  }
});

// Botón cancelar formulario
cancelFormButton.addEventListener("click", function () {
  closeForm();
});

// Botón cerrar sesión
logoutButton.addEventListener("click", function () {
  localStorage.removeItem("authToken");
  localStorage.removeItem("authUser");
  window.location.href = "login.html";
});

// Guardar proyecto (crear o actualizar)
projectForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  const project = {
    title: titleInput.value,
    description: descriptionInput.value,
    technologies: separarPorComas(technologiesInput.value),
    images: separarPorComas(imagesInput.value)
  };

  if (repositoryInput.value !== "") {
    project.repository = repositoryInput.value;
  }

  if (user) {
    project.userId = user.id || user._id;
  }

  try {
    if (editingId) {
      await updateProject(editingId, project);
      projectsStatus.textContent = "Proyecto actualizado";
      projectsStatus.className = "status-message is-visible is-success";
    } else {
      await createProject(project);
      projectsStatus.textContent = "Proyecto creado";
      projectsStatus.className = "status-message is-visible is-success";
    }

    closeForm();
    loadProjects();
  } catch (error) {
    projectsStatus.textContent = error.message;
    projectsStatus.className = "status-message is-visible is-error";
  }
});

loadProjects();
