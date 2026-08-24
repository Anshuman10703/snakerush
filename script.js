const board = document.querySelector(".board");

const startButton = document.querySelector(".btn-start");
const restartButton = document.querySelector(".btn-restart");

const modal = document.querySelector(".modal");
const startGameModal = document.querySelector(".start-game");
const gameOverModal = document.querySelector(".game-over");

const highScoreElement = document.querySelector(".high-score");
const scoreElement = document.querySelector(".score");
const timeElement = document.querySelector(".time");

const blockHeight = 50;
const blockWidth = 50;

let highScore = 0;
let score = 0;
let gameTime = 0;

const cols = Math.floor(board.clientWidth / blockWidth);
const rows = Math.floor(board.clientHeight / blockHeight);

let intervalId = null;
let timerIntervalId = null;

let food = null;

const blocks = [];

let snake = [
  { x: 1, y: 3 },
  { x: 1, y: 4 },
  { x: 1, y: 5 }
];

let direction = "down";
let previousDirection = "down";


// --------------------------------------------------
// CREATE BOARD
// --------------------------------------------------

for (let row = 0; row < rows; row++) {
  for (let col = 0; col < cols; col++) {
    const block = document.createElement("div");
    block.classList.add("block");
    board.appendChild(block);
    blocks[`${row}-${col}`] = block;
  }
}

// --------------------------------------------------
// FOOD GENERATOR
// --------------------------------------------------

function generateFood() {
  const freePositions = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const isSnakePosition = snake.some(segment =>
        segment.x === row &&
        segment.y === col
      );

      if (!isSnakePosition) {
        freePositions.push({
          x: row,
          y: col
        });
      }
    }
  }

  if (freePositions.length === 0) {
    return null;
  }
  const randomIndex = Math.floor(
    Math.random() * freePositions.length
  );

  return freePositions[randomIndex];
}


// --------------------------------------------------
// INITIAL FOOD
// --------------------------------------------------

food = generateFood();


// --------------------------------------------------
// SCORE
// --------------------------------------------------

function updateScore() {
  scoreElement.textContent = score;
  highScoreElement.textContent = highScore;
}


// --------------------------------------------------
// TIMER
// --------------------------------------------------

function startTimer() {
  clearInterval(timerIntervalId);
  timerIntervalId = setInterval(() => {
    gameTime++;
    const minutes = Math.floor(gameTime / 60);
    const seconds = gameTime % 60;
    timeElement.textContent =
      `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }, 1000);
}


// --------------------------------------------------
// RESET TIMER
// --------------------------------------------------

function resetTimer() {
  clearInterval(timerIntervalId);
  gameTime = 0;
  timeElement.textContent = "00:00";
}


// --------------------------------------------------
// GAME OVER
// --------------------------------------------------

function gameOver() {
  clearInterval(intervalId);
  clearInterval(timerIntervalId);
  intervalId = null;
  timerIntervalId = null;
  modal.style.display = "flex";
  startGameModal.style.display = "none";
  gameOverModal.style.display = "flex";
}


// --------------------------------------------------
// GET NEXT HEAD POSITION
// --------------------------------------------------

function getNextHeadPosition() {
  const currentHead = snake[0];
  const head = {
    x: currentHead.x,
    y: currentHead.y
  };

  if (direction === "left") {
    head.y--;
  }
  else if (direction === "right") {
    head.y++;
  }
  
  else if (direction === "up") {
    head.x--;
  }
  else if (direction === "down") {
    head.x++;
  }
  return head;
}


// --------------------------------------------------
// WALL COLLISION
// --------------------------------------------------

function hasHitWall(head) {
  return (
    head.x < 0 ||
    head.x >= rows ||
    head.y < 0 ||
    head.y >= cols
  );
}


// --------------------------------------------------
// SELF COLLISION
// --------------------------------------------------

function hasHitSelf(head) {
  return snake.some(segment =>
    segment.x === head.x &&
    segment.y === head.y
  );
}


// --------------------------------------------------
// RENDER GAME
// --------------------------------------------------

function render() {

  // ----------------------------------------------
  // REMOVE OLD SNAKE VISUALS
  // ----------------------------------------------

  snake.forEach(segment => {
    blocks[`${segment.x}-${segment.y}`]
      .classList.remove("fill");
    blocks[`${segment.x}-${segment.y}`]
      .classList.remove("snake-head");
  });


  // ----------------------------------------------
  // GET NEW HEAD
  // ----------------------------------------------

  const head = getNextHeadPosition();


  // ----------------------------------------------
  // WALL COLLISION
  // ----------------------------------------------

  if (hasHitWall(head)) {
    gameOver();
    return;
  }


  // ----------------------------------------------
  // SELF COLLISION
  // ----------------------------------------------

  if (hasHitSelf(head)) {
    gameOver();
    return;
  }


  // ----------------------------------------------
  // FOOD COLLISION
  // ----------------------------------------------

  const hasEatenFood =
    head.x === food.x &&
    head.y === food.y;

  if (hasEatenFood) {
    // Remove old food
    blocks[`${food.x}-${food.y}`]
      .classList.remove("food");
    // Add new head
    snake.unshift(head);

    // Increase score
    score++;
    if (score > highScore) {
      highScore = score;
    }

    updateScore();

    // Generate food on free position
    food = generateFood();

    // Board completely filled
    if (food === null) {
      gameOver();
      return;
    }
  }

  else {
    // Normal movement
    snake.unshift(head);
    snake.pop();
  }


  // ----------------------------------------------
  // REMOVE OLD FOOD VISUALS
  // ----------------------------------------------

  board.querySelectorAll(".food").forEach(block => {
    block.classList.remove("food");
  });


  // ----------------------------------------------
  // RENDER FOOD
  // ----------------------------------------------

  if (food !== null) {
    blocks[`${food.x}-${food.y}`]
      .classList.add("food");
  }


  // ----------------------------------------------
  // RENDER SNAKE
  // ----------------------------------------------

  snake.forEach(segment => {
    blocks[`${segment.x}-${segment.y}`]
      .classList.add("fill");
  });


  // ----------------------------------------------
  // RENDER HEAD
  // ----------------------------------------------

  blocks[`${snake[0].x}-${snake[0].y}`]
    .classList.add("snake-head");


  // ----------------------------------------------
  // SAVE DIRECTION
  // ----------------------------------------------

  previousDirection = direction;

}


// --------------------------------------------------
// START GAME
// --------------------------------------------------

startButton.addEventListener("click", () => {
  modal.style.display = "none";
  clearInterval(intervalId);
  intervalId = setInterval(() => {
    render();
  }, 300);

  startTimer();
});


// --------------------------------------------------
// RESTART GAME
// --------------------------------------------------

restartButton.addEventListener("click", restartGame);


function restartGame() {

  // ----------------------------------------------
  // REMOVE OLD SNAKE
  // ----------------------------------------------

  snake.forEach(segment => {

    blocks[`${segment.x}-${segment.y}`]
      .classList.remove("fill");

    blocks[`${segment.x}-${segment.y}`]
      .classList.remove("snake-head");

  });


  // ----------------------------------------------
  // REMOVE OLD FOOD
  // ----------------------------------------------

  if (food !== null) {
    blocks[`${food.x}-${food.y}`]
      .classList.remove("food");

  }


  // ----------------------------------------------
  // RESET SNAKE
  // ----------------------------------------------

  snake = [
    { x: 1, y: 3 },
    { x: 1, y: 4 },
    { x: 1, y: 5 }
  ];


  // ----------------------------------------------
  // RESET DIRECTION
  // ----------------------------------------------

  direction = "down";

  previousDirection = "down";


  // ----------------------------------------------
  // RESET SCORE
  // ----------------------------------------------

  score = 0;

  updateScore();


  // ----------------------------------------------
  // RESET TIMER
  // ----------------------------------------------

  resetTimer();


  // ----------------------------------------------
  // GENERATE NEW FOOD
  // ----------------------------------------------

  food = generateFood();


  // ----------------------------------------------
  // HIDE MODAL
  // ----------------------------------------------
  modal.style.display = "none";


  // ----------------------------------------------
  // START GAME LOOP
  // ----------------------------------------------
  clearInterval(intervalId);
  intervalId = setInterval(() => {
    render();
  }, 300);


  // ----------------------------------------------
  // START TIMER
  // ----------------------------------------------
  startTimer();
}


// --------------------------------------------------
// KEYBOARD CONTROLS
// --------------------------------------------------

addEventListener("keydown", event => {
  if (event.key === "ArrowUp") {
    if (previousDirection !== "down") {
      direction = "up";
    }
  }
  else if (event.key === "ArrowDown") {
    if (previousDirection !== "up") {
      direction = "down";
    }
  }
  else if (event.key === "ArrowLeft") {
    if (previousDirection !== "right") {
      direction = "left";
    }
  }
  else if (event.key === "ArrowRight") {
    if (previousDirection !== "left") {
      direction = "right";
    }
  }

});