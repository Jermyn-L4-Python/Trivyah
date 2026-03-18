
const categoryScreen = document.getElementById('category-screen');
const quizScreen = document.getElementById('quiz-screen');
const endScreen = document.getElementById('end-screen');

let selectedCategory = null;

//hides all screen and only shows relevant one
function showScreen(screen) {
  categoryScreen.style.display = 'none';
  quizScreen.style.display = 'none';
  endScreen.style.display = 'none';

  screen.style.display = 'block';
}

//Add clcik event listeners on the category cards
document.querySelectorAll('.card').forEach(card => {
  card.addEventListener('click', () => {
    selectedCategory = card.querySelector('h1').innerText;
    console.log('Category selected:', selectedCategory);
    // show quiz screen once category card is selected
    showScreen(quizScreen);
  });
});

let questions = []; // this stores the fetched questions
let currentQuestionIndex = 0; // this tracks which questioon the user is on
let currentQuestionText = ""; // this stores the current question text
let score = 0; // tracks the score of the user
let resultsSummary=[]; //stores each answer and whether if its correct or not

// Fetch questions from Open Trivia DataBase API URL
async function fetchQuestions(categoryId) {
  const url = `https://opentdb.com/api.php?amount=10&category=${categoryId}&type=multiple&difficulty=easy`;
  const res = await fetch(url);
  const data = await res.json();
  questions = data.results;
}

// adds click event listener to fetch the questions and start the quiz
document.querySelectorAll('.card').forEach(card => {
  card.addEventListener('click', async () => {
    const categoryId = card.dataset.category;
    await fetchQuestions(categoryId);
    currentQuestionIndex = 0;
    score = 0;
    resultsSummary = [];
    showScreen(quizScreen);
    showQuestion();
  });
});

// Function to display questions and answer chocies
function showQuestion() {
  const q = questions[currentQuestionIndex];
  currentQuestionText = q.question; // This saves thequestiosn for the results page

  // Updates the question number and question
  document.getElementById('number').innerText = `Question #${currentQuestionIndex + 1}`;
  document.getElementById('question').innerHTML = q.question;

  const answers = [...q.incorrect_answers, q.correct_answer]
    .sort(() => Math.random() - 0.5);

    //Displays the answer choices on the buttons
  const buttons = document.querySelectorAll('#choices button');
  buttons.forEach((btn, index) => {
    btn.innerHTML = answers[index];
    btn.onclick = () => selectAnswer(answers[index], q.correct_answer);
  });
}

function selectAnswer(selected, correct) {
    resultsSummary.push({
        question: currentQuestionText,
        correctAnswer: correct,
        userAnswer: selected,
        isCorrect: selected === correct
    })
  // increment score if correct
  if (selected === correct) score++;
  
  
  currentQuestionIndex++;

  //show next question or end if finished
  if (currentQuestionIndex < questions.length) {
    showQuestion();
  } else {
    endGame();
  }
}

// Once play-again button is pressed, game resets scores and questions
document.getElementById("play-again").addEventListener("click", ()=> {
    score = 0;
    currentQuestionIndex = 0;
    resultsSummary = [];
    questions = [];

    showScreen(categoryScreen);
});

// end game and show results
function endGame() {
  document.getElementById('final-score').innerText = score;
  showScreen(endScreen);

  const resultsList = document.getElementById("results-list");
    resultsList.innerHTML = "";

    resultsSummary.forEach((item, index) => {
    const div = document.createElement("div");
    div.classList.add("result-item")

    div.innerHTML = `
        <strong>Q${index + 1}:</strong> ${item.question}<br><br>
        Your answer: <span style="color:${item.isCorrect ? 'green' : '#8B0000'}" "font-weight: bold">
        ${item.userAnswer}
        </span><br>
        ${!item.isCorrect ? `Correct answer: <strong class = "correct-answer">${item.correctAnswer}</strong>` : ""}
        <hr>
    `;

    resultsList.appendChild(div);
    });

}

