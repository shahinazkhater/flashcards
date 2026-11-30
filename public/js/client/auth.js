
const authForm = document.getElementById("auth-form");
const authError = document.getElementById("auth-error");
const authSubmit = document.getElementById("auth-submit");

const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");

const authMode = authForm.dataset.authMode;

function showError(message) {
  authError.textContent = message;
  authError.classList.remove("hidden");
}

function hideError() {
  authError.textContent = "";
  authError.classList.add("hidden");
}

authForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  hideError();

  const email = emailInput.value.trim().toLowerCase();
  const password = passwordInput.value;

  const endpoint =
    authMode === "register"
      ? "/api/auth/register"
      : "/api/auth/login";

  authSubmit.disabled = true;
  authSubmit.textContent =
    authMode === "register" ? "Creating account..." : "Signing in...";

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "same-origin",
      body: JSON.stringify({
        email,
        password,
      }),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      showError(data.error || "Authentication failed");
      return;
    }

    window.location.href = "/index.html";
  } catch (error) {
    showError("Could not connect to the server. Please try again.");
  } finally {
    authSubmit.disabled = false;
    authSubmit.textContent =
      authMode === "register" ? "Create Account" : "Sign in";
  }
});
