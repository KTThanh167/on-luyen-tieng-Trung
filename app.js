const setupPanel = document.querySelector("#setup-panel");
const studyPanel = document.querySelector("#study-panel");
const wordInput = document.querySelector("#word-input");
const inputHintText = document.querySelector("#input-hint-text");
const wordCount = document.querySelector("#word-count");
const errorMessage = document.querySelector("#error-message");
const progressCount = document.querySelector("#progress-count");
const progressFill = document.querySelector("#progress-fill");
const wordDisplay = document.querySelector("#word-display");
const nextButton = document.querySelector("#next-button");
const nextButtonLabel = document.querySelector("#next-button-label");
const completionMessage = document.querySelector("#completion-message");
const cardCaption = document.querySelector("#card-caption");
const historyList = document.querySelector("#history-list");
const historyCount = document.querySelector("#history-count");
const createReviewButton = document.querySelector("#history-create-button");
const historyEmpty = document.querySelector("#history-empty");
const historyMessage = document.querySelector("#history-message");
const historyMoreButton = document.querySelector("#history-more-button");
const presetButtons = document.querySelectorAll(".preset-button");

const vocabularyPresets = {
  "thanh-mau": [
    "b", "p", "m", "f", "d", "t", "n", "l", "g", "k", "h", "j",
    "q", "x", "zh", "ch", "sh", "r", "z", "c", "s", "y", "w",
  ],
  "van-mau": [
    "a", "o", "e", "i", "u", "ü",
    "ai", "ei", "ao", "ou", "ia", "ie", "ua", "uo", "üe", "iao", "iou", "uai", "uei",
    "an", "en", "in", "ün", "ian", "uan", "üan", "uen",
    "ang", "eng", "ing", "ong", "iang", "uang", "iong", "ueng", "er",
  ],
};
const editableInputHint = "Mỗi từ một dòng. Bạn có thể ghi thêm nghĩa bên cạnh.";

const hasHistoryPanel = Boolean(
  historyList && historyCount && historyEmpty && historyMessage && historyMoreButton,
);
const historyStorageKey = "on-tu-tieng-trung.review-history.v1";
let savedReviews = hasHistoryPanel ? loadSavedReviews() : [];
let showAllReviews = false;
let shuffledWords = [];
let currentIndex = 0;
let lastSavedWords = null;
let selectedPresetKey = null;

function getWords() {
  return wordInput.value
    .split(/\r?\n/)
    .map((word) => word.trim())
    .filter(Boolean);
}

function updateWordCount() {
  const count = getWords().length;
  wordCount.textContent = `${count} từ`;
  errorMessage.hidden = true;
}

function setInputHint(message) {
  if (inputHintText) inputHintText.textContent = message;
}

function selectVocabularyPreset(event) {
  const button = event.currentTarget;
  const presetKey = button.dataset.preset;
  const words = vocabularyPresets[presetKey];
  if (!words) return;

  selectedPresetKey = presetKey;
  wordInput.value = words.join("\n");
  wordInput.readOnly = true;
  setInputHint("Bộ từ mẫu đã khóa, không thể chỉnh sửa. Bấm + để tạo bộ riêng.");
  updateWordCount();
  wordInput.focus();
}

function initializeVocabularyPresets() {
  for (const button of presetButtons) {
    const words = vocabularyPresets[button.dataset.preset];
    const preview = button.querySelector(".preset-words");
    if (words && preview) preview.textContent = words.join(" · ");
    button.addEventListener("click", selectVocabularyPreset);
  }
}

function shuffle(words) {
  const result = [...words];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [result[index], result[randomIndex]] = [result[randomIndex], result[index]];
  }
  return result;
}

function renderWord() {
  const total = shuffledWords.length;
  wordDisplay.textContent = shuffledWords[currentIndex];
  progressCount.textContent = `${currentIndex + 1} / ${total}`;
  progressFill.style.width = `${((currentIndex + 1) / total) * 100}%`;
  cardCaption.textContent = currentIndex === 0 ? "TỪ ĐẦU TIÊN" : "TỪ TIẾP THEO";
  nextButtonLabel.textContent = currentIndex === total - 1 ? "Hoàn thành" : "Từ tiếp theo";
}

function showHistoryMessage(message) {
  if (!historyMessage) return;
  historyMessage.textContent = message;
  historyMessage.hidden = false;
}

function isSavedReview(review) {
  return (
    review !== null &&
    typeof review === "object" &&
    typeof review.savedAt === "string" &&
    !Number.isNaN(Date.parse(review.savedAt)) &&
    (review.name === undefined || typeof review.name === "string") &&
    Array.isArray(review.words) &&
    review.words.length > 0 &&
    review.words.every((word) => typeof word === "string")
  );
}

function loadSavedReviews() {
  try {
    const storedReviews = window.localStorage.getItem(historyStorageKey);
    if (storedReviews === null) return [];

    const parsedReviews = JSON.parse(storedReviews);
    if (!Array.isArray(parsedReviews) || !parsedReviews.every(isSavedReview)) {
      showHistoryMessage("Lịch sử lưu trữ không đọc được trong trình duyệt này.");
      return [];
    }

    return parsedReviews;
  } catch (error) {
    if (error instanceof SyntaxError) {
      showHistoryMessage("Lịch sử lưu trữ không đọc được trong trình duyệt này.");
      return [];
    }
    if (error instanceof DOMException && error.name === "SecurityError") {
      showHistoryMessage("Trình duyệt đang chặn bộ nhớ lưu lịch sử ôn tập.");
      return [];
    }
    throw error;
  }
}

function renderHistory() {
  if (savedReviews.length <= 3) showAllReviews = false;

  historyList.replaceChildren();
  historyCount.textContent = `${savedReviews.length} bộ`;
  historyEmpty.hidden = savedReviews.length > 0;
  historyList.hidden = savedReviews.length === 0;
  historyMoreButton.hidden = savedReviews.length <= 3;
  historyMoreButton.textContent = showAllReviews
    ? "Thu gọn"
    : `Xem thêm (${savedReviews.length - 3})`;
  historyMoreButton.setAttribute("aria-expanded", String(showAllReviews));

  savedReviews.forEach((review, index) => {
    if (!showAllReviews && index >= 3) return;

    const savedDate = new Intl.DateTimeFormat("vi-VN", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(review.savedAt));
    const title = review.name?.trim() || "Bộ từ";
    const item = document.createElement("li");
    const row = document.createElement("div");
    const actions = document.createElement("div");
    const reviewButton = document.createElement("button");
    const renameToggle = document.createElement("button");
    const deleteToggle = document.createElement("button");
    const details = document.createElement("span");
    const name = document.createElement("span");
    const count = document.createElement("span");
    const date = document.createElement("span");
    const preview = document.createElement("span");
    const renamePanel = document.createElement("div");
    const renameInput = document.createElement("input");
    const renameActions = document.createElement("div");
    const saveNameButton = document.createElement("button");
    const cancelRenameButton = document.createElement("button");
    const renameError = document.createElement("p");
    const inputId = `history-name-${index}`;

    row.className = "history-item-row";
    reviewButton.className = "history-item";
    reviewButton.type = "button";
    reviewButton.setAttribute(
      "aria-label",
      `Ôn lại ${title}, ngày ${savedDate}, ${review.words.length} từ`,
    );
    name.className = "history-title";
    name.textContent = title;
    details.className = "history-item-details";
    count.className = "history-word-count";
    count.textContent = `${review.words.length} từ`;
    date.className = "history-date";
    date.textContent = savedDate;
    preview.className = "history-preview";
    preview.textContent = review.words.slice(0, 3).join(" · ");
    if (review.words.length > 3) preview.textContent += " …";

    details.append(name, count);
    reviewButton.append(details, date, preview);
    reviewButton.addEventListener("click", () => startSavedReview(review));

    renameToggle.className = "history-rename-toggle";
    renameToggle.type = "button";
    renameToggle.textContent = "…";
    renameToggle.setAttribute("aria-label", `Đổi tên ${title}`);
    renameToggle.setAttribute("aria-expanded", "false");
    deleteToggle.className = "history-delete-toggle";
    deleteToggle.type = "button";
    deleteToggle.textContent = "×";
    deleteToggle.setAttribute("aria-label", `Xóa ${title}`);

    renamePanel.className = "history-rename";
    renamePanel.hidden = true;
    renameInput.className = "history-rename-input";
    renameInput.id = inputId;
    renameInput.type = "text";
    renameInput.maxLength = 60;
    renameInput.placeholder = "Tên bộ từ";
    renameInput.value = review.name || "";
    renameInput.setAttribute("aria-label", "Tên bộ từ");

    renameActions.className = "history-rename-actions";
    saveNameButton.className = "history-name-button history-name-save";
    saveNameButton.type = "button";
    saveNameButton.textContent = "Lưu";
    cancelRenameButton.className = "history-name-button history-name-cancel";
    cancelRenameButton.type = "button";
    cancelRenameButton.textContent = "Hủy";
    renameError.className = "history-rename-error";
    renameError.setAttribute("role", "alert");
    renameError.textContent = "Tên bộ không được để trống.";
    renameError.hidden = true;

    const saveName = () => {
      const newName = renameInput.value.trim();
      if (!newName) {
        renameError.hidden = false;
        renameInput.focus();
        return;
      }

      saveReviewName(index, newName);
    };

    renameToggle.addEventListener("click", () => {
      const isOpening = renamePanel.hidden;
      renamePanel.hidden = !isOpening;
      renameToggle.setAttribute("aria-expanded", String(isOpening));
      renameError.hidden = true;
      if (isOpening) {
        renameInput.value = review.name || "";
        renameInput.focus();
      }
    });
    saveNameButton.addEventListener("click", saveName);
    cancelRenameButton.addEventListener("click", () => {
      renamePanel.hidden = true;
      renameToggle.setAttribute("aria-expanded", "false");
      renameError.hidden = true;
    });
    renameInput.addEventListener("keydown", (event) => {
      if (event.key === "Enter") saveName();
      if (event.key === "Escape") cancelRenameButton.click();
    });
    deleteToggle.addEventListener("click", () => deleteReview(index, title));

    renameActions.append(saveNameButton, cancelRenameButton);
    renamePanel.append(renameInput, renameActions, renameError);
    actions.className = "history-item-actions";
    actions.append(renameToggle, deleteToggle);
    row.append(reviewButton, actions);
    item.append(row, renamePanel);
    historyList.append(item);
  });
}

function persistReviews(updatedReviews) {
  try {
    window.localStorage.setItem(historyStorageKey, JSON.stringify(updatedReviews));
  } catch (error) {
    if (
      error instanceof DOMException &&
      ["QuotaExceededError", "SecurityError"].includes(error.name)
    ) {
      showHistoryMessage("Không thể lưu lịch sử. Hãy kiểm tra dung lượng hoặc cài đặt trình duyệt.");
      return;
    }
    throw error;
  }

  savedReviews = updatedReviews;
  historyMessage.hidden = true;
  renderHistory();
  return true;
}

function areWordsUnchanged(words) {
  return (
    lastSavedWords !== null &&
    words.length === lastSavedWords.length &&
    words.every((word, index) => word === lastSavedWords[index])
  );
}

function isUnmodifiedPreset(words) {
  const presetWords = vocabularyPresets[selectedPresetKey];
  return (
    presetWords !== undefined &&
    words.length === presetWords.length &&
    words.every((word, index) => word === presetWords[index])
  );
}

function saveReview(words) {
  if (!hasHistoryPanel || areWordsUnchanged(words)) return;

  showAllReviews = false;
  const review = {
    savedAt: new Date().toISOString(),
    name: "",
    words: [...words],
  };
  if (persistReviews([review, ...savedReviews])) {
    lastSavedWords = [...words];
  }
}

function saveReviewName(index, name) {
  const updatedReviews = savedReviews.map((review, reviewIndex) =>
    reviewIndex === index ? { ...review, name } : review,
  );
  persistReviews(updatedReviews);
}

function deleteReview(index, title) {
  if (!window.confirm(`Xóa “${title}” khỏi lịch sử ôn tập? Bạn không thể hoàn tác.`)) {
    return;
  }

  persistReviews(savedReviews.filter((_, reviewIndex) => reviewIndex !== index));
}

function toggleReviewHistory() {
  showAllReviews = !showAllReviews;
  renderHistory();
}

function startReview(words = getWords(), saveToHistory = true) {
  if (words.length === 0) {
    errorMessage.hidden = false;
    wordInput.focus();
    return;
  }

  if (saveToHistory && !isUnmodifiedPreset(words)) saveReview(words);
  shuffledWords = shuffle(words);
  currentIndex = 0;
  completionMessage.hidden = true;
  setupPanel.hidden = true;
  studyPanel.hidden = false;
  renderWord();
  nextButton.focus();
}

function startSavedReview(review) {
  selectedPresetKey = null;
  wordInput.value = review.words.join("\n");
  wordInput.readOnly = false;
  setInputHint(editableInputHint);
  updateWordCount();
  lastSavedWords = [...review.words];
  startReview(review.words, false);
}

function showNextWord() {
  if (currentIndex === shuffledWords.length - 1) {
    completionMessage.hidden = false;
    nextButton.hidden = true;
    return;
  }

  currentIndex += 1;
  renderWord();
}

function returnToList() {
  studyPanel.hidden = true;
  setupPanel.hidden = false;
  nextButton.hidden = false;
  completionMessage.hidden = true;
  wordInput.focus();
}

function createNewReview() {
  returnToList();
  wordInput.value = "";
  wordInput.readOnly = false;
  lastSavedWords = null;
  selectedPresetKey = null;
  setInputHint(editableInputHint);
  updateWordCount();
  wordInput.focus();
}

document.querySelector("#start-button").addEventListener("click", () => startReview());
nextButton.addEventListener("click", showNextWord);
document.querySelector("#back-button").addEventListener("click", returnToList);
createReviewButton?.addEventListener("click", createNewReview);
wordInput.addEventListener("input", updateWordCount);
historyMoreButton?.addEventListener("click", toggleReviewHistory);

document.addEventListener("keydown", (event) => {
  if (event.code !== "Space" || studyPanel.hidden) return;

  const target = event.target;
  if (
    target instanceof HTMLElement &&
    (target.isContentEditable || ["INPUT", "TEXTAREA", "BUTTON", "SELECT"].includes(target.tagName))
  ) {
    return;
  }

  event.preventDefault();
  if (!nextButton.hidden) showNextWord();
});

if (hasHistoryPanel) renderHistory();
initializeVocabularyPresets();
updateWordCount();
