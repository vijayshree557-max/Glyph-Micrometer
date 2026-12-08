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

/**
 * Draws the sandstone desert sky, distant dunes, and canyon floor.
 */
function drawDesertEnvironment(ctx, width, height) {
  // Warm desert sky gradient
  const skyGradient = ctx.createLinearGradient(0, 0, 0, height * 0.72);
  skyGradient.addColorStop(0, "#cfe4ea");
  skyGradient.addColorStop(0.55, "#f3dec0");
  skyGradient.addColorStop(1, "#e8be86");
  ctx.fillStyle = skyGradient;
  ctx.fillRect(0, 0, width, height);

  // Desert sun
  ctx.fillStyle = "rgba(255, 245, 214, 0.9)";
  ctx.beginPath();
  ctx.arc(630, 95, 36, 0, Math.PI * 2);
  ctx.fill();

  // Distant sandstone mesa / dune silhouette
  ctx.fillStyle = "#d9ad77";
  ctx.beginPath();
  ctx.moveTo(0, 320);
  ctx.lineTo(130, 265);
  ctx.lineTo(250, 265);
  ctx.lineTo(320, 305);
  ctx.lineTo(480, 250);
  ctx.lineTo(610, 250);
  ctx.lineTo(710, 295);
  ctx.lineTo(width, 275);
  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.closePath();
  ctx.fill();

  // Midground rolling sand dune
  ctx.fillStyle = "#c9965f";
  ctx.beginPath();
  ctx.moveTo(0, 355);
  ctx.quadraticCurveTo(200, 315, 410, 355);
  ctx.quadraticCurveTo(620, 395, width, 340);
  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.closePath();
  ctx.fill();

  // Foreground desert basin floor
  const floorGradient = ctx.createLinearGradient(0, 380, 0, height);
  floorGradient.addColorStop(0, "#b87f47");
  floorGradient.addColorStop(1, "#8d592b");
  ctx.fillStyle = floorGradient;
  ctx.fillRect(0, 395, width, height - 395);
}

/**
 * Draws a carved sandstone platform block with a sunlit top edge and glyph seam.
 */
function drawSandstonePlatform(ctx, x, y, width, height, hasGoalMarker = false) {
  // Main sandstone block
  ctx.fillStyle = "#c78b4e";
  ctx.fillRect(x, y, width, height);

  // Sunlit top cap
  ctx.fillStyle = "#edd0a3";
  ctx.fillRect(x, y, width, 12);

  // Subtle shaded right edge for depth
  ctx.fillStyle = "#9c6330";
  ctx.fillRect(x + width - 10, y + 12, 10, height - 12);

  // Simple carved stone seam lines
  ctx.strokeStyle = "#8c5628";
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, width, height);

  ctx.beginPath();
  ctx.moveTo(x, y + 44);
  ctx.lineTo(x + width, y + 44);
  ctx.moveTo(x + width / 2, y + 12);
  ctx.lineTo(x + width / 2, y + 44);
  ctx.stroke();

  // Optional glyph pad on the destination platform
  if (hasGoalMarker) {
    const padX = x + width / 2;
    const padY = y + 3;
    ctx.strokeStyle = "#0ea5e9";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(padX, padY, 26, 4, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

/**
 * Draws a narrow sandstone bridge connecting the two platforms.
 */
function drawNarrowBridge(ctx, x, y, width, height) {
  // Bridge underside shadow
  ctx.fillStyle = "rgba(74, 42, 18, 0.35)";
  ctx.fillRect(x + 4, y + height, width - 8, 6);

  // Main narrow bridge slab
  ctx.fillStyle = "#b97c42";
  ctx.fillRect(x, y, width, height);

  // Top highlight strip
  ctx.fillStyle = "#e7c38d";
  ctx.fillRect(x, y, width, 5);

  // Outline and stone segment ticks
  ctx.strokeStyle = "#7c4b22";
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, width, height);

  const segmentWidth = width / 4;
  ctx.beginPath();
  for (let i = 1; i < 4; i++) {
    const seamX = x + segmentWidth * i;
    ctx.moveTo(seamX, y);
    ctx.lineTo(seamX, y + height);
  }
  ctx.stroke();
}

/**
 * Draws the stationary marble resting on the starting platform.
 */
function drawStationaryMarble(ctx, x, y, radius) {
  // Contact shadow on the platform surface
  ctx.fillStyle = "rgba(62, 35, 14, 0.35)";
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
  ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
  ctx.beginPath();
  ctx.arc(x - radius * 0.35, y - radius * 0.35, radius * 0.2, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * Draws a minimal title label on the placeholder scene.
 */
function drawSceneLabel(ctx) {
  ctx.textAlign = "left";
  ctx.fillStyle = "#3f2712";
  ctx.font = "bold 18px system-ui, sans-serif";
  ctx.fillText("GLYPH MICROMETER", 24, 34);

  ctx.fillStyle = "#6b4423";
  ctx.font = "13px system-ui, sans-serif";
  ctx.fillText("Phase 2 · Checkpoint 2 — Sandstone Game Screen", 24, 54);
}

/**
 * Renders the sandstone game scene onto the canvas.
 */
function renderScene(ctx, width, height) {
  // 1. Desert background
  drawDesertEnvironment(ctx, width, height);

  // 2. Starting platform, narrow bridge, and destination platform
  const platformY = 300;
  const startPlatform = { x: 60, y: platformY, width: 190, height: 140 };
  const destPlatform = { x: 540, y: platformY, width: 200, height: 140 };
  const bridge = {
    x: startPlatform.x + startPlatform.width,
    y: platformY,
    width: destPlatform.x - (startPlatform.x + startPlatform.width),
    height: 18
  };

  drawSandstonePlatform(
    ctx,
    startPlatform.x,
    startPlatform.y,
    startPlatform.width,
    startPlatform.height
  );
  drawNarrowBridge(ctx, bridge.x, bridge.y, bridge.width, bridge.height);
  drawSandstonePlatform(
    ctx,
    destPlatform.x,
    destPlatform.y,
    destPlatform.width,
    destPlatform.height,
    true
  );

  // 3. Stationary marble resting on top of the starting platform
  const marbleRadius = 16;
  const marbleX = startPlatform.x + startPlatform.width / 2;
  const marbleY = startPlatform.y - marbleRadius;
  drawStationaryMarble(ctx, marbleX, marbleY, marbleRadius);

  // 4. Subtle scene label
  drawSceneLabel(ctx);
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
 * Resets HUD values to defaults and re-renders the initial sandstone scene.
 */
function resetGame() {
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
    // Trigger reflow so repeated Reset clicks replay the highlight pulse
    void gameHud.offsetWidth;
    gameHud.classList.add("is-reset-pulse");
    window.clearTimeout(resetPulseTimeoutId);
    resetPulseTimeoutId = window.setTimeout(() => {
      gameHud.classList.remove("is-reset-pulse");
    }, 450);
  }
}

/**
 * Switches from the Main Menu to the Game Screen and draws the canvas scene.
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
 * Initializes the canvas and updates the basic game info on the page.
 */
function initCanvasScene() {
  if (!canvas) {
    return;
  }

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    if (statusElement) {
      statusElement.textContent = "Canvas Unsupported";
    }
    return;
  }

  if (dimensionsElement) {
    dimensionsElement.textContent = `${canvas.width} × ${canvas.height}`;
  }

  renderScene(ctx, canvas.width, canvas.height);

  if (statusElement) {
    statusElement.textContent = `Ready (Level ${hudState.levelNumber})`;
  }
}

/**
 * Connects menu button click handlers and prepares the initial canvas.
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

  // Sync HUD defaults and pre-render the existing canvas scene
  updateHud();
  initCanvasScene();
}

// Start the app once the deferred script executes
initApp();
