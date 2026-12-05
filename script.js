const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreText = document.getElementById("score");
const restartBtn = document.getElementById("restartBtn");

let player, obstacles, coins, score, gameOver, speed;

function resetGame() {
  player = {
    x: 65,
    y: 440,
    width: 35,
    height: 45,
    velocity: 0,
    jumping: false
  };

  obstacles = [];
  coins = [];
  score = 0;
  speed = 4;
  gameOver = false;

  scoreText.textContent = score;
  restartBtn.style.display = "none";

  requestAnimationFrame(gameLoop);
}

function jump() {
  if (!gameOver && !player.jumping) {
    player.velocity = -13;
    player.jumping = true;
  }
}

document.addEventListener("keydown", (e) => {
  if (e.code === "Space" || e.code === "ArrowUp") {
    e.preventDefault();
    jump();
  }
});

canvas.addEventListener("click", jump);

function drawPlayer() {
  ctx.fillStyle = "#ff5733";
  ctx.fillRect(
    player.x,
    player.y,
    player.width,
    player.height
  );

  ctx.fillStyle = "white";
  ctx.fillRect(player.x + 22, player.y + 8, 7, 7);

  ctx.fillStyle = "black";
  ctx.fillRect(player.x + 25, player.y + 10, 3, 3);
}

function createObstacle() {
  obstacles.push({
    x: canvas.width,
    y: 455,
    width: 30,
    height: 30
  });
}

function createCoin() {
  coins.push({
    x: canvas.width,
    y: 390,
    radius: 10
  });
}

function drawObstacles() {
  ctx.fillStyle = "#e63946";

  obstacles.forEach((ob) => {
    ctx.fillRect(ob.x, ob.y, ob.width, ob.height);
    ob.x -= speed;
  });

  obstacles = obstacles.filter(ob => ob.x > -40);
}

function drawCoins() {
  coins.forEach((coin) => {
    ctx.fillStyle = "#ffd700";
    ctx.beginPath();
    ctx.arc(coin.x, coin.y, coin.radius, 0, Math.PI * 2);
    ctx.fill();

    coin.x -= speed;
  });

  coins = coins.filter(coin => coin.x > -20);
}

function collision(a, b) {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

let obstacleTimer = 0;
let coinTimer = 0;

function gameLoop() {
  if (gameOver) return;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Ground
  ctx.fillStyle = "#36864a";
  ctx.fillRect(0, 480, 400, 70);

  // Road
  ctx.fillStyle = "#555";
  ctx.fillRect(0, 475, 400, 5);

  // Jump physics
  player.y += player.velocity;
  player.velocity += 0.6;

  if (player.y >= 430) {
    player.y = 430;
    player.velocity = 0;
    player.jumping = false;
  }

  drawPlayer();

  obstacleTimer++;
  coinTimer++;

  if (obstacleTimer > 100) {
    createObstacle();
    obstacleTimer = 0;
  }

  if (coinTimer > 80) {
    createCoin();
    coinTimer = 0;
  }

  drawObstacles();
  drawCoins();

  // Obstacle collision
  for (let ob of obstacles) {
    if (collision(player, ob)) {
      endGame();
      return;
    }
  }

  // Coin collection
  coins = coins.filter(coin => {
    let dx = player.x + 17 - coin.x;
    let dy = player.y + 20 - coin.y;

    if (Math.sqrt(dx * dx + dy * dy) < 25) {
      score += 10;
      scoreText.textContent = score;
      return false;
    }

    return true;
  });

  score++;
  scoreText.textContent = score;

  speed = 4 + Math.floor(score / 500);

  requestAnimationFrame(gameLoop);
}

function endGame() {
  gameOver = true;

  ctx.fillStyle = "rgba(0,0,0,0.7)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "white";
  ctx.font = "bold 35px Arial";
  ctx.textAlign = "center";
  ctx.fillText("GAME OVER", 200, 250);

  restartBtn.style.display = "block";
}

restartBtn.addEventListener("click", resetGame);

resetGame();