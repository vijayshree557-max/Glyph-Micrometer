// Grab screen containers and menu controls from index.html
const mainMenuScreen = document.getElementById("mainMenuScreen");
const mainMenuCard = document.getElementById("mainMenuCard");
const levelSelectPanel = document.getElementById("levelSelectPanel");
const howToPlayPanel = document.getElementById("howToPlayPanel");
const gameScreen = document.getElementById("gameScreen");

const startGameBtn = document.getElementById("startGameBtn");
const levelSelectBtn = document.getElementById("levelSelectBtn");
const howToPlayBtn = document.getElementById("howToPlayBtn");
const playSelectedLevelBtn = document.getElementById("playSelectedLevelBtn");
const closeLevelSelectBtn = document.getElementById("closeLevelSelectBtn");
const closeHowToPlayBtn = document.getElementById("closeHowToPlayBtn");
const backToMenuBtn = document.getElementById("backToMenuBtn");
const levelSelectFeedback = document.getElementById("levelSelectFeedback");
const levelItems = document.querySelectorAll(".level-item");

// Grab HUD elements and Reset button from index.html
const gameHud = document.getElementById("gameHud");
const hudLevel = document.getElementById("hudLevel");
const hudScore = document.getElementById("hudScore");
const hudMarbleStatus = document.getElementById("hudMarbleStatus");
const hudMicrometer = document.getElementById("hudMicrometer");
const resetGameBtn = document.getElementById("resetGameBtn");

// Grab the <canvas> element and info elements from index.html
const canvas = document.getElementById("gameCanvas");
const statusElement = document.getElementById("gameStatus");
const dimensionsElement = document.getElementById("canvasDimensions");

const hudState = {
  levelNumber: 1,
  levelName: "Sunlit Span",
  score: 0,
  marbleStatus: "Stationary",
  micrometerReading: "0.00 mm"
};
let resetPulseTimeoutId = null;

// Logical canvas dimensions and Phase 3 arena layout
const ARENA_CONFIG = {
  width: 800,
  height: 500
};

const arena = {
  startPlatform: { x: 64, y: 310, width: 176, height: 190 },
  destPlatform: { x: 544, y: 310, width: 192, height: 190 },
  marble: {
    radius: 16,
    startX: 152,
    startY: 294,
    x: 152,
    y: 294
  }
};

/**
 * Configures the HTML5 canvas backing resolution for crisp rendering while
 * preserving the logical 800x500 coordinate system.
 */
function setupCanvas(targetCanvas) {
  if (!targetCanvas) {
    return null;
  }

  const ctx = targetCanvas.getContext("2d");
  if (!ctx) {
    return null;
  }

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const backingWidth = Math.round(ARENA_CONFIG.width * dpr);
  const backingHeight = Math.round(ARENA_CONFIG.height * dpr);

  if (targetCanvas.width !== backingWidth || targetCanvas.height !== backingHeight) {
    targetCanvas.width = backingWidth;
    targetCanvas.height = backingHeight;
  }

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

/**
 * Draws the sandstone desert sky, distant mesas, rolling dunes, and canyon floor.
 */
function drawDesertEnvironment(ctx, width, height) {
  // Warm desert sky gradient
  const skyGradient = ctx.createLinearGradient(0, 0, 0, height * 0.74);
  skyGradient.addColorStop(0, "#cde4eb");
  skyGradient.addColorStop(0.55, "#f4dec1");
  skyGradient.addColorStop(1, "#e7bc82");
  ctx.fillStyle = skyGradient;
  ctx.fillRect(0, 0, width, height);

  // Soft desert sun glow
  const sunGradient = ctx.createRadialGradient(640, 92, 10, 640, 92, 68);
  sunGradient.addColorStop(0, "rgba(255, 250, 224, 0.96)");
  sunGradient.addColorStop(0.5, "rgba(254, 232, 166, 0.45)");
  sunGradient.addColorStop(1, "rgba(254, 232, 166, 0)");
  ctx.fillStyle = sunGradient;
  ctx.beginPath();
  ctx.arc(640, 92, 68, 0, Math.PI * 2);
  ctx.fill();

  // Distant sandstone mesa silhouette
  ctx.fillStyle = "#d9ad77";
  ctx.beginPath();
  ctx.moveTo(0, 318);
  ctx.lineTo(120, 262);
  ctx.lineTo(245, 262);
  ctx.lineTo(318, 302);
  ctx.lineTo(478, 248);
  ctx.lineTo(612, 248);
  ctx.lineTo(712, 294);
  ctx.lineTo(width, 272);
  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.closePath();
  ctx.fill();

  // Midground rolling sand dune
  ctx.fillStyle = "#c9965f";
  ctx.beginPath();
  ctx.moveTo(0, 355);
  ctx.quadraticCurveTo(210, 316, 415, 356);
  ctx.quadraticCurveTo(625, 394, width, 342);
  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.closePath();
  ctx.fill();

  // Recessed canyon chasm floor between platforms
  const floorGradient = ctx.createLinearGradient(0, 392, 0, height);
  floorGradient.addColorStop(0, "#a86f3b");
  floorGradient.addColorStop(1, "#6f411b");
  ctx.fillStyle = floorGradient;
  ctx.fillRect(0, 392, width, height - 392);

  // Subtle canyon horizon rim
  ctx.fillStyle = "rgba(84, 46, 18, 0.28)";
  ctx.fillRect(0, 392, width, 4);
}

/**
 * Draws subtle carved calibration corner brackets framing the sandstone arena.
 */
function drawArenaBrackets(ctx, width, height) {
  const pad = 12;
  const len = 18;
  ctx.strokeStyle = "rgba(124, 75, 34, 0.45)";
  ctx.lineWidth = 2;

  ctx.beginPath();
  // Top-left
  ctx.moveTo(pad, pad + len);
  ctx.lineTo(pad, pad);
  ctx.lineTo(pad + len, pad);
  // Top-right
  ctx.moveTo(width - pad - len, pad);
  ctx.lineTo(width - pad, pad);
  ctx.lineTo(width - pad, pad + len);
  // Bottom-left
  ctx.moveTo(pad, height - pad - len);
  ctx.lineTo(pad, height - pad);
  ctx.lineTo(pad + len, height - pad);
  // Bottom-right
  ctx.moveTo(width - pad - len, height - pad);
  ctx.lineTo(width - pad, height - pad);
  ctx.lineTo(width - pad, height - pad - len);
  ctx.stroke();
}

/**
 * Draws a carved sandstone platform block (starting or destination).
 */
function drawSandstonePlatform(ctx, platform, options = {}) {
  const { x, y, width, height } = platform;
  const { isDestination = false, label = "" } = options;

  // Main sandstone monument body
  const bodyGradient = ctx.createLinearGradient(x, y, x, y + height);
  bodyGradient.addColorStop(0, "#cf9354");
  bodyGradient.addColorStop(1, "#9a602d");
  ctx.fillStyle = bodyGradient;
  ctx.fillRect(x, y, width, height);

  // Sunlit top ledge cap
  ctx.fillStyle = "#f0d3a5";
  ctx.fillRect(x, y, width, 12);

  // Shaded inner side edge for depth
  ctx.fillStyle = "rgba(74, 40, 14, 0.25)";
  ctx.fillRect(x + width - 10, y + 12, 10, height - 12);

  // Carved masonry block lines
  ctx.strokeStyle = "#7c4b22";
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, width, height);

  ctx.beginPath();
  ctx.moveTo(x, y + 48);
  ctx.lineTo(x + width, y + 48);
  ctx.moveTo(x, y + 96);
  ctx.lineTo(x + width, y + 96);
  ctx.moveTo(x + width * 0.5, y + 12);
  ctx.lineTo(x + width * 0.5, y + 48);
  ctx.moveTo(x + width * 0.35, y + 48);
  ctx.lineTo(x + width * 0.35, y + 96);
  ctx.moveTo(x + width * 0.72, y + 48);
  ctx.lineTo(x + width * 0.72, y + 96);
  ctx.stroke();

  // Destination glyph pad
  if (isDestination) {
    const padX = x + width / 2;
    const padY = y + 3;
    ctx.strokeStyle = "#0ea5e9";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(padX, padY, 28, 4.5, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "rgba(56, 189, 248, 0.22)";
    ctx.fill();
  }

  // Subtle carved platform label
  if (label) {
    ctx.textAlign = "center";
    ctx.fillStyle = "#4b2c13";
    ctx.font = "bold 11px system-ui, sans-serif";
    ctx.fillText(label, x + width / 2, y + 33);
  }
}

/**
 * Draws the marble in its current (starting) position.
 */
function drawMarble(ctx, marble) {
  const { x, y, radius } = marble;

  // Contact shadow on the platform surface
  ctx.fillStyle = "rgba(62, 35, 14, 0.38)";
  ctx.beginPath();
  ctx.ellipse(x, y + radius - 1, radius * 0.9, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Polished marble body with 3D radial shading
  const marbleGradient = ctx.createRadialGradient(
    x - radius * 0.35,
    y - radius * 0.35,
    radius * 0.15,
    x,
    y,
    radius
  );
  marbleGradient.addColorStop(0, "#e0f2fe");
  marbleGradient.addColorStop(0.35, "#38bdf8");
  marbleGradient.addColorStop(0.85, "#0369a1");
  marbleGradient.addColorStop(1, "#0c4a6e");

  ctx.fillStyle = marbleGradient;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#082f49";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Specular highlight dot
  ctx.fillStyle = "rgba(255, 255, 255, 0.88)";
  ctx.beginPath();
  ctx.arc(x - radius * 0.35, y - radius * 0.35, radius * 0.2, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * Draws a minimal title label in the upper-left corner of the arena.
 */
function drawArenaHeader(ctx) {
  ctx.textAlign = "left";
  ctx.fillStyle = "#3f2712";
  ctx.font = "bold 16px system-ui, sans-serif";
  ctx.fillText("GLYPH MICROMETER · ARENA", 26, 36);

  ctx.fillStyle = "#6b4423";
  ctx.font = "12px system-ui, sans-serif";
  ctx.fillText("Level 1 · Sunlit Span — Stationary Start", 26, 54);
}

/**
 * Renders the complete Phase 3 Checkpoint 1 sandstone game arena.
 */
function renderArena(ctx, width, height) {
  // 1. Clear sandstone desert environment
  drawDesertEnvironment(ctx, width, height);

  // 2. Subtle arena frame brackets
  drawArenaBrackets(ctx, width, height);

  // 3. Starting platform and destination platform
  drawSandstonePlatform(ctx, arena.startPlatform, { label: "START" });
  drawSandstonePlatform(ctx, arena.destPlatform, {
    isDestination: true,
    label: "GLYPH"
  });

  // 4. Marble in its starting position (stationary)
  drawMarble(ctx, arena.marble);

  // 5. Minimal arena header
  drawArenaHeader(ctx);
}

/**
 * Shows one panel inside the main menu and hides the others.
 */
function showMenuPanel(panelToShow) {
  const panels = [mainMenuCard, levelSelectPanel, howToPlayPanel];
  panels.forEach((panel) => {
    if (!panel) {
      return;
    }
    panel.classList.toggle("is-hidden", panel !== panelToShow);
  });
}

/**
 * Handles clicking a level card inside Level Selection.
 */
function handleLevelSelect(button) {
  const levelNumber = Number(button.dataset.level);
  const levelName = button.dataset.levelName || `Level ${levelNumber}`;

  if (button.classList.contains("is-locked")) {
    if (levelSelectFeedback) {
      levelSelectFeedback.textContent = `Level ${levelNumber} (${levelName}) is locked for now. Enter Level 1 to preview the sandstone scene.`;
    }
    return;
  }

  hudState.levelNumber = levelNumber;
  hudState.levelName = levelName;
  levelItems.forEach((item) => {
    item.classList.toggle("is-selected", item === button);
  });

  if (levelSelectFeedback) {
    levelSelectFeedback.textContent = `Selected: Level ${levelNumber} · ${levelName}`;
  }
  updateHud();
}

/**
 * Syncs all HUD fields (Level, Score, Marble Status, Micrometer Reading).
 */
function updateHud() {
  if (hudLevel) {
    hudLevel.textContent = `Level ${hudState.levelNumber} · ${hudState.levelName}`;
  }
  if (hudScore) {
    hudScore.textContent = String(hudState.score);
  }
  if (hudMarbleStatus) {
    hudMarbleStatus.textContent = hudState.marbleStatus;
  }
  if (hudMicrometer) {
    hudMicrometer.textContent = hudState.micrometerReading;
  }
}

/**
 * Resets the marble, HUD values, and re-renders the sandstone arena.
 */
function resetGame() {
  arena.marble.x = arena.marble.startX;
  arena.marble.y = arena.marble.startY;
  hudState.score = 0;
  hudState.marbleStatus = "Stationary";
  hudState.micrometerReading = "0.00 mm";
  updateHud();
  initCanvasScene();

  if (statusElement) {
    statusElement.textContent = `Scene Reset (Level ${hudState.levelNumber})`;
  }

  if (gameHud) {
    gameHud.classList.remove("is-reset-pulse");
    void gameHud.offsetWidth;
    gameHud.classList.add("is-reset-pulse");
    window.clearTimeout(resetPulseTimeoutId);
    resetPulseTimeoutId = window.setTimeout(() => {
      gameHud.classList.remove("is-reset-pulse");
    }, 450);
  }
}

/**
 * Switches from the Main Menu to the Game Screen and draws the canvas arena.
 */
function openGameScreen() {
  if (mainMenuScreen) {
    mainMenuScreen.classList.add("is-hidden");
  }
  if (gameScreen) {
    gameScreen.classList.remove("is-hidden");
  }
  showMenuPanel(mainMenuCard);
  updateHud();
  initCanvasScene();
}

/**
 * Returns from the Game Screen back to the Main Menu.
 */
function openMainMenu() {
  if (gameScreen) {
    gameScreen.classList.add("is-hidden");
  }
  if (mainMenuScreen) {
    mainMenuScreen.classList.remove("is-hidden");
  }
  showMenuPanel(mainMenuCard);
}

/**
 * Initializes the canvas and renders the sandstone game arena.
 */
function initCanvasScene() {
  if (!canvas) {
    return;
  }

  const ctx = setupCanvas(canvas);
  if (!ctx) {
    if (statusElement) {
      statusElement.textContent = "Canvas Unsupported";
    }
    return;
  }

  if (dimensionsElement) {
    dimensionsElement.textContent = `${ARENA_CONFIG.width} × ${ARENA_CONFIG.height}`;
  }

  renderArena(ctx, ARENA_CONFIG.width, ARENA_CONFIG.height);

  if (statusElement) {
    statusElement.textContent = `Ready (Level ${hudState.levelNumber})`;
  }
}

/**
 * Connects menu/HUD button handlers and prepares the initial canvas.
 */
function initApp() {
  if (startGameBtn) {
    startGameBtn.addEventListener("click", openGameScreen);
  }

  if (levelSelectBtn) {
    levelSelectBtn.addEventListener("click", () => showMenuPanel(levelSelectPanel));
  }

  if (howToPlayBtn) {
    howToPlayBtn.addEventListener("click", () => showMenuPanel(howToPlayPanel));
  }

  if (playSelectedLevelBtn) {
    playSelectedLevelBtn.addEventListener("click", openGameScreen);
  }

  if (closeLevelSelectBtn) {
    closeLevelSelectBtn.addEventListener("click", () => showMenuPanel(mainMenuCard));
  }

  if (closeHowToPlayBtn) {
    closeHowToPlayBtn.addEventListener("click", () => showMenuPanel(mainMenuCard));
  }

  if (resetGameBtn) {
    resetGameBtn.addEventListener("click", resetGame);
  }

  if (backToMenuBtn) {
    backToMenuBtn.addEventListener("click", openMainMenu);
  }

  levelItems.forEach((item) => {
    item.addEventListener("click", () => handleLevelSelect(item));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && mainMenuScreen && !mainMenuScreen.classList.contains("is-hidden")) {
      showMenuPanel(mainMenuCard);
    }
  });

  // Keep canvas crisp if device pixel ratio or viewport changes
  window.addEventListener("resize", initCanvasScene);

  // Sync HUD defaults and render the initial canvas arena
  updateHud();
  initCanvasScene();
}

// Start the app once the deferred script executes
initApp();
