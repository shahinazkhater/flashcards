const navbar = document.getElementById("app-navbar");

async function loadNavbar() {
  if (!navbar) return;

  try {
    const response = await fetch("/api/auth/me", {
      credentials: "same-origin",
    });

    if (!response.ok) {
      window.location.href = "/login.html";
      return;
    }

    const data = await response.json();

    navbar.innerHTML = `
      <div class="navbar bg-base-100 shadow-sm px-4">
        <div class="flex-1">
          <a href="/index.html" class="text-xl font-bold">
            Flashcards
          </a>
        </div>

        <div class="flex items-center gap-4">
          <span id="navbar-email" class="text-sm"></span>

          <button
            id="logout-btn"
            class="btn btn-error btn-sm"
          >
            Logout
          </button>
        </div>
      </div>
    `;

    const emailElement = document.getElementById("navbar-email");
    const logoutButton = document.getElementById("logout-btn");

    emailElement.textContent = data.user.email;

    logoutButton.addEventListener("click", async () => {
      try {
        const logoutResponse = await fetch("/api/auth/logout", {
          method: "POST",
          credentials: "same-origin",
        });

        if (logoutResponse.ok) {
          window.location.href = "/login.html";
        }
      } catch (error) {
        console.error("Logout failed:", error);
      }
    });
  } catch (error) {
    console.error("Navbar error:", error);
  }
}

loadNavbar();