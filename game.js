
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreText = document.getElementById("score");
const coinsText = document.getElementById("coins");
const highScoreText = document.getElementById("highScore");
const finalScore = document.getElementById("finalScore");

const startScreen = document.getElementById("startScreen");
const pauseScreen = document.getElementById("pauseScreen");
const gameOverScreen = document.getElementById("gameOverScreen");

const startBtn = document.getElementById("startBtn");
const restartBtn = document.getElementById("restartBtn");
const jumpBtn = document.getElementById("jumpBtn");
const pauseBtn = document.getElementById("pauseBtn");
const resumeBtn = document.getElementById("resumeBtn");
const soundBtn = document.getElementById("soundBtn");

const playerNameText = document.getElementById("playerName");
const playerIdText = document.getElementById("playerId");

function generatePlayerName() {
  const names = [
    "ShadowPlayer",
    "ProGamer",
    "ThunderGamer",
    "FireNinja",
    "LegendPlayer",
    "KingGamer",
    "SpeedMaster",
    "DragonPlayer"
  ];

  const randomName = names[Math.floor(Math.random() * names.length)];
  const randomNumber = Math.floor(100 + Math.random() * 900);

  return randomName + randomNumber;
}

function setupPlayerProfile() {
  let savedName = localStorage.getItem("playversePlayerName");
  let savedId = localStorage.getItem("playversePlayerId");

  if (!savedName) {
    savedName = generatePlayerName();
    localStorage.setItem("playversePlayerName", savedName);
  }

  if (!savedId) {
    savedId = "PV" + Date.now().toString().slice(-8);
    localStorage.setItem("playversePlayerId", savedId);
  }

  if (playerNameText) {
    playerNameText.textContent = savedName;
  }

  if (playerIdText) {
    playerIdText.textContent = "Player ID: " + savedId;
  }
}

setupPlayerProfile();

let score = 0;
let coins = Number(localStorage.getItem("playverseCoins")) || 0;
let best = Number(localStorage.getItem("playverseBest")) || 0;

let running = false;
let paused = false;
let soundOn = true;
let animationId = null;
let frame = 0;
let speed = 4;
let audioContext = null;

const groundY = 430;

let player = {
  x: 55,
  y: 385,
  width: 34,
  height: 45,
  velocity: 0,
  jumping: false
};

let obstacles = [];
let coinItems = [];
highScoreText.textContent = best;
coinsText.textContent = coins;

function playSound(type) {
  if (!soundOn) return;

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

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(start, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(
      end, audioContext.currentTime + 0.18
    );

    gain.gain.setValueAtTime(0.2, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(
      0.001, audioContext.currentTime + 0.25
    );

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.25);
  } catch (error) {
    console.log("Sound error:", error);
  }
}

function toggleSound() {
  
const dailyRewardBtn = document.getElementById("dailyRewardBtn");

function claimDailyReward() {
  const lastClaim = Number(localStorage.getItem("lastDailyReward")) || 0;
  const now = Date.now();

  if (now - lastClaim < 24 * 60 * 60 * 1000) {
    alert("Daily reward already claimed! Come back after 24 hours.");
    return;
  }

  coins += 50;

  localStorage.setItem("playverseCoins", coins);
  localStorage.setItem("lastDailyReward", now);

  coinsText.textContent = coins;

  alert("Congratulations! You received 50 bonus coins!");

  updateDailyRewardButton();
}

function updateDailyRewardButton() {
  if (!dailyRewardBtn) return;

  const lastClaim = Number(localStorage.getItem("lastDailyReward")) || 0;
  const remaining = 24 * 60 * 60 * 1000 - (Date.now() - lastClaim);

  if (remaining > 0) {
    dailyRewardBtn.textContent = "🎁 Reward Claimed";
  } else {
    dailyRewardBtn.textContent = "🎁 Claim 50 Coins";
  }
}

if (dailyRewardBtn) {
  dailyRewardBtn.addEventListener("click", claimDailyReward);
}

updateDailyRewardButton();
  
  soundOn = !soundOn;
  soundBtn.textContent = soundOn ? "🔊 Sound ON" : "🔇 Sound OFF";
  if (soundOn) playSound("coin");
}

function resetGame() {
  score = 0;
  coins = 0;
  speed = 4;
  frame = 0;

  player.y = groundY - player.height;
  player.velocity = 0;
  player.jumping = false;

  obstacles = [];
  coinItems = [];

  scoreText.textContent = "0";
  coinsText.textContent = coins;
  highScoreText.textContent = best;
}

function drawBackground() {
  const sky = ctx.createLinearGradient(0, 0, 0, 500);
  sky.addColorStop(0, "#102b4b");
  sky.addColorStop(1, "#1a4250");

  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 360, 500);

  ctx.fillStyle = "#ffdf69";
  ctx.beginPath();
  ctx.arc(295, 75, 32, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#ffffff";
  [70, 220].forEach((x, i) => {
    const y = 120 + i * 35;
    ctx.beginPath();
    ctx.arc(x, y, 18, 0, Math.PI * 2);
    ctx.arc(x + 20, y - 8, 22, 0, Math.PI * 2);
    ctx.arc(x + 43, y, 17, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.fillStyle = "#193c39";
  ctx.fillRect(0, groundY, 360, 70);

  ctx.fillStyle = "#e9d58b";
  for (let i = 0; i < 7; i++) {
    const x = ((i * 70 - frame * speed) % 420 + 420) % 420;
    ctx.fillRect(x, groundY + 35, 35, 5);
  }
}

function drawPlayer() {
  ctx.fillStyle = "#16469b";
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
    ctx.fillStyle = "#9d4355";
    ctx.fillRect(ob.x, ob.y, ob.width, ob.height);

    ctx.fillStyle = "#ff8a50";
    ctx.fillRect(ob.x + 5, ob.y + 5, 15, 7);
  });
}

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

    ctx.strokeStyle = "#dd8b00";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = "#a66b00";
    ctx.font = "bold 14px Arial";
    ctx.textAlign = "center";
    ctx.fillText("₹", coin.x, coin.y + 5);
  });
}

function collision(a, b) {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

function jump() {
  if (!running || paused) return;

  if (!player.jumping) {
    player.velocity = -13;
    player.jumping = true;
    playSound("jump");
  }
}

function updatePlayer() {
  player.y += player.velocity;
  player.velocity += 0.65;

  if (player.y + player.height >= groundY) {
    player.y = groundY - player.height;
    player.velocity = 0;
    player.jumping = false;
  }
}

function updateObjects() {
  frame++;

  if (frame % 90 === 0) createObstacle();
  if (frame % 65 === 0) createCoin();

  obstacles.forEach(ob => ob.x -= speed);
  coinItems.forEach(coin => coin.x -= speed);

  obstacles = obstacles.filter(ob => ob.x > -50);
  coinItems = coinItems.filter(coin => coin.x > -30);

  speed = Math.min(9, 4 + score / 500);
}

function checkCollisions() {
  for (const ob of obstacles) {
    if (collision(player, ob)) {
      endGame();
      return;
    }
  }

  coinItems.forEach(coin => {
    const box = {
      x: coin.x - 10,
      y: coin.y - 10,
      width: 20,
      height: 20
    };

    if (!coin.collected && collision(player, box)) {
      coin.collected = true;
coins++;
localStorage.setItem("playverseCoins", coins);
coinsText.textContent = coins;
playSound("coin");
    }
  });
}

function draw() {
  drawBackground();
  drawCoins();
  drawObstacles();
  drawPlayer();
}

function gameLoop() {
  if (!running || paused) return;

  updatePlayer();
  updateObjects();
  checkCollisions();

  if (!running) return;

  score++;
  scoreText.textContent = score;

  draw();
  animationId = requestAnimationFrame(gameLoop);
}

function startGame() {
  if (running) return;

  if (animationId) cancelAnimationFrame(animationId);

  resetGame();coins = 0;
  running = true;
  paused = false;

  startScreen.classList.add("hidden");
  gameOverScreen.classList.add("hidden");
  pauseScreen.classList.add("hidden");

  pauseBtn.textContent = "⏸ Pause";

  playSound("jump");
  draw();
  gameLoop();
}

function endGame() {
  running = false;
  paused = false;

  if (animationId) cancelAnimationFrame(animationId);

  playSound("gameover");

  if (score > best) {
    best = score;
    localStorage.setItem("playverseBest", best);
    highScoreText.textContent = best;
  }

  finalScore.textContent = score;
  gameOverScreen.classList.remove("hidden");
  pauseScreen.classList.add("hidden");
  pauseBtn.textContent = "⏸ Pause";
}

function togglePause() {
  if (!running && !paused) return;

  if (!paused) {
    paused = true;
    cancelAnimationFrame(animationId);
    pauseScreen.classList.remove("hidden");
    pauseBtn.textContent = "▶ Resume";
  } else {
    paused = false;
    pauseScreen.classList.add("hidden");
    pauseBtn.textContent = "⏸ Pause";
    gameLoop();
  }
}

startBtn.addEventListener("click", startGame);
restartBtn.addEventListener("click", startGame);
resumeBtn.addEventListener("click", togglePause);
pauseBtn.addEventListener("click", togglePause);
soundBtn.addEventListener("click", toggleSound);
jumpBtn.addEventListener("pointerdown", event => {
  event.preventDefault();
  jump();
});
canvas.addEventListener("pointerdown", jump);

document.addEventListener("keydown", event => {
  if (event.code === "Space" || event.code === "ArrowUp") {
    event.preventDefault();
    jump();
  }

  if (event.code === "Escape" && running) {
    togglePause();
  }
});

resetGame();
draw();
