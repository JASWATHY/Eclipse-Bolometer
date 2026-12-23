const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const hudLevel = document.getElementById("hud-level");
const hudHeat = document.getElementById("hud-heat");
const hudTime = document.getElementById("hud-time");
const hudScore = document.getElementById("hud-score");

const overlay = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlay-title");
const overlaySubtitle = document.getElementById("overlay-subtitle");
const overlayDesc = document.getElementById("overlay-desc");
const levelSelect = document.getElementById("level-select");
const btnPrimary = document.getElementById("btn-primary");
const btnSecondary = document.getElementById("btn-secondary");
const btnRestart = document.getElementById("btn-restart");

const GRAVITY = 980;
const JUMP_FORCE = -430;
const MOVE_SPEED = 230;

const LEVELS = [
  {
    name: "Level 1: Observatory Balcony",
    subtitle: "Tutorial: aim your bolometer and map 3 heat sources.",
    timeLimit: null,
    penumbras: [],
    platforms: [
      { x: 40, y: 460, w: 720, h: 24, unstable: false },
      { x: 140, y: 360, w: 150, h: 18, unstable: false },
      { x: 480, y: 330, w: 160, h: 18, unstable: false },
      { x: 300, y: 240, w: 160, h: 18, unstable: false }
    ],
    heatSources: [
      { x: 210, y: 290 },
      { x: 560, y: 260 },
      { x: 380, y: 170 }
    ]
  },
  {
    name: "Level 2: Creeping Penumbra",
    subtitle: "Unstable tiles crumble in 2s! Avoid the solar penumbra.",
    timeLimit: 45,
    penumbras: [{ x: 400, y: 260, r: 46, vx: 110, vy: 70 }],
    platforms: [
      { x: 40, y: 460, w: 220, h: 24, unstable: false },
      { x: 300, y: 440, w: 140, h: 18, unstable: true },
      { x: 490, y: 400, w: 240, h: 24, unstable: false },
      { x: 180, y: 330, w: 140, h: 18, unstable: true },
      { x: 420, y: 290, w: 140, h: 18, unstable: true },
      { x: 260, y: 200, w: 180, h: 18, unstable: false }
    ],
    heatSources: [
      { x: 240, y: 260 },
      { x: 490, y: 220 },
      { x: 350, y: 130 }
    ]
  },
  {
    name: "Level 3: Dark Dome",
    subtitle: "Two solar penumbras sweep the dome. Map 4 heat sources!",
    timeLimit: 50,
    penumbras: [
      { x: 250, y: 200, r: 44, vx: 130, vy: 85 },
      { x: 580, y: 340, r: 44, vx: -120, vy: 95 }
    ],
    platforms: [
      { x: 40, y: 460, w: 180, h: 24, unstable: false },
      { x: 260, y: 420, w: 120, h: 18, unstable: true },
      { x: 430, y: 380, w: 120, h: 18, unstable: true },
      { x: 590, y: 340, w: 160, h: 20, unstable: false },
      { x: 140, y: 300, w: 140, h: 18, unstable: false },
      { x: 340, y: 240, w: 130, h: 18, unstable: true },
      { x: 520, y: 180, w: 150, h: 18, unstable: false }
    ],
    heatSources: [
      { x: 200, y: 230 },
      { x: 400, y: 170 },
      { x: 600, y: 110 },
      { x: 670, y: 270 }
    ]
  },
  {
    name: "Level 4: Cracked Catwalk",
    subtitle: "Keep moving across crumbling tiles!",
    timeLimit: 50,
    penumbras: [
      { x: 300, y: 180, r: 48, vx: 145, vy: 100 },
      { x: 550, y: 320, r: 48, vx: -135, vy: -90 }
    ],
    platforms: [
      { x: 40, y: 460, w: 150, h: 24, unstable: false },
      { x: 230, y: 430, w: 110, h: 18, unstable: true },
      { x: 380, y: 390, w: 110, h: 18, unstable: true },
      { x: 530, y: 350, w: 110, h: 18, unstable: true },
      { x: 660, y: 300, w: 100, h: 18, unstable: false },
      { x: 460, y: 230, w: 120, h: 18, unstable: true },
      { x: 260, y: 200, w: 130, h: 18, unstable: false },
      { x: 80, y: 260, w: 120, h: 18, unstable: true }
    ],
    heatSources: [
      { x: 140, y: 190 },
      { x: 320, y: 130 },
      { x: 520, y: 160 },
      { x: 700, y: 220 }
    ]
  },
  {
    name: "Level 5: Solar Chamber",
    subtitle: "Three penumbras patrol the chamber. Map 5 heat sources!",
    timeLimit: 55,
    penumbras: [
      { x: 200, y: 160, r: 42, vx: 150, vy: 110 },
      { x: 450, y: 280, r: 42, vx: -140, vy: 100 },
      { x: 650, y: 180, r: 42, vx: 120, vy: -120 }
    ],
    platforms: [
      { x: 40, y: 460, w: 160, h: 24, unstable: false },
      { x: 240, y: 410, w: 110, h: 18, unstable: true },
      { x: 400, y: 360, w: 120, h: 18, unstable: false },
      { x: 570, y: 310, w: 110, h: 18, unstable: true },
      { x: 430, y: 220, w: 120, h: 18, unstable: true },
      { x: 230, y: 250, w: 120, h: 18, unstable: true },
      { x: 80, y: 190, w: 120, h: 18, unstable: false },
      { x: 620, y: 160, w: 130, h: 18, unstable: false }
    ],
    heatSources: [
      { x: 140, y: 120 },
      { x: 290, y: 180 },
      { x: 490, y: 150 },
      { x: 680, y: 95 },
      { x: 460, y: 295 }
    ]
  },
  {
    name: "Level 6: Eclipse Core",
    subtitle: "Final test! Master the bolometer and survive!",
    timeLimit: 60,
    penumbras: [
      { x: 220, y: 150, r: 46, vx: 165, vy: 120 },
      { x: 460, y: 300, r: 46, vx: -155, vy: 115 },
      { x: 640, y: 200, r: 46, vx: 140, vy: -135 }
    ],
    platforms: [
      { x: 40, y: 460, w: 140, h: 24, unstable: false },
      { x: 210, y: 420, w: 100, h: 18, unstable: true },
      { x: 350, y: 380, w: 100, h: 18, unstable: true },
      { x: 490, y: 340, w: 100, h: 18, unstable: true },
      { x: 630, y: 300, w: 120, h: 18, unstable: false },
      { x: 480, y: 220, w: 110, h: 18, unstable: true },
      { x: 300, y: 240, w: 110, h: 18, unstable: true },
      { x: 120, y: 210, w: 120, h: 18, unstable: false },
      { x: 610, y: 150, w: 130, h: 18, unstable: false }
    ],
    heatSources: [
      { x: 180, y: 140 },
      { x: 355, y: 170 },
      { x: 535, y: 150 },
      { x: 675, y: 85 },
      { x: 690, y: 235 },
      { x: 400, y: 315 }
    ]
  }
];

const keys = {};
const mouse = { x: 400, y: 260, down: false };
let currentLevelIndex = 0;
let totalScore = 0;
let gameState = "menu"; // menu | playing | won | lost
let lastTime = 0;

let player = null;
let platforms = [];
let heatSources = [];
let penumbras = [];
let timeLeft = null;

window.addEventListener("keydown", (e) => {
  keys[e.key.toLowerCase()] = true;
});

window.addEventListener("keyup", (e) => {
  keys[e.key.toLowerCase()] = false;
});

canvas.addEventListener("mousemove", (e) => {
  const rect = canvas.getBoundingClientRect();
  mouse.x = ((e.clientX - rect.left) / rect.width) * canvas.width;
  mouse.y = ((e.clientY - rect.top) / rect.height) * canvas.height;
});

canvas.addEventListener("mousedown", () => {
  mouse.down = true;
});

window.addEventListener("mouseup", () => {
  mouse.down = false;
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

function startLevel(index) {
  currentLevelIndex = index;
  const lvl = LEVELS[currentLevelIndex];

  player = {
    x: 80,
    y: 410,
    w: 24,
    h: 32,
    vx: 0,
    vy: 0,
    onGround: false
  };

  platforms = lvl.platforms.map((p) => ({
    ...p,
    triggered: false,
    crumbleTimer: 2.0,
    broken: false
  }));

  heatSources = lvl.heatSources.map((h) => ({
    x: h.x,
    y: h.y,
    r: 18,
    progress: 0,
    mapped: false
  }));

  penumbras = lvl.penumbras.map((p) => ({ ...p }));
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
    overlayTitle.textContent = "Eclipse Bolometer";
    overlaySubtitle.textContent = "Map hidden heat sources in dark observatory rooms.";
    overlayDesc.innerHTML =
      "Move: <strong>A / D</strong> or <strong>Arrows</strong> • Jump: <strong>W / Up / Space</strong><br>" +
      "Aim with <strong>Mouse</strong> and <strong>Hold Click</strong> to scan heat sources.<br>" +
      "Cracked tiles crumble <strong>2 seconds</strong> after you step on them!";
    levelSelect.classList.remove("hidden");
    buildLevelSelect();
    btnPrimary.textContent = "Start Game";
    btnPrimary.onclick = () => startLevel(currentLevelIndex);
  } else if (type === "won") {
    const isLast = currentLevelIndex === LEVELS.length - 1;
    overlayTitle.textContent = isLast ? "All Chambers Mapped!" : "Level Clear!";
    overlaySubtitle.textContent = isLast
      ? "You mastered the Eclipse Bolometer!"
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
    overlayTitle.textContent = "Signal Lost!";
    overlaySubtitle.textContent = "You fell, ran out of time, or hit a solar penumbra.";
    overlayDesc.textContent = `Score: ${totalScore} — Try again!`;
    btnPrimary.textContent = "Retry Level";
    btnPrimary.onclick = () => startLevel(currentLevelIndex);
    btnSecondary.classList.remove("hidden");
    btnSecondary.textContent = "Menu";
    btnSecondary.onclick = () => showOverlay("menu");
  }
}

function updateHUD() {
  const mappedCount = heatSources.filter((h) => h.mapped).length;
  hudLevel.textContent = `${currentLevelIndex + 1} / ${LEVELS.length}`;
  hudHeat.textContent = `${mappedCount} / ${heatSources.length}`;
  hudTime.textContent = timeLeft === null ? "--" : `${Math.ceil(timeLeft)}s`;
  hudScore.textContent = totalScore;
}

function update(dt) {
  if (gameState !== "playing") return;

  // Horizontal movement
  player.vx = 0;
  if (keys["a"] || keys["arrowleft"]) player.vx = -MOVE_SPEED;
  if (keys["d"] || keys["arrowright"]) player.vx = MOVE_SPEED;

  // Jump
  if ((keys["w"] || keys["arrowup"] || keys[" "]) && player.onGround) {
    player.vy = JUMP_FORCE;
    player.onGround = false;
  }

  // Gravity
  player.vy += GRAVITY * dt;
  player.x += player.vx * dt;
  player.x = Math.max(0, Math.min(canvas.width - player.w, player.x));

  const prevBottom = player.y + player.h;
  player.y += player.vy * dt;
  player.onGround = false;

  // Platform collisions
  for (const p of platforms) {
    if (p.broken) continue;

    if (p.unstable && p.triggered) {
      p.crumbleTimer -= dt;
      if (p.crumbleTimer <= 0) {
        p.broken = true;
        continue;
      }
    }

    const withinX = player.x + player.w > p.x && player.x < p.x + p.w;
    const landed = player.vy >= 0 && prevBottom <= p.y + 8 && player.y + player.h >= p.y;
    if (withinX && landed) {
      player.y = p.y - player.h;
      player.vy = 0;
      player.onGround = true;
      if (p.unstable && !p.triggered) {
        p.triggered = true;
      }
    }
  }

  // Fall off screen
  if (player.y > canvas.height + 40) {
    gameState = "lost";
    showOverlay("lost");
    return;
  }

  // Bolometer beam scanning
  const px = player.x + player.w / 2;
  const py = player.y + player.h / 2;
  if (mouse.down) {
    for (const h of heatSources) {
      if (h.mapped) continue;
      const distToMouse = Math.hypot(mouse.x - h.x, mouse.y - h.y);
      const distToPlayer = Math.hypot(px - h.x, py - h.y);
      if (distToMouse < 45 && distToPlayer < 260) {
        h.progress += dt * 1.1;
        if (h.progress >= 1) {
          h.progress = 1;
          h.mapped = true;
          totalScore += 200;
        }
      }
    }
  }

  // Moving solar penumbras
  for (const pen of penumbras) {
    pen.x += pen.vx * dt;
    pen.y += pen.vy * dt;
    if (pen.x < pen.r || pen.x > canvas.width - pen.r) pen.vx *= -1;
    if (pen.y < pen.r || pen.y > canvas.height - pen.r) pen.vy *= -1;

    if (Math.hypot(px - pen.x, py - pen.y) < pen.r + 12) {
      gameState = "lost";
      showOverlay("lost");
      return;
    }
  }

  // Timer
  if (timeLeft !== null) {
    timeLeft -= dt;
    if (timeLeft <= 0) {
      timeLeft = 0;
      gameState = "lost";
      updateHUD();
      showOverlay("lost");
      return;
    }
  }

  if (heatSources.every((h) => h.mapped)) {
    totalScore += timeLeft !== null ? Math.round(timeLeft * 15) : 250;
    gameState = "won";
    updateHUD();
    showOverlay("won");
    return;
  }

  updateHUD();
}

function draw() {
  ctx.fillStyle = "#070913";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Platforms
  for (const p of platforms) {
    if (p.broken) continue;
    if (p.unstable) {
      ctx.fillStyle = p.triggered ? "#ef4444" : "#b45309";
    } else {
      ctx.fillStyle = "#334155";
    }
    ctx.fillRect(p.x, p.y, p.w, p.h);
    ctx.strokeStyle = p.unstable ? "#fde68a" : "#64748b";
    ctx.lineWidth = 2;
    ctx.strokeRect(p.x, p.y, p.w, p.h);
  }

  // Heat sources
  for (const h of heatSources) {
    ctx.beginPath();
    ctx.arc(h.x, h.y, h.r, 0, Math.PI * 2);
    ctx.fillStyle = h.mapped ? "#f97316" : "rgba(249, 115, 22, 0.2)";
    ctx.fill();
    ctx.strokeStyle = h.mapped ? "#fed7aa" : "#fb923c";
    ctx.lineWidth = 2;
    ctx.stroke();

    if (!h.mapped && h.progress > 0) {
      ctx.beginPath();
      ctx.arc(h.x, h.y, h.r + 5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * h.progress);
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  }

  // Penumbras
  for (const pen of penumbras) {
    const grad = ctx.createRadialGradient(pen.x, pen.y, 6, pen.x, pen.y, pen.r);
    grad.addColorStop(0, "rgba(250, 204, 21, 0.85)");
    grad.addColorStop(1, "rgba(234, 88, 12, 0.15)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(pen.x, pen.y, pen.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Bolometer beam
  if (player && mouse.down && gameState === "playing") {
    const px = player.x + player.w / 2;
    const py = player.y + player.h / 2;
    ctx.strokeStyle = "rgba(56, 189, 248, 0.7)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(mouse.x, mouse.y);
    ctx.stroke();
  }

  // Player
  if (player) {
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(player.x, player.y, player.w, player.h);
    ctx.strokeStyle = "#e0f2fe";
    ctx.lineWidth = 2;
    ctx.strokeRect(player.x, player.y, player.w, player.h);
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
