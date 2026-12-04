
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
          <span
            id="study-online"
            class="text-sm text-success font-medium"
          >
            Online: 0
          </span>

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
    const onlineElement = document.getElementById("study-online");

    emailElement.textContent = data.user.email;

    // Initialize WebSocket
    const socket = io();

    // Listen for online users count
    socket.on("study:presence", (payload) => {
      onlineElement.textContent = `Online: ${payload.count}`;
    });

    // Create activity toast
    const toast = document.createElement("div");

    toast.className =
      "fixed top-4 left-4 z-[9999] hidden max-w-sm alert alert-info shadow-lg";

    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");

    document.body.appendChild(toast);

    let toastTimer;

    // Listen for study activity
    socket.on("study:activity", (payload) => {
      toast.textContent = payload.text;
      toast.classList.remove("hidden");

      clearTimeout(toastTimer);

      toastTimer = setTimeout(() => {
        toast.classList.add("hidden");
      }, 5000);
    });

    // Logout
    logoutButton.addEventListener("click", async () => {
      try {
        const logoutResponse = await fetch("/api/auth/logout", {
          method: "POST",
          credentials: "same-origin",
        });

        if (logoutResponse.ok) {
          socket.disconnect();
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
