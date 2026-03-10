// Diablo 2 Runeword Finder - App Logic
"use strict";

const FX = "https://diablo2.wiki.fextralife.com/file/Diablo-2/";

// Representative item images per type (fextralife wiki, verified accessible)
const TYPE_IMAGES = {
  "Swords":          FX + "bastard_sword_weapons_diablo_2_wiki_guide_196px.png",
  "Axes":            FX + "double_axe_weapons_diablo_2_resurrected_wiki_guide_75px.png",
  "Hammers":         FX + "war_hammer_weapons_diablo_2_wiki_guide_125px.png",
  "Maces":           FX + "mace_weapon_diablo_2_resurrected_wiki_guide_125px.png",
  "Clubs":           FX + "spiked_club_weapons_diablo_2_wiki_guide196px.png",
  "Polearms":        FX + "athenas_wrath_polearms_weapons_diablo_2_resurrected_wiki_guide_196px.png",
  "Scythes":         FX + "athenas_wrath_polearms_weapons_diablo_2_resurrected_wiki_guide_196px.png",
  "Daggers":         FX + "dagger_weapons_diablo_2_resurrected_wiki_guide.png",
  "Claws":           FX + "claws_diablo_2_wiki_guide_196px.png",
  "Bows":            FX + "stag_bow_weapons_diablo_2_resurrected_wiki_guide_125px.png",
  "Crossbows":       FX + "light_crossbow_weapons_diablo_2_resurrected_wiki_guide.png",
  "Staves":          FX + "lazarus_spire_diablo_2_wiki_guide_125px.png",
  "Wands":           FX + "yew_wand_diablo_2_wiki_guide_125px.png",
  "Scepters":        FX + "war_scepter_weapons_diablo_2_resurrected_wiki_guide_196xp.png",
  "Helms":           FX + "ondals_almighty_helm_armor_diablo2_wiki_guide_196px.png",
  "Body Armors":     FX + "ring_mail_armor_diablo2_wiki_guide_196px.png",
  "Shields":         FX + "buckler_shields_diablo2_wiki_guide_196px.png",
  "Paladin Shields": FX + "buckler_shields_diablo2_wiki_guide_196px.png",
};

// Emoji fallback icons for type chips
const TYPE_ICONS = {
  "Swords": "⚔", "Axes": "🪓", "Hammers": "🔨", "Maces": "🏏",
  "Clubs": "🪵", "Polearms": "⛏", "Daggers": "🗡", "Claws": "✦",
  "Scythes": "☽", "Bows": "🏹", "Crossbows": "🏹", "Staves": "🪄",
  "Wands": "✨", "Scepters": "⚗", "Body Armors": "🧥", "Helms": "⛑",
  "Shields": "🛡", "Paladin Shields": "🛡", "Weapons": "⚔",
  "Melee Weapons": "⚔", "Missile Weapons": "🏹",
};

// --- State ---
const state = {
  selectedRunes: new Set(),
  filterType: "All",
  filterSockets: "",
  filterName: "",
  showAll: false,
  hideLadder: false,
  sortBy: "name",
};

// --- DOM References ---
const runeGridT1    = document.getElementById("rune-grid-tier1");
const runeGridT2    = document.getElementById("rune-grid-tier2");
const runeGridT3    = document.getElementById("rune-grid-tier3");
const runeCountEl   = document.getElementById("rune-count");
const btnClear      = document.getElementById("btn-clear-runes");
const btnSelectAll  = document.getElementById("btn-select-all-runes");
const btnTier1      = document.getElementById("btn-select-tier1");
const btnTier2      = document.getElementById("btn-select-tier2");
const btnTier3      = document.getElementById("btn-select-tier3");
const filterTypeEl  = document.getElementById("filter-type");
const filterSocksEl = document.getElementById("filter-sockets");
const filterNameEl  = document.getElementById("filter-name");
const filterShowAll = document.getElementById("filter-show-all");
const filterHideLad = document.getElementById("filter-hide-ladder");
const resultsGrid   = document.getElementById("results-grid");
const resultsCount  = document.getElementById("results-count");
const sortBtns      = document.querySelectorAll(".sort-btn");

// --- Init ---
function init() {
  loadFromStorage();
  buildRuneGrids();
  populateTypeDropdown();
  wireEvents();
  render();
}

// --- LocalStorage ---
function loadFromStorage() {
  try {
    const saved = localStorage.getItem("d2rw-selected-runes");
    if (saved) JSON.parse(saved).forEach(n => state.selectedRunes.add(n));
    const savedSort = localStorage.getItem("d2rw-sort");
    if (savedSort) state.sortBy = savedSort;
    const savedHide = localStorage.getItem("d2rw-hide-ladder");
    if (savedHide) state.hideLadder = savedHide === "true";
  } catch(e) {}
}

function saveToStorage() {
  try {
    localStorage.setItem("d2rw-selected-runes", JSON.stringify([...state.selectedRunes]));
    localStorage.setItem("d2rw-sort", state.sortBy);
    localStorage.setItem("d2rw-hide-ladder", String(state.hideLadder));
  } catch(e) {}
}

// --- Build Rune Grids ---
function buildRuneGrids() {
  const grids = { 1: runeGridT1, 2: runeGridT2, 3: runeGridT3 };
  RUNES.forEach(rune => {
    const btn = document.createElement("button");
    btn.className = `rune-btn tier-${rune.tier}`;
    btn.dataset.rune = rune.name;
    btn.textContent = rune.name;
    btn.type = "button";
    btn.setAttribute("aria-pressed", "false");
    if (state.selectedRunes.has(rune.name)) {
      btn.classList.add("selected");
      btn.setAttribute("aria-pressed", "true");
    }
    btn.addEventListener("click", () => toggleRune(rune.name, btn));
    grids[rune.tier].appendChild(btn);
  });
  updateRuneCount();
}

function toggleRune(name, btn) {
  if (state.selectedRunes.has(name)) {
    state.selectedRunes.delete(name);
    btn.classList.remove("selected");
    btn.setAttribute("aria-pressed", "false");
  } else {
    state.selectedRunes.add(name);
    btn.classList.add("selected");
    btn.setAttribute("aria-pressed", "true");
  }
  updateRuneCount();
  saveToStorage();
  render();
}

function selectTier(tier) {
  RUNES.filter(r => r.tier === tier).forEach(rune => state.selectedRunes.add(rune.name));
  document.querySelectorAll(`.rune-btn.tier-${tier}`).forEach(b => {
    b.classList.add("selected");
    b.setAttribute("aria-pressed", "true");
  });
  updateRuneCount();
  saveToStorage();
  render();
}

function updateRuneCount() {
  runeCountEl.textContent = state.selectedRunes.size;
}

// --- Populate Dropdowns ---
function populateTypeDropdown() {
  ITEM_TYPES.forEach(type => {
    const opt = document.createElement("option");
    opt.value = type;
    opt.textContent = (TYPE_ICONS[type] ? TYPE_ICONS[type] + " " : "") + type;
    filterTypeEl.appendChild(opt);
  });
}

// --- Event Wiring ---
function wireEvents() {
  btnClear.addEventListener("click", () => {
    state.selectedRunes.clear();
    document.querySelectorAll(".rune-btn.selected").forEach(b => {
      b.classList.remove("selected");
      b.setAttribute("aria-pressed", "false");
    });
    updateRuneCount();
    saveToStorage();
    render();
  });

  btnSelectAll.addEventListener("click", () => {
    RUNES.forEach(r => state.selectedRunes.add(r.name));
    document.querySelectorAll(".rune-btn").forEach(b => {
      b.classList.add("selected");
      b.setAttribute("aria-pressed", "true");
    });
    updateRuneCount();
    saveToStorage();
    render();
  });

  btnTier1.addEventListener("click", () => selectTier(1));
  btnTier2.addEventListener("click", () => selectTier(2));
  btnTier3.addEventListener("click", () => selectTier(3));

  filterTypeEl.addEventListener("change",  () => { state.filterType    = filterTypeEl.value;        render(); });
  filterSocksEl.addEventListener("change", () => { state.filterSockets = filterSocksEl.value;       render(); });
  filterNameEl.addEventListener("input",   () => { state.filterName    = filterNameEl.value.trim(); render(); });
  filterShowAll.addEventListener("change", () => { state.showAll       = filterShowAll.checked;     render(); });
  filterHideLad.addEventListener("change", () => {
    state.hideLadder = filterHideLad.checked;
    saveToStorage();
    render();
  });

  filterHideLad.checked = state.hideLadder;

  sortBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      sortBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      state.sortBy = btn.dataset.sort;
      saveToStorage();
      render();
    });
    if (btn.dataset.sort === state.sortBy) {
      sortBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
    }
  });
}

// --- Type Matching ---
function runewordMatchesType(rw, type) {
  if (type === "All") return true;
  const expanded = TYPE_HIERARCHY[type] || [type];
  return rw.types.some(t => expanded.includes(t));
}

// --- Can Make ---
function canMake(rw) {
  if (state.selectedRunes.size === 0) return false;
  const needed = {};
  rw.runes.forEach(r => { needed[r] = (needed[r] || 0) + 1; });
  return Object.keys(needed).every(r => state.selectedRunes.has(r));
}

// --- Filter & Sort ---
function filterRunewords() {
  let results = [...RUNEWORDS];

  if (state.filterType !== "All")
    results = results.filter(rw => runewordMatchesType(rw, state.filterType));
  if (state.filterSockets !== "")
    results = results.filter(rw => rw.sockets === parseInt(state.filterSockets, 10));
  if (state.filterName)
    results = results.filter(rw => rw.name.toLowerCase().includes(state.filterName.toLowerCase()));
  if (state.hideLadder)
    results = results.filter(rw => !rw.ladder);
  if (!state.showAll && state.selectedRunes.size > 0)
    results = results.filter(rw => canMake(rw));

  results.sort((a, b) => {
    if (state.sortBy === "level")   return a.level - b.level;
    if (state.sortBy === "sockets") return a.sockets - b.sockets;
    return a.name.localeCompare(b.name);
  });

  return results;
}

// --- Pick a representative image for a runeword (first type that has one) ---
function getItemImage(rw) {
  for (const t of rw.types) {
    if (TYPE_IMAGES[t]) return TYPE_IMAGES[t];
  }
  return null;
}

// --- Render ---
function render() {
  const results = filterRunewords();
  resultsCount.textContent = `Showing ${results.length} of ${RUNEWORDS.length} runewords`;
  resultsGrid.innerHTML = "";

  if (results.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.innerHTML = `<h3>No runewords found</h3><p>Try adjusting your filters or selecting different runes.</p>`;
    resultsGrid.appendChild(empty);
    return;
  }

  const frag = document.createDocumentFragment();
  results.forEach(rw => frag.appendChild(buildCard(rw)));
  resultsGrid.appendChild(frag);
}

function buildCard(rw) {
  const makeable   = canMake(rw);
  const hasRunes   = state.selectedRunes.size > 0;
  const showingAll = state.showAll;

  const neededCount = {};
  rw.runes.forEach(r => { neededCount[r] = (neededCount[r] || 0) + 1; });
  const missingRunes = Object.keys(neededCount).filter(r => !state.selectedRunes.has(r));

  const card = document.createElement("div");
  card.className = "rw-card" + (makeable ? " can-make" : "");

  // ---- Header ----
  const header = document.createElement("div");
  header.className = "rw-card-header";

  // Item image
  const imgUrl = getItemImage(rw);
  if (imgUrl) {
    const imgWrap = document.createElement("div");
    imgWrap.className = "rw-item-img";
    const img = document.createElement("img");
    img.src = imgUrl;
    img.alt = rw.types[0] || "";
    img.loading = "lazy";
    img.onerror = function() { this.parentElement.style.display = "none"; };
    imgWrap.appendChild(img);
    header.appendChild(imgWrap);
  }

  // Header text
  const headerText = document.createElement("div");
  headerText.className = "rw-header-text";

  const nameRow = document.createElement("div");
  nameRow.style.cssText = "display:flex;align-items:center;gap:0.5rem;flex-wrap:wrap;";
  const nameEl = document.createElement("span");
  nameEl.className = "rw-name";
  nameEl.textContent = rw.name;
  nameRow.appendChild(nameEl);
  if (makeable && hasRunes) {
    const badge = document.createElement("span");
    badge.className = "rw-can-make-badge";
    badge.textContent = "Can Make";
    nameRow.appendChild(badge);
  }

  const meta = document.createElement("div");
  meta.className = "rw-meta";
  meta.innerHTML = `<span class="rw-meta-item">Lvl <span>${rw.level}</span></span>
    <span class="rw-meta-item"><span>${rw.sockets}</span>-socket</span>`;

  const badges = document.createElement("div");
  badges.className = "rw-badges";
  if (rw.ladder) {
    const lb = document.createElement("span");
    lb.className = "badge badge-ladder";
    lb.textContent = "Ladder";
    badges.appendChild(lb);
  }
  const vb = document.createElement("span");
  vb.className = "badge badge-version";
  vb.textContent = `v${rw.version}`;
  badges.appendChild(vb);

  headerText.appendChild(nameRow);
  headerText.appendChild(meta);
  headerText.appendChild(badges);
  header.appendChild(headerText);

  // ---- Body ----
  const body = document.createElement("div");
  body.className = "rw-card-body";

  // Rune chips
  const runesRow = document.createElement("div");
  runesRow.className = "rw-runes";
  rw.runes.forEach((runeName, i) => {
    if (i > 0) {
      const arr = document.createElement("span");
      arr.className = "rune-arrow";
      arr.textContent = "→";
      runesRow.appendChild(arr);
    }
    const chip = document.createElement("span");
    let cls = "neutral";
    if (hasRunes && !showingAll) cls = state.selectedRunes.has(runeName) ? "owned" : "missing";
    chip.className = `rune-chip ${cls}`;
    chip.textContent = runeName;
    runesRow.appendChild(chip);
  });
  body.appendChild(runesRow);

  // Type chips
  const typesRow = document.createElement("div");
  typesRow.className = "rw-types";
  rw.types.forEach(type => {
    const chip = document.createElement("span");
    chip.className = "type-chip";
    chip.dataset.type = type;
    const icon = TYPE_ICONS[type] || "◆";
    chip.innerHTML = `<span class="type-icon">${icon}</span>${type}`;
    typesRow.appendChild(chip);
  });
  body.appendChild(typesRow);

  // Stats
  const statsList = document.createElement("ul");
  statsList.className = "rw-stats";
  rw.stats.forEach(stat => {
    const li = document.createElement("li");
    li.textContent = stat;
    statsList.appendChild(li);
  });
  body.appendChild(statsList);

  // Missing runes note
  if (hasRunes && !makeable && !showingAll && missingRunes.length > 0) {
    const note = document.createElement("div");
    note.className = "rw-missing";
    note.textContent = `Missing: ${missingRunes.join(", ")}`;
    body.appendChild(note);
  }

  // Duplicate rune note
  const dupeRunes = Object.entries(neededCount).filter(([, n]) => n > 1);
  if (dupeRunes.length > 0 && makeable) {
    const note = document.createElement("div");
    note.className = "rw-missing";
    note.style.color = "var(--craft-orange)";
    note.textContent = `Note: requires ${dupeRunes.map(([r, n]) => `${n}× ${r}`).join(", ")}`;
    body.appendChild(note);
  }

  card.appendChild(header);
  card.appendChild(body);
  return card;
}

init();
