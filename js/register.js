import { isAuthenticated, registerUser } from "./api.js";

if (isAuthenticated()) {
  window.location.replace("home.html");
}

const form = document.getElementById("register-form");
const submitButton = document.getElementById("register-submit");
const statusBox = document.getElementById("register-status");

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

  const name = document.getElementById("register-name").value.trim();
  const email = document.getElementById("register-email").value.trim();
  const itsonId = document.getElementById("register-itson-id").value.trim();
  const password = document.getElementById("register-password").value;

  if (name.length < 6) {
    showStatus("El nombre debe tener al menos 6 caracteres.", "error");
    return;
  }

  if (!/^\d{6}$/.test(itsonId)) {
    showStatus("El ID ITSON debe contener exactamente 6 dígitos numéricos.", "error");
    return;
  }

  submitButton.disabled = true;
  submitButton.textContent = "Registrando...";

  try {
    await registerUser({ name, email, itsonId, password });
    showStatus("Usuario registrado con éxito. Redirigiendo a Iniciar sesión...", "success");
    form.reset();
    setTimeout(() => {
      window.location.replace("login.html");
    }, 1100);
  } catch (error) {
    showStatus(error.message || "No se pudo completar el registro.", "error");
    submitButton.disabled = false;
    submitButton.textContent = "Registrarse";
  }
});
