import { isAuthenticated, loginUser } from "./api.js";

if (isAuthenticated()) {
  window.location.replace("home.html");
}

const form = document.getElementById("login-form");
const submitButton = document.getElementById("login-submit");
const statusBox = document.getElementById("login-status");

function showStatus(message, type = "error") {
  statusBox.textContent = message;
  statusBox.className = `status-message is-visible is-${type}`;
}

function clearStatus() {
  statusBox.textContent = "";
  statusBox.className = "status-message";
}

form?.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearStatus();

  const email = document.getElementById("login-email").value.trim();
  const password = document.getElementById("login-password").value;

  submitButton.disabled = true;
  submitButton.textContent = "Ingresando...";

  try {
    await loginUser({ email, password });
    showStatus("Sesión iniciada. Redirigiendo a Home...", "success");
    window.location.replace("home.html");
  } catch (error) {
    showStatus(error.message || "No se pudo iniciar sesión.", "error");
    submitButton.disabled = false;
    submitButton.textContent = "Entrar";
  }
});
