let cards = [];

const createform = document.getElementById("cardformbox");
const form = document.getElementById("cardform");
const questionInput = document.getElementById("question");
const answerInput = document.getElementById("answer");
const newCardBtn = document.getElementById("newcardbtn");
const cardList = document.getElementById("cardlist");
const startButton = document.getElementById("startbutn");

newCardBtn.addEventListener("click", function () {
    createform.showModal();
    questionInput.focus();
});

form.addEventListener("submit", function (event) {
    event.preventDefault();
    addCard(questionInput.value.trim(), answerInput.value.trim());
    form.reset();
});

function addCard(question, answer) {
    if (!question || !answer) return;
    cards.push({ id: Date.now(), question: question, answer: answer });
    saveDeck();
    manageCards();
}

function deleteCard(cardId) {
    cards = cards.filter(function (card) {
        return card.id !== cardId;
    });
    saveDeck();
    manageCards();
}

function manageCards() {
    cardList.innerHTML = "";
    cards.forEach(function (card) {
        const listItem = document.createElement("li");
        listItem.textContent = card.question;
        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.addEventListener("click", function () {
            deleteCard(card.id);
        });
        listItem.appendChild(deleteButton);
        cardList.appendChild(listItem);
    });
    if (startButton) startButton.disabled = cards.length === 0;
}

function saveDeck() {
    sessionStorage.setItem("deck", JSON.stringify(cards));
}

function loadDeck() {
    const saved = sessionStorage.getItem("deck");
    cards = saved ? JSON.parse(saved) : [];
    manageCards();
}

loadDeck();
