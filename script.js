const allImages = [
    "images/p1.webp",
    "images/p2.webp",
    "images/p3.webp",
    "images/p4.webp",
    "images/p5.webp",
    "images/p6.webp",
    "images/p7.webp"
];

let cards = [];
let flippedCards = [];
let matchedPairs = 0;
let level = 1;
let score = 0;
let moves = 0;
let maxMoves = 4;
let canFlip = true;
let soundEnabled = true;
let scores =
    JSON.parse(
        localStorage.getItem("clickomaniaScores")
    ) || [];

const startScreen =
    document.getElementById("start-screen");
const instructionsScreen =
    document.getElementById("instructions-screen");
const gameScreen =
    document.getElementById("game-screen");
const startButton =
    document.getElementById("start-button");
const instructionsButton =
    document.getElementById("instructions-button");
const backButton =
    document.getElementById("back-button");
const gameBoard =
    document.getElementById("game-board");
const levelDisplay =
    document.getElementById("level-display");
const movesDisplay =
    document.getElementById("moves-display");
const scoreDisplay =
    document.getElementById("score-display");
const restartButton =
    document.getElementById("restart-button");
const soundButton =
    document.getElementById("sound-button");
const scoreboardButton =
    document.getElementById("scoreboard-button");
const resultModal =
    document.getElementById("result-modal");
const resultTitle =
    document.getElementById("result-title");
const resultMessage =
    document.getElementById("result-message");
const resultLevel =
    document.getElementById("result-level");
const resultScore =
    document.getElementById("result-score");
const resultTime =
    document.getElementById("result-time");
const nextLevelButton =
    document.getElementById("next-level-button");
const retryButton =
    document.getElementById("retry-button");
const scoreboardModal =
    document.getElementById("scoreboard-modal");
const scoreboard =
    document.getElementById("scoreboard");
const closeScoreboardButton =
    document.getElementById(
        "close-scoreboard-button"
    );
const backgroundMusic =
    document.getElementById(
        "background-music"
    );
const clickSound =
    document.getElementById(
        "click-sound"
    );
const gameOverSound =
    document.getElementById(
        "game-over-sound"
    );
function showScreen(screen) {
    if (!screen) return;
    document
        .querySelectorAll(".screen")
        .forEach(item => {
            item.classList.remove("active");
        });
    screen.classList.add("active");
}
if (startButton) {
    startButton.addEventListener(
        "click",
        () => {
            showScreen(gameScreen);
            /* Start music only after user presses Start Game.*/
            playBackgroundMusic();
            startNewGame();
        }
    );
}
if (instructionsButton) {
    instructionsButton.addEventListener(
        "click",
        () => {
            showScreen(instructionsScreen);
        }
    );
}
if (backButton) {
    backButton.addEventListener(
        "click",
        () => {
            showScreen(startScreen);
        }
    );
}
function startNewGame() {
    level = 1;
    score = 0;
    startLevel();
}
function startLevel() {
    matchedPairs = 0;
    moves = 0;
    flippedCards = [];
    canFlip = true;
    /* UNLIMITED LEVEL SYSTEM : Level 1 = 2 pairs Level 2 = 3 pairs Level 3 = 4 pairs Level 4 = 5 pairs... Every new level adds one more pair.*/
    const pairCount = level + 1;
    /* Maximum moves. We give the player extra moves as the level increases.*/
    maxMoves =
        pairCount * 2;
    updateGameInfo();
    createCards(
        pairCount
    );
}
function createCards(pairCount) {
    gameBoard.innerHTML = "";
    cards = [];
    /*Create image list. We reuse the available images when the level becomes larger than the number of available images.*/
    const selectedImages = [];
    for (
        let i = 0;
        i < pairCount;
        i++
    ) {
        const image =
            allImages[
                i % allImages.length
            ];
        selectedImages.push(image);
    }
    /*  Create pairs*/
    const cardImages = [
        ...selectedImages,
        ...selectedImages
    ];
    /* Shuffle cards*/
    shuffle(cardImages);
    /*Create card elements*/
    cardImages.forEach(
        image => {
            const card =
                createCard(image);
            cards.push(card);
            gameBoard.appendChild(card);
        }
    );
    updateBoardColumns(
        cards.length
    );
}
function createCard(image) {
    const card =
        document.createElement("div");
    card.className =
        "memory-card";
    const inner =
        document.createElement("div");
    inner.className =
        "memory-card-inner";
    /*FRONT FACE*/
    const front =
        document.createElement("div");
    front.className =
        "front-face";
    /*BACK FACE*/
    const back =
        document.createElement("div");
    back.className =
        "back-face";
    /*IMAGE*/
    const imageElement =
        document.createElement("img");
    imageElement.src =
        image;
    imageElement.alt =
        "Memory card";
    /*Make images fit correctly*/
    imageElement.style.width =
        "100%";
    imageElement.style.height =
        "100%";
    imageElement.style.objectFit =
        "cover";
    imageElement.style.borderRadius =
        "5px";
    /*Error handling*/
    imageElement.onerror =
        function () {
            this.style.display =
                "none";
            back.textContent =
                "Image not found";
            back.style.color =
                "#555";
            back.style.fontSize =
                "14px";

        };
    back.appendChild(
        imageElement
    );
    inner.appendChild(
        front
    );
    inner.appendChild(
        back
    );
    card.appendChild(
        inner
    );
    /*CARD CLICK*/
    card.addEventListener(
        "click",
        () => {
            flipCard(
                card,
                image
            );
        }
    );
    return card;
}
function flipCard(
    card,
    image
) {
    /*Do not allow clicking when game is locked.*/
    if (!canFlip) return;
    /*Do not click same card again.*/
    if (
        card.classList.contains(
            "flipped"
        ) ||
        card.classList.contains(
            "matched"
        )
    ) {
        return;
    }
    /*Only two cards can be opened.*/
    if (
        flippedCards.length >= 2
    ) {
        return;
    }
    /*Flip card*/
    card.classList.add(
        "flipped"
    );
    flippedCards.push({
        card: card,
        image: image
    });
    /*Click sound*/
    playSound(
        clickSound
    );
    /*Check when two cards are selected.*/
    if (
        flippedCards.length === 2
    ) {
        canFlip = false;
        moves++;
        updateGameInfo();
        setTimeout(
            checkMatch,
            700
        );
    }
}
function checkMatch() {

    if (
        flippedCards.length !== 2
    ) {
        canFlip = true;
        return;
    }
    const first =
        flippedCards[0];
    const second =
        flippedCards[1];
    /*MATCH*/
    if (
        first.image ===
        second.image
    ) {
        first.card.classList.add(
            "matched"
        );
        second.card.classList.add(
            "matched"
        );
        matchedPairs++;
        /*Score increases according to level.*/
        score +=
            10 * level;
        updateGameInfo();
        flippedCards = [];
        canFlip = true;
        /* Check whether all pairs are matched.*/
        const totalPairs =
            cards.length / 2;
        if (
            matchedPairs ===
            totalPairs
        ) {
            setTimeout(
                levelComplete,
                700
            );
        }
    }
    /*NOT A MATCH*/
    else {
        setTimeout(
            () => {
                first.card.classList.remove(
                    "flipped"
                );
                second.card.classList.remove(
                    "flipped"
                );
                /*  Small score penalty*/
                score =
                    Math.max(
                        0,
                        score - 2
                    );
                flippedCards = [];
                canFlip = true;
                updateGameInfo();
                /*Check game over*/
                if (
                    moves >= maxMoves
                ) {
                    gameOver();
                }
            },
            300
        );
    }
}
function levelComplete() {
    if (!resultModal) return;
    resultModal.classList.add(
        "active"
    );
    resultTitle.textContent =
        "Level Complete!";
    resultMessage.textContent =
        `Excellent! You completed Level ${level}.`;
    if (resultLevel) {
        resultLevel.textContent =
            level;
    }
    if (resultScore) {
        resultScore.textContent =
            score;
    }
    /* No final level. Next Level is ALWAYS available.*/
    if (nextLevelButton) {
        nextLevelButton.style.display =
            "inline-block";
        nextLevelButton.textContent =
            "Next Level";
    }
    /* Timer is removed. Keep resultTime empty if it exists in your HTML.*/
    if (resultTime) {
        resultTime.textContent =
            "";
    }
    /*Save score after every completed level.*/
    saveScore();
}
if (nextLevelButton) {
    nextLevelButton.addEventListener(
        "click",
        () => {
            resultModal.classList.remove(
                "active"
            );
            /*Increase level*/
            level++;
            /*Start next level*/
            startLevel();
        }
    );
}
function gameOver() {
    canFlip = false;
    if (!resultModal) return;
    resultModal.classList.add(
        "active"
    );
    resultTitle.textContent =
        "Game Over";
    resultMessage.textContent =
        "You ran out of moves. Try again and beat your score!";
    if (resultLevel) {
        resultLevel.textContent =
            level;
    }
    if (resultScore) {
        resultScore.textContent =
            score;
    }
    if (resultTime) {
        resultTime.textContent =
            "";
    }
    if (nextLevelButton) {
        nextLevelButton.style.display =
            "none";
    }
    /*Game over sound*/
    playSound(
        gameOverSound
    );
    /*Save score*/
    saveScore();
}
if (retryButton) {
    retryButton.addEventListener(
        "click",
        () => {
            resultModal.classList.remove(
                "active"
            );
            /*Start from Level 1*/
            startNewGame();
            /*Keep music playing*/
            playBackgroundMusic();
        }
    );
}
if (restartButton) {
    restartButton.addEventListener(
        "click",
        () => {
            /*Restart from Level 1*/
            startNewGame();
        }
    );
}
function updateGameInfo() {
    if (levelDisplay) {
        levelDisplay.textContent =
            level;
    }
    if (movesDisplay) {
        movesDisplay.textContent =
            `${moves} / ${maxMoves}`;
    }
    if (scoreDisplay) {
        scoreDisplay.textContent =
            score;
    }
    /*Timer is intentionally not used.*/
}
function shuffle(array) {
    for (
        let i = array.length - 1;
        i > 0;
        i--
    ) {
        const j =
            Math.floor(
                Math.random() *
                (i + 1)
            );
        [
            array[i],
            array[j]
        ] =
        [
            array[j],
            array[i]
        ];
    }
}
function updateBoardColumns(
    totalCards
) {
    /*4 cards 2 × 2*/
    if (
        totalCards === 4
    ) {
        gameBoard.style.gridTemplateColumns =
            "repeat(2, minmax(70px, 110px))";
    }
    /*6 cards 2 × 3*/
    else if (
        totalCards === 6
    ) {
        gameBoard.style.gridTemplateColumns =
            "repeat(3, minmax(65px, 110px))";
    }
    /*8 cards 2 × 4*/
    else if (
        totalCards === 8
    ) {
        gameBoard.style.gridTemplateColumns =
            "repeat(4, minmax(60px, 100px))";
    }
    /*10 cards 2 × 5*/
    else if (
        totalCards === 10
    ) {
        gameBoard.style.gridTemplateColumns =
            "repeat(5, minmax(55px, 100px))";
    }
    /*12 cards 3 × 4*/
    else if (
        totalCards === 12
    ) {
        gameBoard.style.gridTemplateColumns =
            "repeat(4, minmax(55px, 100px))";
    }
    /*14 cards 2 × 7*/
    else if (
        totalCards === 14
    ) {
        gameBoard.style.gridTemplateColumns =
            "repeat(7, minmax(45px, 90px))";
    }
    /*16 cards 4 × 4*/
    else if (
        totalCards === 16
    ) {
        gameBoard.style.gridTemplateColumns =
            "repeat(4, minmax(55px, 90px))";
    }
    /*18 cards 3 × 6*/
    else if (
        totalCards === 18
    ) {
        gameBoard.style.gridTemplateColumns =
            "repeat(6, minmax(45px, 85px))";
    }
    /*20 cards4 × 5*/
    else if (
        totalCards === 20
    ) {
        gameBoard.style.gridTemplateColumns =
            "repeat(5, minmax(45px, 85px))";
    }
    /*22+ cards Automatically select a reasonable number of columns.*/
    else {
        let columns;
        if (
            totalCards <= 24
        ) {
            columns = 6;
        }
        else if (
            totalCards <= 30
        ) {
            columns = 6;
        }
        else if (
            totalCards <= 40
        ) {
            columns = 8;
        }
        else {
            columns = 8;
        }
        gameBoard.style.gridTemplateColumns =
            `repeat(${columns}, minmax(40px, 80px))`;
    }
}
function playSound(audio) {
    if (!soundEnabled) {
        return;
    }
    if (!audio) {
        return;
    }
    audio.currentTime = 0;
    audio.play()
        .catch(
            () => {
                /*Browser may block audio in some cases.*/
            }
        );
}
function playBackgroundMusic() {
    if (!backgroundMusic) {
        return;
    }
    if (!soundEnabled) {
        return;
    }
    backgroundMusic.volume =
        0.4;
    backgroundMusic.currentTime =
        0;
    backgroundMusic.play()
        .catch(
            () => {
                /* Music can be played after Start button because it is a user interaction.*/
            }
        );
}
if (soundButton) {

    soundButton.addEventListener(
        "click",
        () => {
            soundEnabled =
                !soundEnabled;
            if (soundEnabled) {
                soundButton.textContent =
                    "Sound";
                playBackgroundMusic();
            }
            else {
                soundButton.textContent =
                    "Sound";
                if (backgroundMusic) {
                    backgroundMusic.pause();
                }
            }
        }
    );
}
if (scoreboardButton) {
    scoreboardButton.addEventListener(
        "click",
        displayScoreboard
    );
}
if (closeScoreboardButton) {
    closeScoreboardButton.addEventListener(
        "click",
        () => {
            scoreboardModal.classList.remove(
                "active"
            );
        }
    );
}
function saveScore() {
    scores.push({
        score: score,
        level: level,
        date:
            new Date().toLocaleDateString()
    });
    /*Highest score first*/
    scores.sort(
        (a, b) =>
            b.score - a.score
    );
    /*Keep top 10 scores*/
    scores =
        scores.slice(
            0,
            10
        );
    localStorage.setItem(
        "clickomaniaScores",
        JSON.stringify(scores)
    );
}
function displayScoreboard() {
    if (!scoreboard) return;
    scoreboard.innerHTML =
        "";
    if (
        scores.length === 0
    ) {
        scoreboard.innerHTML =
            "<li>No scores yet.</li>";
    }
    else {
        scores.forEach(
            (entry, index) => {
                const li =
                    document.createElement(
                        "li"
                    );
                li.textContent =
                    `${index + 1}. Level ${entry.level} — Score ${entry.score}`;
                scoreboard.appendChild(
                    li
                );
            }
        );
    }
    scoreboardModal.classList.add(
        "active"
    );
}
if (resultModal) {
    resultModal.addEventListener(
        "click",
        event => {
            if (
                event.target ===
                resultModal
            ) {
                resultModal.classList.remove(
                    "active"
                );
            }
        }
    );
}
if (scoreboardModal) {
    scoreboardModal.addEventListener(
        "click",
        event => {
            if (
                event.target ===
                scoreboardModal
            ) {
                scoreboardModal.classList.remove(
                    "active"
                );
            }
        }
    );
}
showScreen(
    startScreen
);

/* Make sure the game start swith Sound ON.*/
soundEnabled = true;
if (soundButton) {
    soundButton.textContent =
        "Sound";
}