const games = [
  { title: "Neon Racer", category: "racing", tag: "Racing", cover: "linear-gradient(135deg,#7758ff,#ff70ac)", mark: "N", engine: "reaction" },
  { title: "Block Puzzle", category: "puzzle", tag: "Puzzle", cover: "linear-gradient(135deg,#ffc75f,#ff725f)", mark: "B", engine: "match" },
  { title: "Galaxy Jump", category: "arcade", tag: "Arcade", cover: "linear-gradient(135deg,#3ebed7,#4749a8)", mark: "G", engine: "reaction" },
  { title: "City Racer", category: "racing", tag: "Racing", cover: "linear-gradient(135deg,#6cce87,#d9ed65)", mark: "C", engine: "reaction" },
  { title: "Tic Tac Toe", category: "classic", tag: "Classic", cover: "linear-gradient(135deg,#ff8065,#7b5cff)", mark: "X", engine: "ttt" },
  { title: "Brick Breaker", category: "classic", tag: "Classic", cover: "linear-gradient(135deg,#4bc8d8,#1d4e89)", mark: "B", engine: "match" },
  { title: "Snake Dash", category: "arcade", tag: "Arcade", cover: "linear-gradient(135deg,#bded64,#62b886)", mark: "S", engine: "snake" },
  { title: "Memory Grid", category: "puzzle", tag: "Puzzle", cover: "linear-gradient(135deg,#f5a4cb,#7f75dc)", mark: "M", engine: "memory" }
];

const sources = [
  { name: "Racing", host: "2 games", filter: "racing", mark: "R", color: "#6f61dc" },
  { name: "Puzzle", host: "2 games", filter: "puzzle", mark: "P", color: "#e06a50" },
  { name: "Arcade", host: "2 games", filter: "arcade", mark: "A", color: "#50a98d" },
  { name: "Classic", host: "2 games", filter: "classic", mark: "C", color: "#315dcb" },
  { name: "All games", host: "8 games", filter: "all", mark: "ALL", color: "#b36baf" }
];

const gameGrid = document.querySelector("#gameGrid");
const dialog = document.querySelector("#gameDialog");
const searchInput = document.querySelector("#searchInput");
let activeFilter = "all";
let gameCleanup = null;

function renderGames(items) {
  if (!items.length) {
    gameGrid.innerHTML = `<div class="empty-state">No games match that search.</div>`;
    return;
  }
  gameGrid.innerHTML = items.map((game, index) => `
    <article class="game-card" data-index="${games.indexOf(game)}" tabindex="0" role="button" aria-label="Play ${game.title}">
      <div class="game-cover" style="--cover:${game.cover}">
        <div class="game-art shape">${game.mark}</div>
      </div>
      <div class="game-meta">
        <div><h3>${game.title}</h3><p>${game.tag}</p></div>
        <div class="play-button">↗</div>
      </div>
    </article>
  `).join("");
}

function renderSources() {
  document.querySelector("#sourceGrid").innerHTML = sources.map(source => `
    <button class="source-card" type="button" data-filter="${source.filter}">
      <span class="source-icon" style="--source:${source.color}">${source.mark}</span>
      <div><h3>${source.name}</h3><p>${source.host}</p></div>
      <span class="source-arrow">↗</span>
    </button>
  `).join("");
}

function applyFilters() {
  const query = searchInput.value.trim().toLowerCase();
  const filtered = games.filter(game =>
    (activeFilter === "all" || game.category === activeFilter) &&
    (game.title.toLowerCase().includes(query) || game.tag.toLowerCase().includes(query))
  );
  renderGames(filtered);
  if (query || activeFilter !== "all") gameGrid.classList.add("expanded");
  else gameGrid.classList.remove("expanded");
}

function setUpReactionGame(root) {
  root.innerHTML = `
    <div class="reaction-game">
      <p class="game-status">Wait for green, then hit the target</p>
      <button class="reaction-target" type="button">READY</button>
      <p class="game-score">Reaction: -- ms</p>
    </div>`;
  const target = root.querySelector(".reaction-target");
  const status = root.querySelector(".game-status");
  const score = root.querySelector(".game-score");
  let readyAt = 0;
  let timer = null;
  let state = "ready";

  const start = () => {
    state = "waiting";
    target.className = "reaction-target waiting";
    target.textContent = "WAIT...";
    status.textContent = "Do not click yet";
    const delay = 900 + Math.random() * 2200;
    timer = setTimeout(() => {
      state = "go";
      target.className = "reaction-target go";
      target.textContent = "CLICK!";
      status.textContent = "Now!";
      readyAt = performance.now();
    }, delay);
  };

  target.addEventListener("click", () => {
    if (state === "ready" || state === "go") {
      if (state === "go") {
        const time = Math.round(performance.now() - readyAt);
        score.textContent = `Reaction: ${time} ms`;
        status.textContent = time < 250 ? "Lightning fast!" : "Nice! Try again";
        target.className = "reaction-target";
        target.textContent = "PLAY AGAIN";
        state = "ready";
      } else {
        start();
      }
    } else {
      clearTimeout(timer);
      status.textContent = "Too soon — try again";
      target.className = "reaction-target";
      target.textContent = "TRY AGAIN";
      state = "ready";
    }
  });

  gameCleanup = () => clearTimeout(timer);
}

function setUpMemoryGame(root) {
  const symbols = ["◆", "●", "▲", "■", "★", "✦"];
  const cards = [...symbols, ...symbols].sort(() => Math.random() - 0.5);
  root.innerHTML = `<div class="memory-game"><p class="game-status">Find all matching pairs</p><div class="memory-grid"></div></div>`;
  const grid = root.querySelector(".memory-grid");
  let openCard = null;
  let matches = 0;
  let locked = false;

  cards.forEach(symbol => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "memory-card";
    card.dataset.symbol = symbol;
    card.textContent = "?";
    card.addEventListener("click", () => {
      if (locked || card.classList.contains("revealed")) return;
      card.classList.add("revealed");
      card.textContent = symbol;
      if (!openCard) {
        openCard = card;
        return;
      }
      if (openCard.dataset.symbol === symbol) {
        matches++;
        openCard = null;
        if (matches === symbols.length) root.querySelector(".game-status").textContent = "You found every pair!";
      } else {
        locked = true;
        const first = openCard;
        setTimeout(() => {
          first.classList.remove("revealed");
          card.classList.remove("revealed");
          first.textContent = "?";
          card.textContent = "?";
          openCard = null;
          locked = false;
        }, 700);
      }
    });
    grid.appendChild(card);
  });
  gameCleanup = () => {};
}

function setUpMatchGame(root) {
  root.innerHTML = `
    <div class="match-game">
      <p class="game-status">Pick the matching pair</p>
      <div class="number-pair"><button type="button" class="match-number" data-value="7">7</button><span>+</span><button type="button" class="match-number" data-value="7">7</button></div>
      <p class="game-score">Score: 0</p>
    </div>`;
  let score = 0;
  let current = 7;
  const status = root.querySelector(".game-status");
  const scoreText = root.querySelector(".game-score");
  root.querySelectorAll(".match-number").forEach(button => {
    button.addEventListener("click", () => {
      score++;
      current = 3 + Math.floor(Math.random() * 9);
      root.querySelectorAll(".match-number").forEach(item => {
        item.textContent = current;
        item.dataset.value = current;
      });
      scoreText.textContent = `Score: ${score}`;
      status.textContent = score % 5 === 0 ? "Great run — keep going!" : "Perfect!";
    });
  });
  gameCleanup = () => {};
}

function setUpTicTacToe(root) {
  root.innerHTML = `<div class="ttt-game"><p class="game-status">You are X</p><div class="ttt-grid"></div><button class="game-reset" type="button">Reset</button></div>`;
  const grid = root.querySelector(".ttt-grid");
  const status = root.querySelector(".game-status");
  let board = Array(9).fill("");
  let over = false;

  function winner(state) {
    const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    return lines.find(([a,b,c]) => state[a] && state[a] === state[b] && state[a] === state[c])?.map(i => state[i])[0];
  }

  function render() {
    grid.innerHTML = "";
    board.forEach((value, index) => {
      const cell = document.createElement("button");
      cell.type = "button";
      cell.className = "ttt-cell";
      cell.textContent = value;
      cell.addEventListener("click", () => {
        if (over || board[index]) return;
        board[index] = "X";
        const humanWin = winner(board);
        if (humanWin) {
          over = true;
          status.textContent = "You win!";
        } else if (!board.includes("")) {
          over = true;
          status.textContent = "It's a draw";
        } else {
          const open = board.map((value, i) => value ? null : i).filter(v => v !== null);
          board[open[Math.floor(Math.random() * open.length)]] = "O";
          if (winner(board)) {
            over = true;
            status.textContent = "Computer wins";
          }
        }
        render();
      });
      grid.appendChild(cell);
    });
  }

  root.querySelector(".game-reset").addEventListener("click", () => {
    board = Array(9).fill("");
    over = false;
    status.textContent = "You are X";
    render();
  });
  render();
  gameCleanup = () => {};
}

function setUpSnake(root) {
  root.innerHTML = `
    <div class="snake-game">
      <p class="game-status">Use arrow keys or W A S D</p>
      <canvas width="360" height="360" aria-label="Snake game"></canvas>
      <div class="snake-controls"><button data-dir="ArrowUp">↑</button><button data-dir="ArrowLeft">←</button><button data-dir="ArrowDown">↓</button><button data-dir="ArrowRight">→</button></div>
    </div>`;
  const canvas = root.querySelector("canvas");
  const context = canvas.getContext("2d");
  const status = root.querySelector(".game-status");
  let snake = [{x:10,y:10},{x:9,y:10},{x:8,y:10}];
  let food = {x:15,y:10};
  let direction = {x:1,y:0};

  function draw() {
    context.fillStyle = "#080910";
    context.fillRect(0,0,360,360);
    context.fillStyle = "#dfff58";
    snake.forEach((part, index) => {
      context.globalAlpha = 1 - (index * 0.025);
      context.fillRect(part.x * 18 + 2, part.y * 18 + 2, 14, 14);
    });
    context.globalAlpha = 1;
    context.fillStyle = "#ff8065";
    context.beginPath();
    context.arc(food.x * 18 + 9, food.y * 18 + 9, 7, 0, Math.PI * 2);
    context.fill();
  }

  function step() {
    const head = {x:snake[0].x + direction.x, y:snake[0].y + direction.y};
    if (head.x < 0 || head.y < 0 || head.x >= 20 || head.y >= 20 || snake.some(part => part.x === head.x && part.y === head.y)) {
      status.textContent = "Game over — starting again";
      snake = [{x:10,y:10},{x:9,y:10},{x:8,y:10}];
      direction = {x:1,y:0};
      draw();
      return;
    }
    snake.unshift(head);
    if (head.x === food.x && head.y === food.y) {
      status.textContent = `Score: ${snake.length - 3}`;
      do {
        food = {x:Math.floor(Math.random()*20), y:Math.floor(Math.random()*20)};
      } while (snake.some(part => part.x === food.x && part.y === food.y));
    } else {
      snake.pop();
    }
    draw();
  }

  function setDirection(next) {
    if (next.x + direction.x === 0 && next.y + direction.y === 0) return;
    direction = next;
  }

  function handleKey(event) {
    const keys = {
      ArrowUp:{x:0,y:-1}, w:{x:0,y:-1}, W:{x:0,y:-1},
      ArrowDown:{x:0,y:1}, s:{x:0,y:1}, S:{x:0,y:1},
      ArrowLeft:{x:-1,y:0}, a:{x:-1,y:0}, A:{x:-1,y:0},
      ArrowRight:{x:1,y:0}, d:{x:1,y:0}, D:{x:1,y:0}
    };
    if (keys[event.key]) {
      event.preventDefault();
      setDirection(keys[event.key]);
    }
  }

  document.addEventListener("keydown", handleKey);
  root.querySelectorAll(".snake-controls button").forEach(button => {
    button.addEventListener("click", () => {
      const map = {ArrowUp:{x:0,y:-1},ArrowDown:{x:0,y:1},ArrowLeft:{x:-1,y:0},ArrowRight:{x:1,y:0}};
      setDirection(map[button.dataset.dir]);
    });
  });
  const timer = setInterval(step, 120);
  draw();
  gameCleanup = () => {
    clearInterval(timer);
    document.removeEventListener("keydown", handleKey);
  };
}

function openGame(game) {
  if (gameCleanup) gameCleanup();
  document.querySelector("#dialogCategory").textContent = `${game.tag} / Local arcade`;
  document.querySelector("#dialogTitle").textContent = game.title;
  const root = document.querySelector("#localGame");
  if (game.engine === "ttt") setUpTicTacToe(root);
  else if (game.engine === "memory") setUpMemoryGame(root);
  else if (game.engine === "snake") setUpSnake(root);
  else if (game.engine === "match") setUpMatchGame(root);
  else setUpReactionGame(root);
  dialog.showModal();
}

renderSources();
renderGames(games);

document.querySelector("#chips").addEventListener("click", event => {
  const chip = event.target.closest(".chip");
  if (!chip) return;
  document.querySelectorAll(".chip").forEach(item => item.classList.remove("active"));
  chip.classList.add("active");
  activeFilter = chip.dataset.filter;
  applyFilters();
});

searchInput.addEventListener("input", applyFilters);
document.addEventListener("keydown", event => {
  if (event.key === "/" && document.activeElement !== searchInput) {
    event.preventDefault();
    searchInput.focus();
  }
});

gameGrid.addEventListener("click", event => {
  const card = event.target.closest(".game-card");
  if (card) openGame(games[Number(card.dataset.index)]);
});
gameGrid.addEventListener("keydown", event => {
  if ((event.key === "Enter" || event.key === " ") && event.target.closest(".game-card")) {
    event.preventDefault();
    openGame(games[Number(event.target.closest(".game-card").dataset.index)]);
  }
});

document.querySelector("#dialogClose").addEventListener("click", () => dialog.close());
dialog.addEventListener("close", () => {
  if (gameCleanup) gameCleanup();
  gameCleanup = null;
  document.querySelector("#localGame").innerHTML = "";
});
dialog.addEventListener("click", event => {
  if (event.target === dialog) dialog.close();
});

document.querySelector("#sourceGrid").addEventListener("click", event => {
  const card = event.target.closest(".source-card");
  if (!card) return;
  activeFilter = card.dataset.filter;
  document.querySelectorAll(".chip").forEach(chip => {
    chip.classList.toggle("active", chip.dataset.filter === activeFilter);
  });
  applyFilters();
  document.querySelector("#arcade").scrollIntoView({ behavior: "smooth" });
});

document.querySelector("#randomButton").addEventListener("click", () => {
  openGame(games[Math.floor(Math.random() * games.length)]);
});

document.querySelector("#viewAllButton").addEventListener("click", event => {
  gameGrid.classList.toggle("expanded");
  event.currentTarget.innerHTML = gameGrid.classList.contains("expanded")
    ? `Show less <span>↑</span>`
    : `View all <span>→</span>`;
});

document.querySelector("#themeButton").addEventListener("click", () => {
  document.body.classList.toggle("light");
});
