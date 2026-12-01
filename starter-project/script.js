let cards = [];
let current = 0;
let STORE_KEY = "flashcards-deck";

function saveDeck(){
    sessionStorage.setItem("deck",JSON.stringify(cards));
}

function loadDeck(){
    let saved = sessionStorage.getItem("deck");
    if(saved){
        cards = JSON.parse(saved);
    }
    renderList();
}

const form = document.getElementById("card-form");
const qInput = document.getElementById("question");
const aInput = document.getElementById("answer");
const list = document.getElementById("card-list");
const emptyMsg = document.getElementById("empty-msg");
const startBtn = document.getElementById("start-btn");
const deckSection = document.getElementById("deck-section");
const studySection = document.getElementById("study-section");
const studyQ = document.getElementById("study-q");
const studyA = document.getElementById("study-a");
const progress = document.getElementById("progress");
const flipScene = document.getElementById("flip-scene");
const flipInner = document.getElementById("flip-inner");
const hint = document.getElementById("hint");
const gradeRow = document.getElementById("grade-row");
const sessionBox = document.getElementById("session");
const resultsBox = document.getElementById("results");
const resultsText = document.getElementById("results-text");

function renderList() {
  list.innerHTML = "";
  cards.forEach(function (card, i) {
    let li = document.createElement("li");
    let text = document.createElement("div");
    let q = document.createElement("div");
    q.className = "q"; q.textContent = card.q;
    text.appendChild(q);
    let del = document.createElement("button");
    del.className = "del"; del.textContent = "Delete";
    del.addEventListener("click", function () {
      cards.splice(i, 1);
      saveDeck();
      renderList();
      resetSession();
    });
    li.appendChild(text); li.appendChild(del);
    list.appendChild(li);
  });
  emptyMsg.hidden = cards.length > 0;
  startBtn.disabled = cards.length === 0;
}

form.addEventListener("submit", function (e) {
  e.preventDefault();
  let q = qInput.value.trim();
  let a = aInput.value.trim();
  if (!q || !a) return;
  cards.push({ q: q, a: a });
  saveDeck();
  renderList();
  form.reset();
  qInput.focus();
});

let queue = [];
let rightCount = 0;
let missCount = 0;
let total = 0;
let flipped = false;

function updateProgress() {
  progress.textContent = queue.length + (queue.length === 1 ? " card left" : " cards left")
   + " \u00b7 " + rightCount + " correct";
}

function showCard() {
  if (queue.length === 0) { showResults(); return; }
  let card = cards[queue[0]];
  studyQ.textContent = card.q;
  studyA.textContent = card.a;
  flipped = false;
  flipInner.classList.remove("flipped");
  gradeRow.hidden = true;
  hint.textContent = "Click the card to reveal the answer";
  updateProgress();
}

function showResults() {
  sessionBox.hidden = true;
  resultsBox.hidden = false;
  resultsText.textContent = "Session complete! You got all " + total + (total === 1 ? " card" : " cards") +
    (missCount === 0 ? " right on the first try." : " right, with " + missCount + " missed " + (missCount === 1 ? "attempt" : "attempts") + " along the way.");
}

function startSession() {
  queue = cards.map(function (c, i) { return i; });
  for (let i = queue.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    let t = queue[i]; queue[i] = queue[j]; queue[j] = t;
  }
  total = queue.length;
  rightCount = 0;
  missCount = 0;
  resultsBox.hidden = true;
  sessionBox.hidden = false;
  showCard();
}

function flip() {
  if (queue.length === 0) return;
  flipped = !flipped;
  flipInner.classList.toggle("flipped", flipped);
  if (flipped) {
    gradeRow.hidden = false;
    hint.textContent = "Did you get it right?";
  }
}

function grade(correct) {
  let idx = queue.shift();
  if (correct) { rightCount++; } else { queue.push(idx); missCount++; }
  gradeRow.hidden = true;
  flipped = false;
  flipInner.classList.remove("flipped");
  updateProgress();
  setTimeout(showCard, 350);
}

startBtn.addEventListener("click", startSession);
flipScene.addEventListener("click", flip);
flipScene.addEventListener("keydown", function (e) {
  if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(); }
});
document.getElementById("right-btn").addEventListener("click", function () { grade(true); });
document.getElementById("wrong-btn").addEventListener("click", function () { grade(false); });
document.getElementById("again-btn").addEventListener("click", startSession);

function resetSession() {
  queue = [];
  flipped = false;
  flipInner.classList.remove("flipped");
  gradeRow.hidden = true;
  resultsBox.hidden = true;
  sessionBox.hidden = false;
  studyQ.textContent = "Add cards, then press Start Studying";
  studyA.textContent = "";
  progress.textContent = "No session running";
  hint.textContent = "";
}
document.getElementById("back-btn").addEventListener("click", resetSession);
document.getElementById("end-btn").addEventListener("click", resetSession);

const toggleBtn = document.getElementById("toggle-form");
const formCard = document.getElementById("form-card");
toggleBtn.addEventListener("click", function () {
  formCard.hidden = !formCard.hidden;
  toggleBtn.textContent = formCard.hidden ? "Add card" : "Hide form";
  if (!formCard.hidden) qInput.focus();
});

renderList();
resetSession();
loadDeck();