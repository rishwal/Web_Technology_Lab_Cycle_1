// DOM elements
const setupScreen = document.getElementById('setup-screen');
const quizElement = document.getElementById('quiz');
const resultsScreenElement = document.getElementById('results-screen');
const questionElement = document.getElementById('question');
const answersElement = document.getElementById('answers');
const submitButton = document.getElementById('submit');
const resultElement = document.getElementById('result');
const currentQuestionElement = document.getElementById('current-question');
const totalQuestionsElement = document.getElementById('total-questions');
const progressFillElement = document.getElementById('progress-fill');
const scoreElement = document.getElementById('score');
const totalQuestionsFinalElement = document.getElementById('total-questions-final');
const scoreTextElement = document.getElementById('score-text');
const restartButton = document.getElementById('restart');
const startQuizButton = document.getElementById('start-quiz');
const categorySelect = document.getElementById('category');
const difficultySelect = document.getElementById('difficulty');
const amountInput = document.getElementById('amount');
const loadingElement = document.getElementById('loading');
const scoreCircle = document.querySelector('.score-circle');

// Quiz state
let quizQuestions = [];
let currentQuestionIndex = 0;
let score = 0;
let selectedAnswer = null;

// Fetch categories from API
async function fetchCategories() {
    try {
        const response = await fetch('https://opentdb.com/api_category.php');
        const data = await response.json();
        return data.trivia_categories;
    } catch (error) {
        console.error('Error fetching categories:', error);
        return [];
    }
}

// Populate category dropdown
async function populateCategories() {
    const categories = await fetchCategories();
    categories.forEach(category => {
        const option = document.createElement('option');
        option.value = category.id;
        option.textContent = category.name;
        categorySelect.appendChild(option);
    });
}

// Fetch questions from API
async function fetchQuestions() {
    const category = categorySelect.value;
    const difficulty = difficultySelect.value;
    const amount = amountInput.value;

    let apiUrl = `https://opentdb.com/api.php?amount=${amount}`;
    if (category) apiUrl += `&category=${category}`;
    if (difficulty) apiUrl += `&difficulty=${difficulty}`;
    apiUrl += '&type=multiple'; // Only multiple choice questions

    try {
        loadingElement.classList.remove('hidden');
        const response = await fetch(apiUrl);
        const data = await response.json();

        if (data.response_code === 0) {
            return data.results.map(question => {
                // Format the question and answers
                const formattedQuestion = {
                    question: decodeHtmlEntities(question.question),
                    answers: [
                        { text: decodeHtmlEntities(question.correct_answer), correct: true },
                        ...question.incorrect_answers.map(answer => ({
                            text: decodeHtmlEntities(answer),
                            correct: false
                        }))
                    ].sort(() => Math.random() - 0.5) // Shuffle answers
                };
                return formattedQuestion;
            });
        } else {
            throw new Error('Could not load questions from API');
        }
    } catch (error) {
        console.error('Error fetching questions:', error);
        showError('Failed to load questions. Please try again.');
        return [];
    } finally {
        loadingElement.classList.add('hidden');
    }
}

// Helper function to decode HTML entities
function decodeHtmlEntities(text) {
    const textArea = document.createElement('textarea');
    textArea.innerHTML = text;
    return textArea.value;
}

// Show error message
function showError(message) {
    const errorElement = document.createElement('div');
    errorElement.className = 'error-message';
    errorElement.textContent = message;
    setupScreen.appendChild(errorElement);

    setTimeout(() => {
        errorElement.remove();
    }, 3000);
}

// Initialize the quiz with fetched questions
async function startQuiz() {
    quizQuestions = await fetchQuestions();

    if (quizQuestions.length === 0) {
        showError('No questions available. Please try different settings.');
        return;
    }

    currentQuestionIndex = 0;
    score = 0;
    totalQuestionsElement.textContent = quizQuestions.length;
    totalQuestionsFinalElement.textContent = quizQuestions.length;
    updateProgress();
    showQuestion();

    setupScreen.classList.add('hidden');
    quizElement.classList.remove('hidden');
    resultsScreenElement.classList.add('hidden');
}

// Display the current question
function showQuestion() {
    resetState();
    const currentQuestion = quizQuestions[currentQuestionIndex];
    questionElement.textContent = currentQuestion.question;
    currentQuestionElement.textContent = currentQuestionIndex + 1;

    currentQuestion.answers.forEach((answer, index) => {
        const li = document.createElement('li');
        const input = document.createElement('input');
        input.type = 'radio';
        input.name = 'answer';
        input.id = 'answer' + index;
        input.value = index;
        input.addEventListener('change', () => {
            selectedAnswer = currentQuestion.answers[input.value];
        });

        const label = document.createElement('label');
        label.htmlFor = 'answer' + index;
        label.appendChild(input);
        label.appendChild(document.createTextNode(answer.text));

        li.appendChild(label);
        answersElement.appendChild(li);
    });
}

// Reset the quiz state for the next question
function resetState() {
    resultElement.textContent = '';
    resultElement.className = 'result';
    answersElement.innerHTML = '';
    selectedAnswer = null;
    submitButton.textContent = 'Submit Answer';
    submitButton.disabled = false;
}

// Update progress bar
function updateProgress() {
    const progress = ((currentQuestionIndex) / quizQuestions.length) * 100;
    progressFillElement.style.width = `${progress}%`;
}

// Check the selected answer
function checkAnswer() {
    if (!selectedAnswer) {
        resultElement.textContent = 'Please select an answer!';
        resultElement.className = 'result incorrect';
        return false;
    }

    // Highlight correct/incorrect answers
    const labels = document.querySelectorAll('label');
    labels.forEach(label => {
        const input = label.querySelector('input');
        const answerIndex = input.value;
        if (quizQuestions[currentQuestionIndex].answers[answerIndex].correct) {
            label.classList.add('correct');
        } else if (answerIndex == selectedAnswer && !selectedAnswer.correct) {
            label.classList.add('incorrect');
        }
    });

    if (selectedAnswer.correct) {
        resultElement.textContent = 'Correct! 🎉';
        resultElement.className = 'result correct';
        score++;
    } else {
        resultElement.textContent = 'Incorrect! 😢';
        resultElement.className = 'result incorrect';
    }

    // Disable all radio buttons
    const radioButtons = document.querySelectorAll('input[type="radio"]');
    radioButtons.forEach(radio => {
        radio.disabled = true;
    });

    if (currentQuestionIndex < quizQuestions.length - 1) {
        submitButton.textContent = 'Next Question';
    } else {
        submitButton.textContent = 'Show Results';
    }

    return true;
}

// Show the final results
function showResults() {
    quizElement.classList.add('hidden');
    resultsScreenElement.classList.remove('hidden');
    scoreElement.textContent = score;
    scoreTextElement.textContent = score;

    // Update score circle animation
    const percentage = (score / quizQuestions.length) * 100;
    scoreCircle.style.background = `conic-gradient(var(--success) ${percentage}%, var(--light) ${percentage}%)`;

    // Add confetti for good score
    if (percentage >= 70) {
        createConfetti();
    }
}

// Create confetti effect
function createConfetti() {
    for (let i = 0; i < 50; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti';
        confetti.style.left = Math.random() * 100 + '%';
        confetti.style.backgroundColor = getRandomColor();
        confetti.style.animationDelay = Math.random() * 2 + 's';
        document.body.appendChild(confetti);

        // Remove confetti after animation
        setTimeout(() => {
            confetti.remove();
        }, 3000);
    }
}

// Get random color for confetti
function getRandomColor() {
    const colors = ['#4361ee', '#3a0ca3', '#f72585', '#4cc9f0', '#4895ef', '#2b2d42'];
    return colors[Math.floor(Math.random() * colors.length)];
}

// Modify the submit button event listener to this:
submitButton.addEventListener('click', () => {
    // If no answer selected and trying to submit
    if (submitButton.textContent === 'Submit Answer' && !selectedAnswer) {
        resultElement.textContent = 'Please select an answer!';
        resultElement.className = 'result incorrect';
        return;
    }

    // If submitting answer for the first time
    if (submitButton.textContent === 'Submit Answer') {
        const answered = checkAnswer();
        if (answered) {
            updateProgress();
        }
    } 
    // If moving to next question
    else if (submitButton.textContent === 'Next Question') {
        currentQuestionIndex++;
        updateProgress();
        showQuestion();
    } 
    // If showing final results
    else if (submitButton.textContent === 'Show Results') {
        showResults();
    }
});
startQuizButton.addEventListener('click', startQuiz);
restartButton.addEventListener('click', () => {
    resultsScreenElement.classList.add('hidden');
    setupScreen.classList.remove('hidden');
});

// Initialize the app when page loads
populateCategories();