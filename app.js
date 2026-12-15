// State (data currently active in the browser)
let allButtons = [];
let sentenceItems = [];
let activeCategory = "All";
let searchQuery = "";
let editMode = false;

// Grab HTML elements
const aacGrid = document.getElementById("aac-grid");
const sentenceDisplay = document.getElementById("sentence-display");
const speakSentenceBtn = document.getElementById("speak-sentence-btn");
const backspaceBtn = document.getElementById("backspace-btn");
const clearBtn = document.getElementById("clear-btn");
const rateSlider = document.getElementById("rate-slider");
const rateValue = document.getElementById("rate-value");
const editModeBtn = document.getElementById("edit-mode-btn");
const searchInput = document.getElementById("search-input");
const categoryTabs = document.getElementById("category-tabs");

const addModal = document.getElementById("add-modal");
const openModalBtn = document.getElementById("open-modal-btn");
const closeModalBtn = document.getElementById("close-modal-btn");
const addButtonForm = document.getElementById("add-button-form");
const statusToast = document.getElementById("status-toast");

// Speak any text using the browser's built-in Web Speech API
function speakText(text) {
  if (!("speechSynthesis" in window)) {
    showToast("Speech is not supported in this browser.");
    return;
  }

  let cleanText = text.trim();
  // Prevent phones from saying "capital I" or spelling out ALL-CAPS words
  if (cleanText.length === 1 || (cleanText === cleanText.toUpperCase() && /[A-Z]/.test(cleanText))) {
    cleanText = cleanText.toLowerCase();
  }

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(cleanText);
  utterance.lang = "en-US";
  utterance.rate = parseFloat(rateSlider.value);
  window.speechSynthesis.speak(utterance);
}

// Show a brief popup message in the bottom-right corner
function showToast(message) {
  statusToast.textContent = message;
  statusToast.classList.remove("hidden");
  setTimeout(() => statusToast.classList.add("hidden"), 2500);
}

// Load all buttons from MySQL via api.php
async function loadButtons() {
  try {
    const response = await fetch("api.php");
    if (!response.ok) throw new Error("Failed to load buttons");
    allButtons = await response.json();
    renderButtons();
  } catch (err) {
    aacGrid.textContent = "Could not load buttons from the database.";
    console.error(err);
  }
}

// Draw the AAC tiles on the screen (filtered by category + search bar)
function renderButtons() {
  aacGrid.innerHTML = "";

  const filtered = allButtons.filter((btn) => {
    const matchesCategory = activeCategory === "All" || btn.category === activeCategory;
    const matchesSearch =
      searchQuery === "" ||
      btn.label.toLowerCase().includes(searchQuery) ||
      btn.spoken_text.toLowerCase().includes(searchQuery);
    return matchesCategory && matchesSearch;
  });

  if (filtered.length === 0) {
    const empty = document.createElement("p");
    empty.textContent = searchQuery
      ? `No words found matching "${searchQuery}".`
      : "No buttons in this category yet. Click '+ Add Word' to create one!";
    empty.style.color = "#64748b";
    aacGrid.appendChild(empty);
    return;
  }

  filtered.forEach((btn) => {
    const tile = document.createElement("button");
    tile.type = "button";
    tile.className = "aac-tile";
    tile.style.borderColor = btn.color;

    const emojiEl = document.createElement("span");
    emojiEl.className = "aac-emoji";
    emojiEl.textContent = btn.emoji;

    const labelEl = document.createElement("span");
    labelEl.className = "aac-label";
    labelEl.textContent = btn.label;

    const catEl = document.createElement("span");
    catEl.className = "aac-category-tag";
    catEl.textContent = btn.category;

    tile.append(emojiEl, labelEl, catEl);

    tile.addEventListener("click", () => {
      if (editMode) return;
      speakText(btn.spoken_text);
      sentenceItems.push(btn);
      renderSentence();
    });

    if (editMode) {
      const delBtn = document.createElement("span");
      delBtn.className = "delete-badge";
      delBtn.textContent = "✕";
      delBtn.title = "Delete button";
      delBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        deleteButton(btn.id, btn.label);
      });
      tile.appendChild(delBtn);
    }

    aacGrid.appendChild(tile);
  });
}

// Draw the words currently in the sentence bar
function renderSentence() {
  sentenceDisplay.innerHTML = "";

  if (sentenceItems.length === 0) {
    const placeholder = document.createElement("span");
    placeholder.className = "placeholder";
    placeholder.textContent = "Tap buttons below to build a sentence...";
    sentenceDisplay.appendChild(placeholder);
    return;
  }

  sentenceItems.forEach((item) => {
    const chip = document.createElement("span");
    chip.className = "sentence-chip";
    chip.textContent = `${item.emoji} ${item.label}`;
    sentenceDisplay.appendChild(chip);
  });
}

// Delete a button from MySQL via api.php
async function deleteButton(id, label) {
  const confirmed = confirm(`Delete the "${label}" button from the database?`);
  if (!confirmed) return;

  try {
    const response = await fetch("api.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "delete", id }),
    });
    if (!response.ok) throw new Error("Delete failed");

    allButtons = allButtons.filter((b) => b.id !== id);
    renderButtons();
    showToast(`Deleted "${label}"`);
  } catch (err) {
    showToast("Error deleting button.");
    console.error(err);
  }
}

// Save a new button to MySQL via api.php
addButtonForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const payload = {
    action: "create",
    label: document.getElementById("input-label").value.trim(),
    spoken_text: document.getElementById("input-spoken").value.trim(),
    category: document.getElementById("input-category").value,
    emoji: document.getElementById("input-emoji").value.trim() || "💬",
    color: document.getElementById("input-color").value,
  };

  try {
    const response = await fetch("api.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) throw new Error("Save failed");

    const savedButton = await response.json();
    allButtons.push(savedButton);
    renderButtons();
    addButtonForm.reset();
    addModal.classList.add("hidden");
    showToast(`Saved "${savedButton.label}" to database!`);
  } catch (err) {
    showToast("Could not save button.");
    console.error(err);
  }
});

// Sentence bar buttons
speakSentenceBtn.addEventListener("click", () => {
  if (sentenceItems.length === 0) return;
  const fullSentence = sentenceItems.map((item) => item.spoken_text).join(" ");
  speakText(fullSentence);
});

backspaceBtn.addEventListener("click", () => {
  sentenceItems.pop();
  renderSentence();
});

clearBtn.addEventListener("click", () => {
  sentenceItems = [];
  renderSentence();
});

// Speech speed slider
rateSlider.addEventListener("input", () => {
  rateValue.textContent = `${parseFloat(rateSlider.value).toFixed(1)}x`;
});

// Live search filter
searchInput.addEventListener("input", (e) => {
  searchQuery = e.target.value.trim().toLowerCase();
  renderButtons();
});

// Edit mode toggle
editModeBtn.addEventListener("click", () => {
  editMode = !editMode;
  editModeBtn.classList.toggle("active-edit", editMode);
  editModeBtn.textContent = editMode ? "Done Editing" : "Edit Board";
  renderButtons();
});

// Category tab switching
categoryTabs.addEventListener("click", (e) => {
  const tab = e.target.closest(".tab");
  if (!tab) return;
  document.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
  tab.classList.add("active");
  activeCategory = tab.dataset.category;
  renderButtons();
});

// Modal open/close
openModalBtn.addEventListener("click", () => addModal.classList.remove("hidden"));
closeModalBtn.addEventListener("click", () => addModal.classList.add("hidden"));
addModal.addEventListener("click", (e) => {
  if (e.target === addModal) addModal.classList.add("hidden");
});

// Start the app
loadButtons();