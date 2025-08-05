document.addEventListener('DOMContentLoaded', () => {
    const gameBoard = document.getElementById('game-board');
    const movesDisplay = document.getElementById('moves');
    const matchesDisplay = document.getElementById('matches');
    const timerDisplay = document.getElementById('time');
    const resetBtn = document.getElementById('reset-btn');
    const modal = document.getElementById('modal');
    const finalMoves = document.getElementById('final-moves');
    const finalTime = document.getElementById('final-time');
    const playAgainBtn = document.getElementById('play-again-btn');

    let cards = [];
    let hasFlippedCard = false;
    let lockBoard = false;
    let firstCard, secondCard;
    let moves = 0;
    let matches = 0;
    let timer;
    let seconds = 0;
    let isGameStarted = false;

    // Emoji icons for the cards
    const emojis = ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼'];
    const cardIcons = [...emojis, ...emojis]; // Duplicate for matching pairs

    // Initialize the game
    function initGame() {
        // Reset game state
        moves = 0;
        matches = 0;
        seconds = 0;
        isGameStarted = false;
        movesDisplay.textContent = moves;
        matchesDisplay.textContent = `${matches}/8`;
        timerDisplay.textContent = '00:00';
        clearInterval(timer);

        // Shuffle and create cards
        shuffleCards();
        createBoard();
    }

    // Shuffle the cards using Fisher-Yates algorithm
    function shuffleCards() {
        for (let i = cardIcons.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [cardIcons[i], cardIcons[j]] = [cardIcons[j], cardIcons[i]];
        }
    }

    // Create the game board
    function createBoard() {
        gameBoard.innerHTML = '';
        cards = [];

        for (let i = 0; i < cardIcons.length; i++) {
            const card = document.createElement('div');
            card.classList.add('card');
            card.dataset.icon = cardIcons[i];
            card.addEventListener('click', flipCard);
            gameBoard.appendChild(card);
            cards.push(card);
        }
    }

    // Flip a card
    function flipCard() {
        if (lockBoard) return;
        if (this === firstCard) return;
        if (this.classList.contains('matched')) return;

        // Start timer on first move
        if (!isGameStarted) {
            startTimer();
            isGameStarted = true;
        }

        this.classList.add('flipped');
        this.textContent = this.dataset.icon;

        if (!hasFlippedCard) {
            // First card flipped
            hasFlippedCard = true;
            firstCard = this;
            return;
        }

        // Second card flipped
        secondCard = this;
        moves++;
        movesDisplay.textContent = moves;

        checkForMatch();
    }

    // Check if the two flipped cards match
    function checkForMatch() {
        const isMatch = firstCard.dataset.icon === secondCard.dataset.icon;

        if (isMatch) {
            disableMatchedCards();
            matches++;
            matchesDisplay.textContent = `${matches}/8`;

            // Check if all matches are found
            if (matches === 8) {
                endGame();
            }
        } else {
            unflipCards();
        }
    }

    // Disable matched cards
    function disableMatchedCards() {
        firstCard.classList.add('matched');
        secondCard.classList.add('matched');
        firstCard.removeEventListener('click', flipCard);
        secondCard.removeEventListener('click', flipCard);

        resetBoard();
    }

    // Unflip non-matching cards
    function unflipCards() {
        lockBoard = true;

        setTimeout(() => {
            firstCard.classList.remove('flipped');
            secondCard.classList.remove('flipped');
            firstCard.textContent = '';
            secondCard.textContent = '';

            resetBoard();
        }, 1000);
    }

    // Reset the board state after each turn
    function resetBoard() {
        [hasFlippedCard, lockBoard] = [false, false];
        [firstCard, secondCard] = [null, null];
    }

    // Start the game timer
    function startTimer() {
        timer = setInterval(() => {
            seconds++;
            const minutes = Math.floor(seconds / 60);
            const remainingSeconds = seconds % 60;
            timerDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
        }, 1000);
    }

    // End the game when all matches are found
    function endGame() {
        clearInterval(timer);

        // Show modal with results
        finalMoves.textContent = moves;
        finalTime.textContent = timerDisplay.textContent;
        modal.style.display = 'flex';
    }

    // Event listeners
    resetBtn.addEventListener('click', initGame);
    playAgainBtn.addEventListener('click', () => {
        modal.style.display = 'none';
        initGame();
    });

    // Initialize the game on page load
    initGame();
});