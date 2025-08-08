import './style.css';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const gameOverElement = document.getElementById('gameOver');

const gridSize = 20;
let snake = [{ x: 10, y: 10 }];
let food = {};
let direction = 'right';
let score = 0;
let gameOver = false;
let changingDirection = false;
let powerUps = [];
let gameSpeed = 100;
let scoreMultiplier = 1;
let gameInterval;

function generateFood() {
  food = {
    x: Math.floor(Math.random() * (canvas.width / gridSize)),
    y: Math.floor(Math.random() * (canvas.height / gridSize)),
  };
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (let i = 0; i < snake.length; i++) {
    ctx.fillStyle = i === 0 ? 'green' : 'lime';
    ctx.fillRect(snake[i].x * gridSize, snake[i].y * gridSize, gridSize, gridSize);
  }

  ctx.fillStyle = 'red';
  ctx.fillRect(food.x * gridSize, food.y * gridSize, gridSize, gridSize);

  powerUps.forEach(powerUp => {
    ctx.fillStyle = powerUp.type === 'speed' ? 'blue' : 'gold';
    ctx.fillRect(powerUp.x * gridSize, powerUp.y * gridSize, gridSize, gridSize);
  });
}

function generatePowerUp() {
  if (powerUps.length > 0) return; // Only one power-up at a time

  const type = Math.random() > 0.5 ? 'speed' : 'score';
  const powerUp = {
    x: Math.floor(Math.random() * (canvas.width / gridSize)),
    y: Math.floor(Math.random() * (canvas.height / gridSize)),
    type: type,
  };
  powerUps.push(powerUp);
}

function update() {
  if (gameOver) {
    gameOverElement.style.display = 'block';
    return;
  }

  changingDirection = false;

  const head = { x: snake[0].x, y: snake[0].y };

  switch (direction) {
    case 'up':
      head.y--;
      break;
    case 'down':
      head.y++;
      break;
    case 'left':
      head.x--;
      break;
    case 'right':
      head.x++;
      break;
  }

  snake.unshift(head);

  powerUps.forEach((powerUp, index) => {
    if (head.x === powerUp.x && head.y === powerUp.y) {
      activatePowerUp(powerUp.type);
      powerUps.splice(index, 1);
    }
  });

  if (head.x === food.x && head.y === food.y) {
    score += scoreMultiplier;
    scoreElement.textContent = 'Score: ' + score;
    generateFood();
  } else {
    snake.pop();
  }

  checkCollision();
  draw();
}

function activatePowerUp(type) {
  if (type === 'speed') {
    gameSpeed = 50; // Faster
    updateGameSpeed();
    setTimeout(() => {
      gameSpeed = 100; // Back to normal
      updateGameSpeed();
    }, 5000); // 5 seconds
  } else if (type === 'score') {
    scoreMultiplier = 3;
    setTimeout(() => {
      scoreMultiplier = 1;
    }, 10000); // 10 seconds
  }
}

function checkCollision() {
  const head = snake[0];

  if (
    head.x < 0 ||
    head.x >= canvas.width / gridSize ||
    head.y < 0 ||
    head.y >= canvas.height / gridSize
  ) {
    gameOver = true;
  }

  for (let i = 1; i < snake.length; i++) {
    if (head.x === snake[i].x && head.y === snake[i].y) {
      gameOver = true;
    }
  }
}

function changeDirection(event) {
  if (changingDirection) return;
  changingDirection = true;

  const keyPressed = event.key;

  if (keyPressed === 'ArrowUp' && direction !== 'down') {
    direction = 'up';
  }
  if (keyPressed === 'ArrowDown' && direction !== 'up') {
    direction = 'down';
  }
  if (keyPressed === 'ArrowLeft' && direction !== 'right') {
    direction = 'left';
  }
  if (keyPressed === 'ArrowRight' && direction !== 'left') {
    direction = 'right';
  }
}

document.addEventListener('keydown', changeDirection);

function updateGameSpeed() {
  clearInterval(gameInterval);
  gameInterval = setInterval(update, gameSpeed);
}

generateFood();
updateGameSpeed();
setInterval(generatePowerUp, 10000);
