const games = [
  { title: "Neon Drift", category: "racing", tag: "Racing", cover: "linear-gradient(135deg,#7758ff,#ff70ac)", mark: "N", url: "https://games-site.github.io" },
  { title: "Block Puzzle", category: "puzzle", tag: "Puzzle", cover: "linear-gradient(135deg,#ffc75f,#ff725f)", mark: "B", url: "https://githubgames.gitlab.io" },
  { title: "Galaxy Jump", category: "arcade", tag: "Arcade", cover: "linear-gradient(135deg,#3ebed7,#4749a8)", mark: "G", url: "https://html-online-game.github.io" },
  { title: "City Racer", category: "racing", tag: "Racing", cover: "linear-gradient(135deg,#6cce87,#d9ed65)", mark: "C", url: "https://git-hubgames.bitbucket.io" },
  { title: "Tic Tac Toe", category: "classic", tag: "Classic", cover: "linear-gradient(135deg,#ff8065,#7b5cff)", mark: "X", url: "https://githubio-games.gitlab.io" },
  { title: "Brick Breaker", category: "classic", tag: "Classic", cover: "linear-gradient(135deg,#4bc8d8,#1d4e89)", mark: "B", url: "https://games-site.github.io" },
  { title: "Snake Dash", category: "arcade", tag: "Arcade", cover: "linear-gradient(135deg,#bded64,#62b886)", mark: "S", url: "https://git-hubgames.bitbucket.io" },
  { title: "Memory Grid", category: "puzzle", tag: "Puzzle", cover: "linear-gradient(135deg,#f5a4cb,#7f75dc)", mark: "M", url: "https://githubgames.gitlab.io" }
];

const sources = [
  { name: "Games Site", host: "GitHub Pages", url: "https://games-site.github.io", mark: "GS", color: "#6f61dc" },
  { name: "Git-Hub Games", host: "Bitbucket Pages", url: "https://git-hubgames.bitbucket.io", mark: "GH", color: "#315dcb" },
  { name: "GitHub Games", host: "GitLab Pages", url: "https://githubgames.gitlab.io", mark: "GG", color: "#e06a50" },
  { name: "HTML Online Game", host: "GitHub Pages", url: "https://html-online-game.github.io", mark: "HG", color: "#50a98d" },
  { name: "GitHub.io Games", host: "GitLab Pages", url: "https://githubio-games.gitlab.io", mark: "IO", color: "#b36baf" }
];

const gameGrid = document.querySelector("#gameGrid");
const dialog = document.querySelector("#gameDialog");
const gameFrame = document.querySelector("#gameFrame");
const searchInput = document.querySelector("#searchInput");
let activeFilter = "all";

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
    <a class="source-card" href="${source.url}" target="_blank" rel="noopener noreferrer">
      <span class="source-icon" style="--source:${source.color}">${source.mark}</span>
      <div><h3>${source.name}</h3><p>${source.host}</p></div>
      <span class="source-arrow">↗</span>
    </a>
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

function openGame(game) {
  document.querySelector("#dialogCategory").textContent = `${game.tag} / Source collection`;
  document.querySelector("#dialogTitle").textContent = game.title;
  gameFrame.src = game.url;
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
dialog.addEventListener("close", () => { gameFrame.src = "about:blank"; });
dialog.addEventListener("click", event => {
  if (event.target === dialog) dialog.close();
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
