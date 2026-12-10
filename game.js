
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreText = document.getElementById("score");
const coinsText = document.getElementById("coins");
const highScoreText = document.getElementById("highScore");

const startScreen = document.getElementById("startScreen");
const gameOverScreen = document.getElementById("gameOverScreen");
const finalScore = document.getElementById("finalScore");

const startBtn = document.getElementById("startBtn");
const restartBtn = document.getElementById("restartBtn");
const jumpBtn = document.getElementById("jumpBtn");

// SOUND SYSTEM
let audioContext = null;

function playSound(type) {
  try {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;

    if (!audioContext) audioContext = new Audio();

    if (audioContext.state === "suspended") {
      audioContext.resume();
    }

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    const sounds = {
      jump: [400, 750],
      coin: [700, 1100],
      gameover: [450, 100]
    };

    const [start, end] = sounds[type];
    const now = audioContext.currentTime;

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(start, now);
    oscillator.frequency.exponentialRampToValueAtTime(end, now + 0.18);

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

    oscillator.start(now);
    oscillator.stop(now + 0.25);

  } catch (error) {
    console.log("Sound error:", error);
  }
}

// HIGH SCORE
let highScore = Number(localStorage.getItem("playverseBest")) || 0;
highScoreText.textContent = highScore;

// GAME SETTINGS
let running = false;
let animationId = null;

let score = 0;
let coins = 0;
let speed = 4;
let frame = 0;

const groundY = 430;

let player = {
  x: 65,
  y: groundY - 45,
  width: 34,
  height: 45,
  velocityY: 0,
  jumping: false
};

let obstacles = [];
let coinItems = [];

// RESET GAME
function resetGame() {
  score = 0;
  coins = 0;
  speed = 4;
  frame = 0;

  player.y = groundY - player.height;
  player.velocityY = 0;
  player.jumping = false;

  obstacles = [];
  coinItems = [];

  scoreText.textContent = 0;
  coinsText.textContent = 0;
  highScoreText.textContent = highScore;
}

// JUMP
function jump() {
  if (!running) return;

  if (!player.jumping) {
    player.velocityY = -13;
    player.jumping = true;
    playSound("jump");
  }
}

// BACKGROUND
function drawBackground() {
  const sky = ctx.createLinearGradient(0, 0, 0, 500);

  sky.addColorStop(0, "#56c9ed");
  sky.addColorStop(1, "#c5f3ff");

  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 360, 500);

  ctx.fillStyle = "#ffe66b";
  ctx.beginPath();
  ctx.arc(295, 75, 32, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#ffffff";

  [70, 220].forEach((x, i) => {
    const y = 100 + i * 35;

    ctx.beginPath();
    ctx.arc(x, y, 18, 0, Math.PI * 2);
    ctx.arc(x + 20, y - 8, 22, 0, Math.PI * 2);
    ctx.arc(x + 43, y, 17, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.fillStyle = "#39a94a";
  ctx.fillRect(0, groundY, 360, 70);

  ctx.fillStyle = "#267b35";
  ctx.fillRect(0, groundY, 360, 8);

  ctx.fillStyle = "#e9d58b";

  for (let i = 0; i < 7; i++) {
    const x = ((i * 70 - frame * speed) % 420 + 420) % 420;
    ctx.fillRect(x, groundY + 35, 35, 5);
  }
}

// PLAYER
function drawPlayer() {
  ctx.fillStyle = "#1649b8";
  ctx.fillRect(player.x, player.y + 15, 34, 30);

  ctx.fillStyle = "#ffd09a";
  ctx.beginPath();
  ctx.arc(player.x + 17, player.y + 9, 12, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#302019";
  ctx.fillRect(player.x + 6, player.y - 2, 22, 7);

  ctx.fillStyle = "#111111";
  ctx.fillRect(player.x + 23, player.y + 7, 3, 3);

  ctx.strokeStyle = "#202020";
  ctx.lineWidth = 4;

  ctx.beginPath();
  ctx.moveTo(player.x + 9, player.y + 43);
  ctx.lineTo(player.x + 5, player.y + 49);

  ctx.moveTo(player.x + 25, player.y + 43);
  ctx.lineTo(player.x + 30, player.y + 49);

  ctx.stroke();
}

// OBSTACLES
function createObstacle() {
  obstacles.push({
    x: 370,
    y: groundY - 35,
    width: 25,
    height: 35
  });
}

function drawObstacles() {
  obstacles.forEach(ob => {
    ctx.fillStyle = "#d94335";
    ctx.fillRect(ob.x, ob.y, ob.width, ob.height);

    ctx.fillStyle = "#ff8a50";
    ctx.fillRect(ob.x + 5, ob.y + 5, 15, 7);
  });
}

// COINS
function createCoin() {
  coinItems.push({
    x: 370,
    y: groundY - 90 - Math.random() * 65,
    size: 12,
    collected: false
  });
}

function drawCoins() {
  coinItems.forEach(coin => {
    if (coin.collected) return;

    ctx.fillStyle = "#ffcf24";
    ctx.beginPath();
    ctx.arc(coin.x, coin.y, coin.size, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#d88b00";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = "#a66b00";
    ctx.font = "bold 14px Arial";
    ctx.textAlign = "center";
    ctx.fillText("₹", coin.x, coin.y + 5);
  });
}

// COLLISION
function collision(a, b) {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

// PLAYER MOVEMENT
function updatePlayer() {
  player.y += player.velocityY;
  player.velocityY += 0.65;

  if (player.y + player.height >= groundY) {
    player.y = groundY - player.height;
    player.velocityY = 0;
    player.jumping = false;
  }
}

// UPDATE OBJECTS
function updateObjects() {
  frame++;

  if (frame % 90 === 0) createObstacle();
  if (frame % 65 === 0) createCoin();

  obstacles.forEach(ob => ob.x -= speed);
  coinItems.forEach(coin => coin.x -= speed);

  obstacles = obstacles.filter(ob => ob.x > -50);

  coinItems = coinItems.filter(
    coin => coin.x > -30 && !coin.collected
  );

  speed = Math.min(9, 4 + score / 500);
}

// CHECK COLLISIONS
function checkCollisions() {
  for (const ob of obstacles) {
    if (collision(player, ob)) {
      endGame();
      return;
    }
  }

  coinItems.forEach(coin => {
    const coinBox = {
      x: coin.x - 10,
      y: coin.y - 10,
      width: 20,
      height: 20
    };

    if (!coin.collected && collision(player, coinBox)) {
      coin.collected = true;
      coins++;

      coinsText.textContent = coins;
      playSound("coin");
    }
  });
}

// DRAW GAME
function draw() {
  drawBackground();
  drawCoins();
  drawObstacles();
  drawPlayer();
}

// GAME LOOP
function gameLoop() {
  if (!running) return;

  updatePlayer();
  updateObjects();
  checkCollisions();

  if (!running) return;

  score++;
  scoreText.textContent = score;

  draw();

  animationId = requestAnimationFrame(gameLoop);
}

// START GAME
function startGame() {
  if (running) return;

  if (animationId) {
    cancelAnimationFrame(animationId);
  }

  resetGame();

  startScreen.classList.add("hidden");
  gameOverScreen.classList.add("hidden");

  running = true;

  draw();
  gameLoop();
}

// GAME OVER
function endGame() {
  running = false;

  playSound("gameover");

  if (score > highScore) {
    highScore = score;
    localStorage.setItem("playverseBest", highScore);
    highScoreText.textContent = highScore;
  }

  finalScore.textContent = score;
  gameOverScreen.classList.remove("hidden");
}

// BUTTONS
startBtn.addEventListener("click", startGame);
restartBtn.addEventListener("click", startGame);

jumpBtn.addEventListener("pointerdown", event => {
  event.preventDefault();
  jump();
});

canvas.addEventListener("pointerdown", jump);

// INITIALIZE
resetGame();
draw();
