if (localStorage.getItem("authToken")) {
  window.location.href = "home.html";
}

const form = document.getElementById("login-form");
const statusBox = document.getElementById("login-status");

form.addEventListener("submit", async function (event) {
  event.preventDefault();

  const email = document.getElementById("login-email").value;
  const password = document.getElementById("login-password").value;

  try {
    await loginUser(email, password);
    window.location.href = "home.html";
  } catch (error) {
    statusBox.textContent = error.message;
    statusBox.className = "status-message is-visible is-error";
  }
});
