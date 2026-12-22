const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const hudLevel = document.getElementById("hud-level");
const hudTrees = document.getElementById("hud-trees");
const hudWater = document.getElementById("hud-water");
const hudTime = document.getElementById("hud-time");
const hudScore = document.getElementById("hud-score");
const healthBarFill = document.getElementById("health-bar-fill");
const healthPercent = document.getElementById("health-percent");

const overlay = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlay-title");
const overlaySubtitle = document.getElementById("overlay-subtitle");
const overlayDesc = document.getElementById("overlay-desc");
const levelSelect = document.getElementById("level-select");
const btnPrimary = document.getElementById("btn-primary");
const btnSecondary = document.getElementById("btn-secondary");
const btnRestart = document.getElementById("btn-restart");

const LEVELS = [
  {
    name: "Level 1: Peaceful Glade",
    subtitle: "Training layout: restore water and plant trees with no time pressure.",
    timeLimit: null,
    drainRate: 0,
    treeCount: 3,
    waterCount: 2,
    blockerCount: 0,
    blockerSpeed: 0
  },
  {
    name: "Level 2: Moving Blockers",
    subtitle: "Watch out for moving blockers and a tight timer!",
    timeLimit: 40,
    drainRate: 2.2,
    treeCount: 4,
    waterCount: 2,
    blockerCount: 2,
    blockerSpeed: 130
  },
  {
    name: "Level 3: Dry Riverbed",
    subtitle: "More dry ponds and faster blockers.",
    timeLimit: 42,
    drainRate: 2.8,
    treeCount: 4,
    waterCount: 3,
    blockerCount: 3,
    blockerSpeed: 150
  },
  {
    name: "Level 4: Burning Woods",
    subtitle: "Forest health drops fast. Keep moving!",
    timeLimit: 45,
    drainRate: 3.4,
    treeCount: 5,
    waterCount: 3,
    blockerCount: 4,
    blockerSpeed: 165
  },
  {
    name: "Level 5: Storm Valley",
    subtitle: "Five blockers patrol the valley. Stay sharp!",
    timeLimit: 45,
    drainRate: 4.0,
    treeCount: 6,
    waterCount: 4,
    blockerCount: 5,
    blockerSpeed: 180
  },
  {
    name: "Level 6: Heart of the Forest",
    subtitle: "Final challenge! Save the entire forest before time runs out!",
    timeLimit: 50,
    drainRate: 4.5,
    treeCount: 7,
    waterCount: 4,
    blockerCount: 6,
    blockerSpeed: 195
  }
];

const keys = {};
let currentLevelIndex = 0;
let totalScore = 0;
let gameState = "menu"; // menu | playing | won | lost
let lastTime = 0;

let player = null;
let trees = [];
let waters = [];
let blockers = [];
let forestHealth = 100;
let timeLeft = null;

window.addEventListener("keydown", (e) => {
  keys[e.key.toLowerCase()] = true;
});

window.addEventListener("keyup", (e) => {
  keys[e.key.toLowerCase()] = false;
});

function buildLevelSelect() {
  levelSelect.innerHTML = "";
  LEVELS.forEach((_, idx) => {
    const btn = document.createElement("button");
    btn.className = "level-btn" + (idx === currentLevelIndex ? " active" : "");
    btn.textContent = idx + 1;
    btn.onclick = () => {
      currentLevelIndex = idx;
      buildLevelSelect();
    };
    levelSelect.appendChild(btn);
  });
}

function spawnSpots(count, radius, avoidList) {
  const result = [];
  const margin = 65;
  let attempts = 0;
  while (result.length < count && attempts < 300) {
    attempts++;
    const x = margin + Math.random() * (canvas.width - margin * 2);
    const y = margin + Math.random() * (canvas.height - margin * 2);
    const nearPlayer = Math.hypot(x - 70, y - canvas.height / 2) < 85;
    const nearSelf = result.some((s) => Math.hypot(s.x - x, s.y - y) < 85);
    const nearOther = avoidList.some((s) => Math.hypot(s.x - x, s.y - y) < 85);
    if (!nearPlayer && !nearSelf && !nearOther) {
      result.push({ x, y, r: radius, done: false });
    }
  }
  return result;
}

function spawnBlockers(count, speed) {
  const result = [];
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI / 4) + (i * Math.PI) / 3;
    result.push({
      x: 220 + (i % 3) * 180,
      y: 100 + Math.floor(i / 3) * 260,
      r: 18,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed
    });
  }
  return result;
}

function startLevel(index) {
  currentLevelIndex = index;
  const lvl = LEVELS[currentLevelIndex];

  player = {
    x: 65,
    y: canvas.height / 2,
    r: 15,
    speed: 235
  };

  waters = spawnSpots(lvl.waterCount, 20, []);
  trees = spawnSpots(lvl.treeCount, 17, waters);
  blockers = spawnBlockers(lvl.blockerCount, lvl.blockerSpeed);

  forestHealth = 100;
  timeLeft = lvl.timeLimit;
  gameState = "playing";

  overlay.classList.add("hidden");
  updateHUD();
}

function showOverlay(type) {
  overlay.classList.remove("hidden");
  levelSelect.classList.add("hidden");
  btnSecondary.classList.add("hidden");

  if (type === "menu") {
    overlayTitle.textContent = "Forest Guardian";
    overlaySubtitle.textContent = "Protect a forest by restoring water and planting trees.";
    overlayDesc.innerHTML =
      "Use <strong>Arrow Keys</strong> or <strong>WASD</strong> to move.<br>" +
      "Touch <strong>Dry Ponds</strong> (blue) to restore water.<br>" +
      "Touch <strong>Empty Soil</strong> (brown) to plant trees!";
    levelSelect.classList.remove("hidden");
    buildLevelSelect();
    btnPrimary.textContent = "Start Game";
    btnPrimary.onclick = () => startLevel(currentLevelIndex);
  } else if (type === "won") {
    const isLast = currentLevelIndex === LEVELS.length - 1;
    overlayTitle.textContent = isLast ? "Forest Saved!" : "Level Clear!";
    overlaySubtitle.textContent = isLast
      ? "You protected the entire forest!"
      : `${LEVELS[currentLevelIndex].name} complete!`;
    overlayDesc.textContent = `Current Score: ${totalScore}`;
    btnPrimary.textContent = isLast ? "Play Again" : "Next Level";
    btnPrimary.onclick = () => {
      if (isLast) {
        totalScore = 0;
        startLevel(0);
      } else {
        startLevel(currentLevelIndex + 1);
      }
    };
    btnSecondary.classList.remove("hidden");
    btnSecondary.textContent = "Menu";
    btnSecondary.onclick = () => showOverlay("menu");
  } else if (type === "lost") {
    overlayTitle.textContent = "Forest Lost!";
    overlaySubtitle.textContent = "A blocker hit you or time ran out.";
    overlayDesc.textContent = `Score: ${totalScore} — Try again!`;
    btnPrimary.textContent = "Retry Level";
    btnPrimary.onclick = () => startLevel(currentLevelIndex);
    btnSecondary.classList.remove("hidden");
    btnSecondary.textContent = "Menu";
    btnSecondary.onclick = () => showOverlay("menu");
  }
}

function updateHUD() {
  const planted = trees.filter((t) => t.done).length;
  const watered = waters.filter((w) => w.done).length;
  hudLevel.textContent = `${currentLevelIndex + 1} / ${LEVELS.length}`;
  hudTrees.textContent = `${planted} / ${trees.length}`;
  hudWater.textContent = `${watered} / ${waters.length}`;
  hudTime.textContent = timeLeft === null ? "--" : `${Math.ceil(timeLeft)}s`;
  hudScore.textContent = totalScore;

  const pct = Math.max(0, Math.min(100, Math.round(forestHealth)));
  healthBarFill.style.width = `${pct}%`;
  healthPercent.textContent = `${pct}%`;
  if (pct < 30) {
    healthBarFill.style.background = "linear-gradient(90deg, #dc2626, #f87171)";
  } else {
    healthBarFill.style.background = "linear-gradient(90deg, #16a34a, #4ade80)";
  }
}

function update(dt) {
  if (gameState !== "playing") return;

  const lvl = LEVELS[currentLevelIndex];

  // Player movement
  let mx = 0;
  let my = 0;
  if (keys["arrowup"] || keys["w"]) my -= 1;
  if (keys["arrowdown"] || keys["s"]) my += 1;
  if (keys["arrowleft"] || keys["a"]) mx -= 1;
  if (keys["arrowright"] || keys["d"]) mx += 1;

  if (mx !== 0 || my !== 0) {
    const len = Math.hypot(mx, my);
    player.x += (mx / len) * player.speed * dt;
    player.y += (my / len) * player.speed * dt;
    player.x = Math.max(player.r + 8, Math.min(canvas.width - player.r - 8, player.x));
    player.y = Math.max(player.r + 8, Math.min(canvas.height - player.r - 8, player.y));
  }

  // Restore water
  for (const w of waters) {
    if (!w.done && Math.hypot(player.x - w.x, player.y - w.y) < player.r + w.r) {
      w.done = true;
      forestHealth = Math.min(100, forestHealth + 15);
      totalScore += 150;
    }
  }

  // Plant trees
  for (const t of trees) {
    if (!t.done && Math.hypot(player.x - t.x, player.y - t.y) < player.r + t.r) {
      t.done = true;
      forestHealth = Math.min(100, forestHealth + 12);
      totalScore += 120;
    }
  }

  // Moving blockers
  for (const b of blockers) {
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if (b.x < b.r + 8 || b.x > canvas.width - b.r - 8) {
      b.x = Math.max(b.r + 8, Math.min(canvas.width - b.r - 8, b.x));
      b.vx *= -1;
    }
    if (b.y < b.r + 8 || b.y > canvas.height - b.r - 8) {
      b.y = Math.max(b.r + 8, Math.min(canvas.height - b.r - 8, b.y));
      b.vy *= -1;
    }

    if (Math.hypot(b.x - player.x, b.y - player.y) < b.r + player.r - 2) {
      gameState = "lost";
      showOverlay("lost");
      return;
    }
  }

  // Forest health & timer
  if (lvl.drainRate > 0) {
    forestHealth -= lvl.drainRate * dt;
  }
  if (timeLeft !== null) {
    timeLeft -= dt;
  }

  if (forestHealth <= 0 || (timeLeft !== null && timeLeft <= 0)) {
    forestHealth = Math.max(0, forestHealth);
    if (timeLeft !== null) timeLeft = Math.max(0, timeLeft);
    gameState = "lost";
    updateHUD();
    showOverlay("lost");
    return;
  }

  const allTrees = trees.every((t) => t.done);
  const allWaters = waters.every((w) => w.done);
  if (allTrees && allWaters) {
    totalScore += timeLeft !== null ? Math.round(timeLeft * 15) : 200;
    gameState = "won";
    updateHUD();
    showOverlay("won");
    return;
  }

  updateHUD();
}

function draw() {
  // Forest ground
  ctx.fillStyle = "#0b1f13";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle grid
  ctx.strokeStyle = "#13301f";
  ctx.lineWidth = 1;
  for (let x = 0; x < canvas.width; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }
  for (let y = 0; y < canvas.height; y += 40) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }

  // Water spots
  for (const w of waters) {
    ctx.fillStyle = w.done ? "#38bdf8" : "#334155";
    ctx.beginPath();
    ctx.arc(w.x, w.y, w.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = w.done ? "#bae6fd" : "#64748b";
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  // Tree spots
  for (const t of trees) {
    if (t.done) {
      ctx.fillStyle = "#22c55e";
      ctx.beginPath();
      ctx.arc(t.x, t.y, t.r + 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#bbf7d0";
      ctx.lineWidth = 2;
      ctx.stroke();
    } else {
      ctx.fillStyle = "#78350f";
      ctx.beginPath();
      ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#b45309";
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  // Blockers
  for (const b of blockers) {
    ctx.fillStyle = "#ef4444";
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#fecaca";
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // Player (Forest Guardian)
  if (player) {
    ctx.fillStyle = "#facc15";
    ctx.beginPath();
    ctx.arc(player.x, player.y, player.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#fef08a";
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

function gameLoop(timestamp) {
  const dt = Math.min(0.05, (timestamp - lastTime) / 1000 || 0);
  lastTime = timestamp;

  update(dt);
  draw();
  requestAnimationFrame(gameLoop);
}

btnRestart.onclick = () => startLevel(currentLevelIndex);

showOverlay("menu");
requestAnimationFrame(gameLoop);
