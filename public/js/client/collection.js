
async function apiRequest(url, options = {}) {
  try {
    const response = await fetch(url, options);

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      console.error("API Error:", {
        url,
        status: response.status,
        response: data,
      });

      const error = new Error(
        data.error || `Request failed: ${response.status}`
      );

      error.status = response.status;
      throw error;
    }

    return data;
  } catch (error) {
    console.error("Request Error:", error);
    throw error;
  }
}

// =====================================
// Collection Elements
// =====================================

const collectionTitle = document.getElementById("collection-title");
const cardsCount = document.getElementById("cards-count");
const cardsGrid = document.getElementById("cards-grid");
const cardsEmpty = document.getElementById("cards-empty");
const collectionError = document.getElementById("collection-error");

const addCardBtn = document.getElementById("add-card-btn");
const takeTestBtn = document.getElementById("take-test-btn");

const cardModal = document.getElementById("card-modal");
const cardModalTitle = document.getElementById("card-modal-title");
const cardModalError = document.getElementById("card-modal-error");

const cardForm = document.getElementById("card-form");
const frontText = document.getElementById("front-text");
const backText = document.getElementById("back-text");

const frontImage = document.getElementById("front-image");
const backImage = document.getElementById("back-image");

const removeFrontRow = document.getElementById("remove-front-row");
const removeBackRow = document.getElementById("remove-back-row");

const removeFrontImage = document.getElementById("remove-front-image");
const removeBackImage = document.getElementById("remove-back-image");

const saveCardBtn = document.getElementById("save-card-btn");

// =====================================
// State
// =====================================

const params = new URLSearchParams(window.location.search);

const collectionId = params.get("id");

let cards = [];
let editingCardId = null;

// =====================================
// Error Handling
// =====================================

function showCollectionError(message) {
  collectionError.textContent = message;
  collectionError.classList.remove("hidden");
}

function hideCollectionError() {
  collectionError.textContent = "";
  collectionError.classList.add("hidden");
}

function showModalError(message) {
  cardModalError.textContent = message;
  cardModalError.classList.remove("hidden");
}

function hideModalError() {
  cardModalError.textContent = "";
  cardModalError.classList.add("hidden");
}

function handleError(error) {
  console.error("Collection Page Error:", error);

  if (error.status === 401) {
    window.location.href = "/login.html";
    return;
  }

  showCollectionError(error.message || "Something went wrong.");
}

// =====================================
// Load Collection
// =====================================

async function loadCollection() {
  const data = await apiRequest(
    `/api/collections/${collectionId}`
  );

  const collection = data.collection;

  collectionTitle.textContent = collection.title;

  takeTestBtn.href = `/test.html?id=${collectionId}`;
}

// =====================================
// Load Flashcards
// =====================================

async function loadCards() {
  const data = await apiRequest(
    `/api/collections/${collectionId}/cards`
  );

  cards = data.cards;

  renderCards();
}

// =====================================
// Render Flashcards
// =====================================

function createImage(url, alt) {
  if (!url) {
    return null;
  }

  const image = document.createElement("img");

  image.src = url;
  image.alt = alt;
  image.className = "max-h-48 max-w-full rounded-lg object-contain mt-3";

  return image;
}

function createCardElement(card) {
  const article = document.createElement("article");

  article.className =
    "card bg-base-100 border border-base-300 shadow-sm";

  const body = document.createElement("div");

  body.className = "card-body";

  // Front
  const frontSection = document.createElement("div");

  frontSection.className = "space-y-2";

  const frontLabel = document.createElement("p");

  frontLabel.className =
    "text-xs font-semibold uppercase text-base-content/60";

  frontLabel.textContent = "Question";

  const frontContent = document.createElement("p");

  frontContent.className = "text-base font-medium whitespace-pre-wrap";

  frontContent.textContent = card.frontText;

  frontSection.append(frontLabel, frontContent);

  const frontImg = createImage(
    card.frontImageUrl,
    "Question image"
  );

  if (frontImg) {
    frontSection.appendChild(frontImg);
  }

  // Back
  const backSection = document.createElement("div");

  backSection.className =
    "space-y-2 border-t border-base-300 pt-4 mt-2";

  const backLabel = document.createElement("p");

  backLabel.className =
    "text-xs font-semibold uppercase text-base-content/60";

  backLabel.textContent = "Answer";

  const backContent = document.createElement("p");

  backContent.className = "whitespace-pre-wrap";

  backContent.textContent = card.backText;

  backSection.append(backLabel, backContent);

  const backImg = createImage(
    card.backImageUrl,
    "Answer image"
  );

  if (backImg) {
    backSection.appendChild(backImg);
  }

  // Buttons
  const actions = document.createElement("div");

  actions.className = "card-actions justify-end mt-4";

  const editBtn = document.createElement("button");

  editBtn.type = "button";
  editBtn.className = "btn btn-sm btn-outline";
  editBtn.textContent = "Edit";

  editBtn.addEventListener("click", () => {
    openEditModal(card);
  });

  const deleteBtn = document.createElement("button");

  deleteBtn.type = "button";
  deleteBtn.className = "btn btn-sm btn-error btn-outline";
  deleteBtn.textContent = "Delete";

  deleteBtn.addEventListener("click", () => {
    deleteCard(card.id);
  });

  actions.append(editBtn, deleteBtn);

  body.append(frontSection, backSection, actions);

  article.appendChild(body);

  return article;
}

function renderCards() {
  cardsGrid.replaceChildren();

  cardsCount.textContent = `${cards.length} cards`;

  if (cards.length === 0) {
    cardsEmpty.classList.remove("hidden");
    return;
  }

  cardsEmpty.classList.add("hidden");

  for (const card of cards) {
    cardsGrid.appendChild(createCardElement(card));
  }
}

// =====================================
// Open Add Modal
// =====================================

function openAddModal() {
  editingCardId = null;

  cardForm.reset();

  hideModalError();

  cardModalTitle.textContent = "New Flashcard";

  saveCardBtn.textContent = "Save";

  removeFrontRow.classList.add("hidden");
  removeBackRow.classList.add("hidden");

  cardModal.showModal();
}

// =====================================
// Open Edit Modal
// =====================================

function openEditModal(card) {
  editingCardId = card.id;

  cardForm.reset();

  hideModalError();

  cardModalTitle.textContent = "Edit Flashcard";

  saveCardBtn.textContent = "Update";

  frontText.value = card.frontText;
  backText.value = card.backText;

  removeFrontRow.classList.toggle(
    "hidden",
    !card.frontImageUrl
  );

  removeBackRow.classList.toggle(
    "hidden",
    !card.backImageUrl
  );

  removeFrontImage.checked = false;
  removeBackImage.checked = false;

  cardModal.showModal();
}

// =====================================
// Save Flashcard
// =====================================

async function saveCard(event) {
  event.preventDefault();

  hideModalError();

  const formData = new FormData();

  formData.append("frontText", frontText.value.trim());
  formData.append("backText", backText.value.trim());

  if (frontImage.files[0]) {
    formData.append("frontImage", frontImage.files[0]);
  }

  if (backImage.files[0]) {
    formData.append("backImage", backImage.files[0]);
  }

  let url = `/api/collections/${collectionId}/cards`;

  let method = "POST";

  if (editingCardId !== null) {
    url += `/${editingCardId}`;

    method = "PATCH";

    formData.append(
      "removeFrontImage",
      String(removeFrontImage.checked)
    );

    formData.append(
      "removeBackImage",
      String(removeBackImage.checked)
    );
  }

  saveCardBtn.disabled = true;

  try {
    await apiRequest(url, {
      method,
      body: formData,
    });

    cardModal.close();

    await loadCards();

  } catch (error) {
    console.error("Save Flashcard Error:", error);

    showModalError(
      error.message || "Could not save flashcard."
    );

  } finally {
    saveCardBtn.disabled = false;
  }
}

// =====================================
// Delete Flashcard
// =====================================

async function deleteCard(cardId) {
  const confirmed = window.confirm(
    "Are you sure you want to delete this flashcard?"
  );

  if (!confirmed) {
    return;
  }

  try {
    await apiRequest(
      `/api/collections/${collectionId}/cards/${cardId}`,
      {
        method: "DELETE",
      }
    );

    await loadCards();

  } catch (error) {
    handleError(error);
  }
}

// =====================================
// Event Listeners
// =====================================

addCardBtn.addEventListener("click", openAddModal);

cardForm.addEventListener("submit", saveCard);

// =====================================
// Initialize Page
// =====================================

async function initCollectionPage() {
  if (!collectionId || !Number.isInteger(Number(collectionId))) {
    showCollectionError("Invalid collection ID.");
    collectionTitle.textContent = "Collection not found";
    return;
  }

  try {
    await loadCollection();
    await loadCards();

  } catch (error) {
    handleError(error);
  }
}

initCollectionPage();
