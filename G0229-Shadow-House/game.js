const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const hudLevel = document.getElementById("hud-level");
const hudLights = document.getElementById("hud-lights");
const hudTime = document.getElementById("hud-time");
const hudScore = document.getElementById("hud-score");
const powerBarFill = document.getElementById("power-bar-fill");
const powerPercent = document.getElementById("power-percent");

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
    name: "Level 1: Entry Hall",
    subtitle: "Learn the controls in a quiet room.",
    timeLimit: 45,
    drainRate: 3.2,
    lampCount: 3,
    ghostCount: 1,
    ghostSpeed: 70,
    shifting: false,
    walls: [
      { x: 220, y: 140, w: 24, h: 240 },
      { x: 550, y: 140, w: 24, h: 240 }
    ]
  },
  {
    name: "Level 2: Shifting Study",
    subtitle: "Walls shift! Keep all 4 lights active before time runs out.",
    timeLimit: 45,
    drainRate: 4.5,
    lampCount: 4,
    ghostCount: 1,
    ghostSpeed: 95,
    shifting: true,
    shiftInterval: 6,
    walls: [
      { x: 200, y: 100, w: 24, h: 160 },
      { x: 560, y: 260, w: 24, h: 160 },
      { x: 340, y: 240, w: 120, h: 24 }
    ],
    altWalls: [
      { x: 200, y: 260, w: 24, h: 160 },
      { x: 560, y: 100, w: 24, h: 160 },
      { x: 388, y: 160, w: 24, h: 200 }
    ]
  },
  {
    name: "Level 3: Cold Kitchen",
    subtitle: "Shadows move faster here. Stay sharp!",
    timeLimit: 50,
    drainRate: 5.2,
    lampCount: 4,
    ghostCount: 2,
    ghostSpeed: 105,
    shifting: false,
    walls: [
      { x: 160, y: 130, w: 180, h: 24 },
      { x: 460, y: 130, w: 180, h: 24 },
      { x: 160, y: 360, w: 180, h: 24 },
      { x: 460, y: 360, w: 180, h: 24 }
    ]
  },
  {
    name: "Level 4: Dark Library",
    subtitle: "Shelves shift every few seconds. Light 5 lamps!",
    timeLimit: 55,
    drainRate: 5.8,
    lampCount: 5,
    ghostCount: 2,
    ghostSpeed: 115,
    shifting: true,
    shiftInterval: 5,
    walls: [
      { x: 180, y: 90, w: 24, h: 150 },
      { x: 180, y: 290, w: 24, h: 150 },
      { x: 600, y: 90, w: 24, h: 150 },
      { x: 600, y: 290, w: 24, h: 150 },
      { x: 340, y: 245, w: 120, h: 24 }
    ],
    altWalls: [
      { x: 280, y: 120, w: 240, h: 24 },
      { x: 280, y: 370, w: 240, h: 24 },
      { x: 388, y: 180, w: 24, h: 160 }
    ]
  },
  {
    name: "Level 5: Attic Maze",
    subtitle: "Tight hallways and 2 fast shadows.",
    timeLimit: 55,
    drainRate: 6.4,
    lampCount: 5,
    ghostCount: 2,
    ghostSpeed: 130,
    shifting: true,
    shiftInterval: 5,
    walls: [
      { x: 150, y: 90, w: 24, h: 260 },
      { x: 300, y: 170, w: 24, h: 260 },
      { x: 460, y: 90, w: 24, h: 260 },
      { x: 620, y: 170, w: 24, h: 260 }
    ],
    altWalls: [
      { x: 150, y: 170, w: 24, h: 260 },
      { x: 300, y: 90, w: 24, h: 260 },
      { x: 460, y: 170, w: 24, h: 260 },
      { x: 620, y: 90, w: 24, h: 260 }
    ]
  },
  {
    name: "Level 6: Master's Room",
    subtitle: "Final challenge! Keep all 6 lights active!",
    timeLimit: 60,
    drainRate: 7.2,
    lampCount: 6,
    ghostCount: 3,
    ghostSpeed: 135,
    shifting: true,
    shiftInterval: 4.5,
    walls: [
      { x: 200, y: 110, w: 140, h: 24 },
      { x: 460, y: 110, w: 140, h: 24 },
      { x: 200, y: 380, w: 140, h: 24 },
      { x: 460, y: 380, w: 140, h: 24 },
      { x: 388, y: 190, w: 24, h: 140 }
    ],
    altWalls: [
      { x: 200, y: 110, w: 24, h: 140 },
      { x: 576, y: 110, w: 24, h: 140 },
      { x: 200, y: 270, w: 24, h: 140 },
      { x: 576, y: 270, w: 24, h: 140 },
      { x: 320, y: 248, w: 160, h: 24 }
    ]
  }
];

const keys = {};
let currentLevelIndex = 0;
let totalScore = 0;
let gameState = "menu"; // menu | playing | won | lost
let lastTime = 0;

let player = null;
let lamps = [];
let ghosts = [];
let walls = [];
let roomLight = 100;
let timeLeft = 45;
let shiftTimer = 0;
let useAltWalls = false;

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

function rectsOverlap(a, b) {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}

function circleRectOverlap(cx, cy, r, rect) {
  const closestX = Math.max(rect.x, Math.min(cx, rect.x + rect.w));
  const closestY = Math.max(rect.y, Math.min(cy, rect.y + rect.h));
  const dx = cx - closestX;
  const dy = cy - closestY;
  return dx * dx + dy * dy < r * r;
}

function spawnLamps(count, currentWalls) {
  const result = [];
  const margin = 65;
  let attempts = 0;
  while (result.length < count && attempts < 200) {
    attempts++;
    const x = margin + Math.random() * (canvas.width - margin * 2);
    const y = margin + Math.random() * (canvas.height - margin * 2);
    const tooCloseToPlayer = Math.hypot(x - 80, y - 260) < 90;
    const hitsWall = currentWalls.some((w) => circleRectOverlap(x, y, 26, w));
    const tooCloseToLamp = result.some((l) => Math.hypot(l.x - x, l.y - y) < 110);
    if (!tooCloseToPlayer && !hitsWall && !tooCloseToLamp) {
      result.push({
        x,
        y,
        r: 16,
        active: false,
        pulse: Math.random() * Math.PI * 2
      });
    }
  }
  return result;
}

function spawnGhosts(count, speed) {
  const result = [];
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    result.push({
      x: canvas.width - 100 - i * 80,
      y: 100 + i * 140,
      r: 16,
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
    r: 14,
    speed: 220
  };

  useAltWalls = false;
  walls = lvl.walls.map((w) => ({ ...w }));
  lamps = spawnLamps(lvl.lampCount, walls);
  ghosts = spawnGhosts(lvl.ghostCount, lvl.ghostSpeed);

  roomLight = 100;
  timeLeft = lvl.timeLimit;
  shiftTimer = lvl.shiftInterval || 0;
  gameState = "playing";

  overlay.classList.add("hidden");
  updateHUD();
}

function showOverlay(type) {
  overlay.classList.remove("hidden");
  levelSelect.classList.add("hidden");
  btnSecondary.classList.add("hidden");

  if (type === "menu") {
    overlayTitle.textContent = "Shadow House";
    overlaySubtitle.textContent = "Keep the lights active while exploring a haunted house.";
    overlayDesc.innerHTML =
      "Use <strong>Arrow Keys</strong> or <strong>WASD</strong> to move.<br>" +
      "Walk near unlit lamps to turn them ON.<br>" +
      "Light all lamps to win the level!";
    levelSelect.classList.remove("hidden");
    buildLevelSelect();
    btnPrimary.textContent = "Start Game";
    btnPrimary.onclick = () => startLevel(currentLevelIndex);
  } else if (type === "won") {
    const isLast = currentLevelIndex === LEVELS.length - 1;
    overlayTitle.textContent = isLast ? "You Escaped!" : "Level Clear!";
    overlaySubtitle.textContent = isLast
      ? "You kept all the lights on and survived Shadow House!"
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
    overlayTitle.textContent = "Darkness Wins!";
    overlaySubtitle.textContent = "The lights went out or a shadow caught you.";
    overlayDesc.textContent = `Score: ${totalScore} — Try again!`;
    btnPrimary.textContent = "Retry Level";
    btnPrimary.onclick = () => startLevel(currentLevelIndex);
    btnSecondary.classList.remove("hidden");
    btnSecondary.textContent = "Menu";
    btnSecondary.onclick = () => showOverlay("menu");
  }
}

function updateHUD() {
  const activeCount = lamps.filter((l) => l.active).length;
  hudLevel.textContent = `${currentLevelIndex + 1} / ${LEVELS.length}`;
  hudLights.textContent = `${activeCount} / ${lamps.length}`;
  hudTime.textContent = `${Math.ceil(timeLeft)}s`;
  hudScore.textContent = totalScore;

  const pct = Math.max(0, Math.min(100, Math.round(roomLight)));
  powerBarFill.style.width = `${pct}%`;
  powerPercent.textContent = `${pct}%`;
  if (pct < 30) {
    powerBarFill.style.background = "linear-gradient(90deg, #dc2626, #f87171)";
  } else {
    powerBarFill.style.background = "linear-gradient(90deg, #f59e0b, #fde047)";
  }
}

function moveWithWalls(entity, dx, dy) {
  entity.x += dx;
  entity.x = Math.max(entity.r + 8, Math.min(canvas.width - entity.r - 8, entity.x));
  for (const w of walls) {
    if (circleRectOverlap(entity.x, entity.y, entity.r, w)) {
      entity.x -= dx;
      break;
    }
  }

  entity.y += dy;
  entity.y = Math.max(entity.r + 8, Math.min(canvas.height - entity.r - 8, entity.y));
  for (const w of walls) {
    if (circleRectOverlap(entity.x, entity.y, entity.r, w)) {
      entity.y -= dy;
      break;
    }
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
    mx = (mx / len) * player.speed * dt;
    my = (my / len) * player.speed * dt;
    moveWithWalls(player, mx, my);
  }

  // Shifting walls
  if (lvl.shifting) {
    shiftTimer -= dt;
    if (shiftTimer <= 0) {
      shiftTimer = lvl.shiftInterval;
      useAltWalls = !useAltWalls;
      walls = (useAltWalls ? lvl.altWalls : lvl.walls).map((w) => ({ ...w }));
    }
  }

  // Lamps interaction
  for (const lamp of lamps) {
    lamp.pulse += dt * 4;
    if (!lamp.active && Math.hypot(player.x - lamp.x, player.y - lamp.y) < player.r + lamp.r + 8) {
      lamp.active = true;
      roomLight = Math.min(100, roomLight + 18);
      totalScore += 100;
    }
  }

  // Ghosts movement & collision
  for (const g of ghosts) {
    g.x += g.vx * dt;
    if (g.x < g.r + 8 || g.x > canvas.width - g.r - 8 || walls.some((w) => circleRectOverlap(g.x, g.y, g.r, w))) {
      g.x -= g.vx * dt;
      g.vx *= -1;
    }
    g.y += g.vy * dt;
    if (g.y < g.r + 8 || g.y > canvas.height - g.r - 8 || walls.some((w) => circleRectOverlap(g.x, g.y, g.r, w))) {
      g.y -= g.vy * dt;
      g.vy *= -1;
    }

    // Ghost turns off nearby active lamp
    for (const lamp of lamps) {
      if (lamp.active && Math.hypot(g.x - lamp.x, g.y - lamp.y) < g.r + lamp.r) {
        lamp.active = false;
      }
    }

    // Ghost hits player
    if (Math.hypot(g.x - player.x, g.y - player.y) < g.r + player.r - 2) {
      gameState = "lost";
      showOverlay("lost");
      return;
    }
  }

  // Light drain & timer
  const activeCount = lamps.filter((l) => l.active).length;
  const drainFactor = Math.max(0.35, 1 - activeCount * 0.12);
  roomLight -= lvl.drainRate * drainFactor * dt;
  timeLeft -= dt;

  if (roomLight <= 0 || timeLeft <= 0) {
    roomLight = Math.max(0, roomLight);
    timeLeft = Math.max(0, timeLeft);
    gameState = "lost";
    updateHUD();
    showOverlay("lost");
    return;
  }

  if (activeCount === lamps.length) {
    totalScore += Math.round(timeLeft * 10);
    gameState = "won";
    updateHUD();
    showOverlay("won");
    return;
  }

  updateHUD();
}

function draw() {
  // Floor
  ctx.fillStyle = "#12101c";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle floor grid
  ctx.strokeStyle = "#1b182b";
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

  // Walls
  for (const w of walls) {
    ctx.fillStyle = "#2d2844";
    ctx.fillRect(w.x, w.y, w.w, w.h);
    ctx.strokeStyle = "#48406b";
    ctx.lineWidth = 2;
    ctx.strokeRect(w.x, w.y, w.w, w.h);
  }

  // Lamps
  for (const lamp of lamps) {
    if (lamp.active) {
      const glowRadius = 52 + Math.sin(lamp.pulse) * 6;
      const grad = ctx.createRadialGradient(lamp.x, lamp.y, 4, lamp.x, lamp.y, glowRadius);
      grad.addColorStop(0, "rgba(253, 224, 71, 0.55)");
      grad.addColorStop(1, "rgba(253, 224, 71, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(lamp.x, lamp.y, glowRadius, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = lamp.active ? "#fde047" : "#4b4663";
    ctx.beginPath();
    ctx.arc(lamp.x, lamp.y, lamp.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = lamp.active ? "#f59e0b" : "#787199";
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // Ghosts
  for (const g of ghosts) {
    ctx.fillStyle = "rgba(168, 85, 247, 0.85)";
    ctx.beginPath();
    ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(g.x - 5, g.y - 3, 3, 0, Math.PI * 2);
    ctx.arc(g.x + 5, g.y - 3, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Player
  if (player) {
    const pGrad = ctx.createRadialGradient(player.x, player.y, 6, player.x, player.y, 70);
    pGrad.addColorStop(0, "rgba(56, 189, 248, 0.25)");
    pGrad.addColorStop(1, "rgba(56, 189, 248, 0)");
    ctx.fillStyle = pGrad;
    ctx.beginPath();
    ctx.arc(player.x, player.y, 70, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.arc(player.x, player.y, player.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#e0f2fe";
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // Darkness overlay based on roomLight
  const darkness = Math.max(0, Math.min(0.75, (100 - roomLight) / 115));
  if (darkness > 0.02) {
    ctx.fillStyle = `rgba(5, 4, 10, ${darkness})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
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
