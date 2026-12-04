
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

// Elements
const testTitle = document.getElementById("test-title");
const testProgress = document.getElementById("test-progress");
const testProgressBar = document.getElementById("test-progress-bar");

const liveDone = document.getElementById("live-done");
const liveSkipped = document.getElementById("live-skipped");

const testError = document.getElementById("test-error");
const testStage = document.getElementById("test-stage");
const testSummary = document.getElementById("test-summary");

const cardFrontText = document.getElementById("card-front-text");
const cardBackText = document.getElementById("card-back-text");

const cardFrontImg = document.getElementById("card-front-img");
const cardBackImg = document.getElementById("card-back-img");

const preFlipControls = document.getElementById("pre-flip-controls");
const postFlipControls = document.getElementById("post-flip-controls");

const revealBtn = document.getElementById("reveal-btn");
const skipBtn = document.getElementById("skip-btn");
const flipToggleBtn = document.getElementById("flip-toggle-btn");

const missedBtn = document.getElementById("missed-btn");
const gotItBtn = document.getElementById("got-it-btn");

const statTotal = document.getElementById("stat-total");
const statDone = document.getElementById("stat-done");
const statSkipped = document.getElementById("stat-skipped");
const statAccuracy = document.getElementById("stat-accuracy");

const retakeBtn = document.getElementById("retake-btn");
const backCollectionBtn = document.getElementById(
  "back-collection-btn"
);

const flipCard = document.getElementById("flip-card");

// State
const params = new URLSearchParams(window.location.search);
const collectionId = params.get("id");

// WebSocket
const socket = io();

let cards = [];
let currentIndex = 0;
let done = 0;
let skipped = 0;
let correct = 0;
let isRevealed = false;

// Error
function showError(message) {
  testError.textContent = message;
  testError.classList.remove("hidden");
}

function hideError() {
  testError.textContent = "";
  testError.classList.add("hidden");
}

// Shuffle cards
function shuffleCards(array) {
  const shuffled = [...array];

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [shuffled[i], shuffled[j]] = [
      shuffled[j],
      shuffled[i],
    ];
  }

  return shuffled;
}

// Update progress
function updateProgress() {
  const total = cards.length;
  const completed = done + skipped;

  testProgress.textContent =
    total > 0 ? `${completed} / ${total}` : "0 / 0";

  testProgressBar.value =
    total > 0 ? (completed / total) * 100 : 0;

  liveDone.textContent = `Done: ${done}`;
  liveSkipped.textContent = `Skipped: ${skipped}`;
}

// Show image
function setImage(imageElement, url) {
  if (url) {
    imageElement.src = url;
    imageElement.classList.remove("hidden");
  } else {
    imageElement.removeAttribute("src");
    imageElement.classList.add("hidden");
  }
}

// Display current card
function renderCard() {
  if (currentIndex >= cards.length) {
    finishTest();
    return;
  }

  const card = cards[currentIndex];

  cardFrontText.textContent = card.frontText;
  cardBackText.textContent = card.backText;

  setImage(cardFrontImg, card.frontImageUrl);
  setImage(cardBackImg, card.backImageUrl);

  isRevealed = false;

  flipCard.classList.remove("is-flipped");

  preFlipControls.classList.remove("hidden");
  postFlipControls.classList.add("hidden");

  testStage.classList.remove("hidden");
  testSummary.classList.add("hidden");

  updateProgress();
}

// Reveal answer
function revealAnswer() {
  if (isRevealed) return;

  isRevealed = true;

  flipCard.classList.add("is-flipped");

  preFlipControls.classList.add("hidden");
  postFlipControls.classList.remove("hidden");
}

// Flip card
function toggleFlip() {
  flipCard.classList.toggle("is-flipped");
}

// Skip card
function skipCard() {
  skipped++;

  currentIndex++;

  renderCard();
}

// Mark card as missed
function markMissed() {
  done++;

  currentIndex++;

  renderCard();
}

// Mark card as correct
function markGotIt() {
  done++;
  correct++;

  currentIndex++;

  renderCard();
}

// Finish test
function finishTest() {
  testStage.classList.add("hidden");
  testSummary.classList.remove("hidden");

  const total = cards.length;

  const accuracy =
    done > 0 ? Math.round((correct / done) * 100) : 0;

  // Notify other connected users
  socket.emit("study:finish", {
    accuracy,
    collectionTitle: testTitle.textContent,
  });

  statTotal.textContent = total;
  statDone.textContent = done;
  statSkipped.textContent = skipped;
  statAccuracy.textContent = `${accuracy}%`;

  updateProgress();
}

// Load cards
async function loadTest() {
  if (!collectionId) {
    throw new Error("Collection ID is missing from URL.");
  }

  const collectionData = await apiRequest(
    `/api/collections/${collectionId}`
  );

  testTitle.textContent =
    collectionData.collection.title;

  backCollectionBtn.href =
    `/collection.html?id=${collectionId}`;

  const cardsData = await apiRequest(
    `/api/collections/${collectionId}/cards`
  );

  cards = shuffleCards(cardsData.cards);

  if (cards.length === 0) {
    testTitle.textContent = "No Flashcards";
    showError("Add flashcards to this collection before starting the test.");
    testStage.classList.add("hidden");
    return;
  }

  currentIndex = 0;
  done = 0;
  skipped = 0;
  correct = 0;

  hideError();

  renderCard();
}

// Retake test
function retakeTest() {
  cards = shuffleCards(cards);

  currentIndex = 0;
  done = 0;
  skipped = 0;
  correct = 0;

  renderCard();
}

// Event listeners
revealBtn.addEventListener("click", revealAnswer);
skipBtn.addEventListener("click", skipCard);

flipToggleBtn.addEventListener("click", toggleFlip);

missedBtn.addEventListener("click", markMissed);
gotItBtn.addEventListener("click", markGotIt);

retakeBtn.addEventListener("click", retakeTest);

// Click card to reveal / flip
flipCard.addEventListener("click", () => {
  if (!isRevealed) {
    revealAnswer();
  } else {
    toggleFlip();
  }
});

// Keyboard support
document.addEventListener("keydown", (event) => {
  if (
    event.code === "Space" &&
    !testStage.classList.contains("hidden")
  ) {
    event.preventDefault();

    if (!isRevealed) {
      revealAnswer();
    } else {
      toggleFlip();
    }
  }
});

// Initialize
async function initTest() {
  try {
    await loadTest();
  } catch (error) {
    console.error("Test Page Error:", error);

    if (error.status === 401) {
      window.location.href = "/login.html";
      return;
    }

    showError(error.message || "Could not load test.");
  }
}

initTest();
