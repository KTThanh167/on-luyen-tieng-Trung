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

function startReview() {
  const words = getWords();
  if (words.length === 0) {
    errorMessage.hidden = false;
    wordInput.focus();
    return;
  }

  shuffledWords = shuffle(words);
  currentIndex = 0;
  completionMessage.hidden = true;
  setupPanel.hidden = true;
  studyPanel.hidden = false;
  renderWord();
  nextButton.focus();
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

document.querySelector("#start-button").addEventListener("click", startReview);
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

updateWordCount();
