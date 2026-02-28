const gridSize = 10;
let player = { x: 0, y: 0 };
let enemy = { x: 9, y: 9 };
let obstacles = [];
let timer = 60;
let score = 0;
let gameInterval;
let enemyInterval;

const grid = document.getElementById("grid");
const timerDisplay = document.getElementById("timer");
const scoreDisplay = document.getElementById("score");

function createGrid() {
  grid.innerHTML = "";
  for (let i = 0; i < gridSize * gridSize; i++) {
    const cell = document.createElement("div");
    cell.classList.add("cell");
    grid.appendChild(cell);
  }
}

function getCell(x, y) {
  return grid.children[y * gridSize + x];
}

function render() {
  document.querySelectorAll(".cell").forEach(cell => {
    cell.className = "cell";
  });

  obstacles.forEach(obs => {
    getCell(obs.x, obs.y).classList.add("obstacle");
  });

  getCell(player.x, player.y).classList.add("player");
  getCell(enemy.x, enemy.y).classList.add("enemy");
}

function generateObstacles() {
  obstacles = [];
  for (let i = 0; i < 15; i++) {
    let x = Math.floor(Math.random() * gridSize);
    let y = Math.floor(Math.random() * gridSize);

    if ((x === 0 && y === 0) || (x === 9 && y === 9)) continue;

    obstacles.push({ x, y });
  }
}

document.addEventListener("keydown", (e) => {
  if (e.key === "ArrowUp" && player.y > 0) player.y--;
  if (e.key === "ArrowDown" && player.y < gridSize - 1) player.y++;
  if (e.key === "ArrowLeft" && player.x > 0) player.x--;
  if (e.key === "ArrowRight" && player.x < gridSize - 1) player.x++;

  if (!isObstacle(player.x, player.y)) {
    render();
  }
});

function isObstacle(x, y) {
  return obstacles.some(obs => obs.x === x && obs.y === y);
}

function startGame() {
  createGrid();
  generateObstacles();
  render();

  gameInterval = setInterval(() => {
    timer--;
    score++;
    timerDisplay.textContent = timer;
    scoreDisplay.textContent = score;

    if (timer <= 0) endGame("You Survived!");
  }, 1000);
  enemyInterval = setInterval(moveEnemy, 400);
  setInterval(generateObstacles, 10000);
}

function endGame(message) {
  clearInterval(gameInterval);
  clearInterval(enemyInterval);
  document.getElementById("resultText").textContent = message + " Score: " + score;
  document.getElementById("gameOver").classList.remove("hidden");
}

function restartGame() {
  location.reload();
}

startGame();

function heuristic(a, b) {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

function getNeighbors(node) {
  const directions = [
    { x: 0, y: -1 },
    { x: 0, y: 1 },
    { x: -1, y: 0 },
    { x: 1, y: 0 }
  ];

  const neighbors = [];

  for (let dir of directions) {
    let newX = node.x + dir.x;
    let newY = node.y + dir.y;

    if (
      newX >= 0 &&
      newX < gridSize &&
      newY >= 0 &&
      newY < gridSize &&
      !isObstacle(newX, newY)
    ) {
      neighbors.push({ x: newX, y: newY });
    }
  }

  return neighbors;
}

function aStar(start, goal) {
  let openSet = [start];
  let cameFrom = {};

  let gScore = {};
  let fScore = {};

  function key(node) {
    return `${node.x},${node.y}`;
  }

  gScore[key(start)] = 0;
  fScore[key(start)] = heuristic(start, goal);

  while (openSet.length > 0) {
    openSet.sort((a, b) => fScore[key(a)] - fScore[key(b)]);
    let current = openSet.shift();

    if (current.x === goal.x && current.y === goal.y) {
      let path = [];
      let temp = key(current);

      while (cameFrom[temp]) {
        let [x, y] = temp.split(",").map(Number);
        path.unshift({ x, y });
        temp = cameFrom[temp];
      }

      return path;
    }

    for (let neighbor of getNeighbors(current)) {
      let tentativeG = gScore[key(current)] + 1;

      if (gScore[key(neighbor)] === undefined || tentativeG < gScore[key(neighbor)]) {
        cameFrom[key(neighbor)] = key(current);
        gScore[key(neighbor)] = tentativeG;
        fScore[key(neighbor)] = tentativeG + heuristic(neighbor, goal);

        if (!openSet.some(n => n.x === neighbor.x && n.y === neighbor.y)) {
          openSet.push(neighbor);
        }
      }
    }
  }

  return [];
}

function moveEnemy() {
  const path = aStar(enemy, player);

  if (path.length > 0) {
    enemy = path[0];
  }

  if (enemy.x === player.x && enemy.y === player.y) {
    endGame("Caught by AI!");
  }

  render();
}