const STORAGE_KEY = "achievement-tracker:v1";

const form = document.querySelector("#achievement-form");
const platformInput = document.querySelector("#platform");
const gameInput = document.querySelector("#game");
const titleInput = document.querySelector("#title");
const dateInput = document.querySelector("#date");
const notesInput = document.querySelector("#notes");

const filterPlatform = document.querySelector("#filter-platform");
const stats = document.querySelector("#stats");
const list = document.querySelector("#achievement-list");
const itemTemplate = document.querySelector("#achievement-item-template");

/** @type {Array<{id: string, platform: string, game: string, title: string, date: string, notes: string}>} */
let achievements = loadAchievements();

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const achievement = {
    id: crypto.randomUUID(),
    platform: platformInput.value,
    game: gameInput.value.trim(),
    title: titleInput.value.trim(),
    date: dateInput.value,
    notes: notesInput.value.trim()
  };

  achievements.unshift(achievement);
  persistAchievements();
  renderAchievements();
  form.reset();
});

filterPlatform.addEventListener("change", renderAchievements);

function loadAchievements() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return [];
  }

  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function persistAchievements() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(achievements));
}

function removeAchievement(id) {
  achievements = achievements.filter((item) => item.id !== id);
  persistAchievements();
  renderAchievements();
}

function renderAchievements() {
  const platformFilter = filterPlatform.value;
  const visible = achievements.filter((item) => {
    if (platformFilter === "All") {
      return true;
    }
    return item.platform === platformFilter;
  });

  stats.textContent = `Total: ${visible.length} achievement${visible.length === 1 ? "" : "s"} shown (${achievements.length} overall).`;
  list.innerHTML = "";

  for (const item of visible) {
    const node = itemTemplate.content.firstElementChild.cloneNode(true);
    node.querySelector(".title").textContent = `${item.title} • ${item.platform}`;
    node.querySelector(".meta").textContent = `${item.game} — unlocked ${item.date}`;
    node.querySelector(".notes").textContent = item.notes || "No notes.";
    node.querySelector(".delete").addEventListener("click", () => removeAchievement(item.id));
    list.append(node);
  }

  if (visible.length === 0) {
    const empty = document.createElement("li");
    empty.className = "achievement-item";
    empty.textContent = "No achievements yet. Add your first one above.";
    list.append(empty);
  }
}

renderAchievements();
