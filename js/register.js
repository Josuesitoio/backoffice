if (localStorage.getItem("authToken")) {
  window.location.href = "home.html";
}

const form = document.getElementById("register-form");
const statusBox = document.getElementById("register-status");

form.addEventListener("submit", async function (event) {
  event.preventDefault();

  const user = {
    name: document.getElementById("register-name").value,
    email: document.getElementById("register-email").value,
    itsonId: document.getElementById("register-itson-id").value,
    password: document.getElementById("register-password").value
  };

  try {
    await registerUser(user);
    alert("Usuario registrado correctamente");
    window.location.href = "login.html";
  } catch (error) {
    statusBox.textContent = error.message;
    statusBox.className = "status-message is-visible is-error";
  }
});
