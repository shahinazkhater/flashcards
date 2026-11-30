
const summary = document.getElementById("collections-summary");
const collectionsList = document.getElementById("collections-list");
const emptyState = document.getElementById("collections-empty");
const errorBox = document.getElementById("dashboard-error");

const createForm = document.getElementById("create-collection-form");
const titleInput = document.getElementById("collection-title");

const renameModal = document.getElementById("rename-modal");
const renameForm = document.getElementById("rename-form");
const renameInput = document.getElementById("rename-title");

let collections = [];
let collectionToRename = null;

function showError(message) {
  errorBox.textContent = message;
  errorBox.classList.remove("hidden");
}

function hideError() {
  errorBox.textContent = "";
  errorBox.classList.add("hidden");
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (character) => {
    const characters = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;",
    };

    return characters[character];
  });
}

async function apiRequest(url, options = {}) {
  const response = await fetch(url, {
    credentials: "same-origin",
    ...options,
    headers: {
      ...(options.headers || {}),
    },
  });

  if (response.status === 401) {
    window.location.href = "/login.html";
    throw new Error("Authentication required");
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || "Something went wrong");
  }

  return data;
}

async function loadCollections() {
  hideError();
  summary.textContent = "Loading collections...";

  try {
    const data = await apiRequest("/api/collections");

    collections = data.collections || [];

    renderCollections();
  } catch (error) {
    summary.textContent = "Could not load collections";

    if (error.message !== "Authentication required") {
      showError(error.message);
    }
  }
}

function renderCollections() {
  summary.textContent = `${collections.length} collection${
    collections.length === 1 ? "" : "s"
  }`;

  emptyState.classList.toggle("hidden", collections.length !== 0);

  collectionsList.innerHTML = collections
    .map((collection) => {
      const title = escapeHTML(collection.title);
      const id = Number(collection.id);
      const cardCount = Number(collection.cardCount || 0);

      return `
        <article class="card bg-base-100 border border-base-300 shadow-sm">
          <div class="card-body">
            <h2 class="card-title">${title}</h2>

            <p class="text-sm text-base-content/60">
              ${cardCount} flashcard${cardCount === 1 ? "" : "s"}
            </p>

            <div class="card-actions justify-between mt-4">
              <a
                class="btn btn-primary btn-sm"
                href="/collection.html?id=${id}"
              >
                Open
              </a>

              <div class="flex gap-2">
                <button
                  class="btn btn-outline btn-sm"
                  data-rename="${id}"
                >
                  Rename
                </button>

                <button
                  class="btn btn-error btn-outline btn-sm"
                  data-delete="${id}"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

createForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  hideError();

  const title = titleInput.value.trim();

  if (!title) {
    showError("Collection title is required");
    return;
  }

  try {
    await apiRequest("/api/collections", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ title }),
    });

    titleInput.value = "";

    await loadCollections();
  } catch (error) {
    if (error.message !== "Authentication required") {
      showError(error.message);
    }
  }
});

collectionsList.addEventListener("click", async (event) => {
  const button = event.target.closest("button");

  if (!button) return;

  hideError();

  const renameId = button.dataset.rename;
  const deleteId = button.dataset.delete;

  if (renameId) {
    const collection = collections.find(
      (item) => String(item.id) === renameId
    );

    if (!collection) return;

    collectionToRename = collection.id;
    renameInput.value = collection.title;

    renameModal.showModal();
  }

  if (deleteId) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this collection?"
    );

    if (!confirmed) return;

    try {
      await apiRequest(`/api/collections/${deleteId}`, {
        method: "DELETE",
      });

      await loadCollections();
    } catch (error) {
      if (error.message !== "Authentication required") {
        showError(error.message);
      }
    }
  }
});

renameForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  hideError();

  const title = renameInput.value.trim();

  if (!title || collectionToRename === null) return;

  try {
    await apiRequest(`/api/collections/${collectionToRename}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ title }),
    });

    renameModal.close();
    collectionToRename = null;

    await loadCollections();
  } catch (error) {
    if (error.message !== "Authentication required") {
      showError(error.message);
    }
  }
});

loadCollections();
