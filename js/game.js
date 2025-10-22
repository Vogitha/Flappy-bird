const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const BIRD_SIZE = 32;
const FLAP = -8;
const PIPE_WIDTH = 60;
const MAX_LEVEL = 5;

const LEVELS = [
  { PIPE_GAP: 220, PIPE_SPEED: 2, GRAVITY: 0.5 },
  { PIPE_GAP: 180, PIPE_SPEED: 2.4, GRAVITY: 0.54 },
  { PIPE_GAP: 150, PIPE_SPEED: 2.8, GRAVITY: 0.58 },
  { PIPE_GAP: 120, PIPE_SPEED: 3.2, GRAVITY: 0.62 },
  { PIPE_GAP: 90,  PIPE_SPEED: 3.7, GRAVITY: 0.67 }
];

let level = 1;
let pipeGap = LEVELS[0].PIPE_GAP;
let pipeSpeed = LEVELS[0].PIPE_SPEED;
let gravity = LEVELS[0].GRAVITY;

let bird = { x: 80, y: canvas.height / 2, vel: 0 };
let pipes = [];
let score = 0;
let bestScore = 0;
let gameOver = false;
let started = false;
let levelUpShown = false;

function drawPixelBird(x, y) {
  const pixel = 2;
  const pattern = [
    [0,0,0,0,0,0,1,1,1,1,1,0,0,0,0,0],
    [0,0,0,0,0,1,1,1,1,1,1,1,0,0,0,0],
    [0,0,0,0,1,1,1,1,1,1,1,1,1,0,0,0],
    [0,0,0,1,1,1,1,1,1,1,1,1,1,1,0,0],
    [0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,0],
    [0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,0],
    [0,0,0,1,1,1,1,1,1,1,1,1,1,1,0,0],
    [0,0,0,0,1,1,1,1,1,1,1,1,1,0,0,0],
    [0,0,0,0,0,1,2,2,0,0,3,3,0,0,0,0],
  ];
  pattern[7][13] = 2; 
  pattern[8][13] = 2; 
  pattern[8][10] = 3; 
  pattern[7][10] = 3; 
  pattern[10][4] = 4;
  pattern[11][5] = 4; 
  pattern[12][4] = 4; 

  const left = x - (pattern[0].length * pixel) / 2;
  const top = y - (pattern.length * pixel) / 2;

  for (let i = 0; i < pattern.length; i++) {
    for (let j = 0; j < pattern[i].length; j++) {
      switch (pattern[i][j]) {
        case 1:
          ctx.fillStyle = "#ffe066"; 
          break;
        case 2:
          ctx.fillStyle = "#ffad3b"; 
          break;
        case 3:
          ctx.fillStyle = "#222";
          break;
        case 4:
          ctx.fillStyle = "#ffd700"; 
          break;
        default:
          continue;
      }
      ctx.fillRect(left + j * pixel, top + i * pixel, pixel, pixel);
      if (pattern[i][j] === 3 && j === 10 && i === 7) {
        ctx.fillStyle = "#fff";
        ctx.fillRect(left + j * pixel, top + i * pixel, 1, 1);
      }
    }
  }
}

function drawPipe(pipe) {
  ctx.fillStyle = "#2ecc40";
  ctx.fillRect(pipe.x, 0, PIPE_WIDTH, pipe.top);
  ctx.fillRect(pipe.x, pipe.bottom, PIPE_WIDTH, canvas.height - pipe.bottom);

  ctx.strokeStyle = "#229933";
  ctx.lineWidth = 4;
  ctx.strokeRect(pipe.x, 0, PIPE_WIDTH, pipe.top);
  ctx.strokeRect(pipe.x, pipe.bottom, PIPE_WIDTH, canvas.height - pipe.bottom);
}

function resetGame() {
  bird.y = canvas.height / 2;
  bird.vel = 0;
  pipes = [];
  score = 0;
  gameOver = false;
  started = false;
  level = 1;
  setLevel(level);
  levelUpShown = false;
}

function setLevel(lvl) {
  pipeGap = LEVELS[lvl-1].PIPE_GAP;
  pipeSpeed = LEVELS[lvl-1].PIPE_SPEED;
  gravity = LEVELS[lvl-1].GRAVITY;
}

function checkLevelUp() {
  
  let newLevel = Math.floor(score / 10) + 1;
  if (newLevel > MAX_LEVEL) newLevel = MAX_LEVEL;
  if (newLevel !== level) {
    level = newLevel;
    setLevel(level);
    levelUpShown = true;
    setTimeout(() => { levelUpShown = false; }, 1200);
  }
}

function flap() {
  if (!started) started = true;
  if (!gameOver) bird.vel = FLAP;
  else resetGame();
}

function spawnPipe() {
  const top = Math.random() * (canvas.height - pipeGap - 100) + 50;
  pipes.push({
    x: canvas.width,
    top: top,
    bottom: top + pipeGap,
    passed: false
  });
}

function update() {
  if (!started) return;

  bird.vel += gravity;
  bird.y += bird.vel;

 
  if (pipes.length === 0 || pipes[pipes.length - 1].x < canvas.width - 180) {
    spawnPipe();
  }

  
  for (let pipe of pipes) {
    pipe.x -= pipeSpeed;
    if (!pipe.passed && pipe.x + PIPE_WIDTH < bird.x - BIRD_SIZE / 2) {
      score++;
      pipe.passed = true;
      if (score > bestScore) bestScore = score;
      checkLevelUp();
    }
  }

  pipes = pipes.filter(pipe => pipe.x + PIPE_WIDTH > 0);

  for (let pipe of pipes) {
    if (
      bird.x + BIRD_SIZE/2 > pipe.x &&
      bird.x - BIRD_SIZE/2 < pipe.x + PIPE_WIDTH &&
      (bird.y - BIRD_SIZE/2 < pipe.top || bird.y + BIRD_SIZE/2 > pipe.bottom)
    ) {
      gameOver = true;
    }
  }

  if (bird.y + BIRD_SIZE/2 >= canvas.height || bird.y - BIRD_SIZE/2 <= 0) {
    gameOver = true;
  }
}

function draw() {

  ctx.fillStyle = "#4ec0ca";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let pipe of pipes) drawPipe(pipe);

  drawPixelBird(bird.x, bird.y);

  ctx.fillStyle = "#fff";
  ctx.font = "32px Arial";
  ctx.strokeStyle = "#333";
  ctx.lineWidth = 2;
  ctx.textAlign = "center";
  ctx.strokeText(score, canvas.width / 2, 80);
  ctx.fillText(score, canvas.width / 2, 80);


  ctx.font = "18px Arial";
  ctx.textAlign = "left";
  ctx.fillStyle = "#fff9";
  ctx.fillText("Best: " + bestScore, 10, 28);


  ctx.textAlign = "right";
  ctx.font = "20px Arial";
  ctx.fillStyle = "#fff";
  ctx.fillText("Level: " + level, canvas.width - 10, 28);


  if (levelUpShown) {
    ctx.textAlign = "center";
    ctx.font = "bold 36px Arial";
    ctx.fillStyle = "#fe7";
    ctx.strokeStyle = "#222";
    ctx.lineWidth = 4;
    ctx.strokeText("Level " + level, canvas.width / 2, canvas.height / 2 - 60);
    ctx.fillText("Level " + level, canvas.width / 2, canvas.height / 2 - 60);
  }


  if (gameOver) {
    ctx.textAlign = "center";
    ctx.font = "bold 40px Arial";
    ctx.fillStyle = "#d80000";
    ctx.fillText("Game Over", canvas.width / 2, canvas.height / 2 - 30);
    ctx.font = "24px Arial";
    ctx.fillStyle = "#333";
    ctx.fillText("Click or SPACE to restart", canvas.width / 2, canvas.height / 2 + 18);
  }


  if (!started && !gameOver) {
    ctx.textAlign = "center";
    ctx.font = "bold 32px Arial";
    ctx.fillStyle = "#fff";
    ctx.fillText("Click or SPACE to start", canvas.width / 2, canvas.height / 2);
  }
}

function gameLoop() {
  if (!gameOver && started) update();
  draw();
  requestAnimationFrame(gameLoop);
}


canvas.addEventListener('mousedown', flap);
window.addEventListener('keydown', e => {
  if (e.code === "Space") flap();
});


resetGame();
gameLoop();