const setupPanel = document.querySelector("#setup-panel");
const studyPanel = document.querySelector("#study-panel");
const wordInput = document.querySelector("#word-input");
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
const historyEmpty = document.querySelector("#history-empty");
const historyMessage = document.querySelector("#history-message");

const hasHistoryPanel = Boolean(
  historyList && historyCount && historyEmpty && historyMessage,
);
const historyStorageKey = "on-tu-tieng-trung.review-history.v1";
let savedReviews = hasHistoryPanel ? loadSavedReviews() : [];
let shuffledWords = [];
let currentIndex = 0;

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
  historyList.replaceChildren();
  historyCount.textContent = `${savedReviews.length} bộ`;
  historyEmpty.hidden = savedReviews.length > 0;
  historyList.hidden = savedReviews.length === 0;

  savedReviews.forEach((review) => {
    const savedDate = new Intl.DateTimeFormat("vi-VN", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(review.savedAt));
    const item = document.createElement("li");
    const button = document.createElement("button");
    const details = document.createElement("span");
    const date = document.createElement("span");
    const count = document.createElement("span");
    const preview = document.createElement("span");

    button.className = "history-item";
    button.type = "button";
    button.setAttribute(
      "aria-label",
      `Ôn lại bộ từ ngày ${savedDate}, ${review.words.length} từ`,
    );
    details.className = "history-item-details";
    date.className = "history-date";
    date.textContent = savedDate;
    count.className = "history-word-count";
    count.textContent = `${review.words.length} từ`;
    preview.className = "history-preview";
    preview.textContent = review.words.slice(0, 3).join(" · ");
    if (review.words.length > 3) preview.textContent += " …";

    details.append(date, count);
    button.append(details, preview);
    button.addEventListener("click", () => startSavedReview(review));
    item.append(button);
    historyList.append(item);
  });
}

function saveReview(words) {
  if (!hasHistoryPanel) return;

  const review = {
    savedAt: new Date().toISOString(),
    words: [...words],
  };
  const updatedReviews = [review, ...savedReviews];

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
}

function startReview(words = getWords(), saveToHistory = true) {
  if (words.length === 0) {
    errorMessage.hidden = false;
    wordInput.focus();
    return;
  }

  if (saveToHistory) saveReview(words);
  shuffledWords = shuffle(words);
  currentIndex = 0;
  completionMessage.hidden = true;
  setupPanel.hidden = true;
  studyPanel.hidden = false;
  renderWord();
  nextButton.focus();
}

function startSavedReview(review) {
  wordInput.value = review.words.join("\n");
  updateWordCount();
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

document.querySelector("#start-button").addEventListener("click", () => startReview());
nextButton.addEventListener("click", showNextWord);
document.querySelector("#back-button").addEventListener("click", returnToList);
wordInput.addEventListener("input", updateWordCount);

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
updateWordCount();
