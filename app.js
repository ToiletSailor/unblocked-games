let allGames = [];

const gamesGrid = document.getElementById("gamesGrid");
const featuredBanner = document.getElementById("featuredBanner");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");

const playerModal = document.getElementById("playerModal");
const modalTitle = document.getElementById("modalTitle");
const gameFrame = document.getElementById("gameFrame");
const closeModalBtn = document.getElementById("closeModalBtn");
const fullscreenBtn = document.getElementById("fullscreenBtn");

// Load games from JSON
async function init() {
  try {
    const response = await fetch("games.json");
    if (!response.ok) throw new Error("Failed to load games.json");
    allGames = await response.json();

    populateCategories(allGames);
    renderFeatured(allGames);
    renderGames(allGames);
  } catch (error) {
    gamesGrid.innerHTML = `<p style="color:#ef4444;">Error loading games. Make sure you are running this site on a local server (e.g., Live Server or python -m http.server).</p>`;
    console.error(error);
  }
}

// Populate category filter options
function populateCategories(games) {
  const categories = [...new Set(games.map((g) => g.category))];
  categories.forEach((cat) => {
    const option = document.createElement("option");
    option.value = cat;
    option.textContent = cat;
    categoryFilter.appendChild(option);
  });
}

// Spotlight Krillion Unlimited at the top
function renderFeatured(games) {
  const featured = games.find((g) => g.id === "krillion-unlimited") || games[0];
  if (!featured) return;

  featuredBanner.innerHTML = `
    <div class="featured-info">
      <span class="badge">Featured Game</span>
      <h1>${featured.thumbnail} ${featured.title}</h1>
      <p>${featured.description}</p>
    </div>
    <button class="btn" id="playFeaturedBtn">▶ Play ${featured.title}</button>
  `;

  document
    .getElementById("playFeaturedBtn")
    .addEventListener("click", () => openGame(featured));
}

// Render game cards
function renderGames(games) {
  gamesGrid.innerHTML = "";

  if (games.length === 0) {
    gamesGrid.innerHTML = `<p style="color:#94a3b8;">No games match your search.</p>`;
    return;
  }

  games.forEach((game) => {
    const card = document.createElement("article");
    card.className = "game-card";
    card.innerHTML = `
      <div>
        <div class="card-icon">${game.thumbnail}</div>
        <span class="card-category">${game.category}</span>
        <h3>${game.title}</h3>
        <p>${game.description}</p>
      </div>
      <button class="btn play-btn">Play Now</button>
    `;

    card.querySelector(".play-btn").addEventListener("click", () => openGame(game));
    gamesGrid.appendChild(card);
  });
}

// Filter games by search text and category
function filterGames() {
  const query = searchInput.value.toLowerCase().trim();
  const selectedCategory = categoryFilter.value;

  const filtered = allGames.filter((game) => {
    const matchesSearch =
      game.title.toLowerCase().includes(query) ||
      game.description.toLowerCase().includes(query);
    const matchesCategory =
      selectedCategory === "All" || game.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  renderGames(filtered);
}

// Open game inside the iframe modal
function openGame(game) {
  modalTitle.textContent = game.title;
  gameFrame.src = game.iframeUrl;
  playerModal.classList.remove("hidden");
}

// Close modal and unload iframe to stop audio/background CPU usage
function closeGame() {
  playerModal.classList.add("hidden");
  gameFrame.src = "";
}

// Request fullscreen on the iframe
function toggleFullscreen() {
  if (gameFrame.requestFullscreen) {
    gameFrame.requestFullscreen();
  } else if (gameFrame.webkitRequestFullscreen) {
    gameFrame.webkitRequestFullscreen();
  }
}

// Event listeners
searchInput.addEventListener("input", filterGames);
categoryFilter.addEventListener("change", filterGames);
closeModalBtn.addEventListener("click", closeGame);
fullscreenBtn.addEventListener("click", toggleFullscreen);

// Close modal on Escape key
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !playerModal.classList.contains("hidden")) {
    closeGame();
  }
});

init();