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

// Grab the <canvas> element, keycap hints, and dial elements from index.html
const canvas = document.getElementById("gameCanvas");
const statusElement = document.getElementById("gameStatus");
const dimensionsElement = document.getElementById("canvasDimensions");
const keyHintLeftArrow = document.getElementById("keyHintLeftArrow");
const keyHintA = document.getElementById("keyHintA");
const keyHintRightArrow = document.getElementById("keyHintRightArrow");
const keyHintD = document.getElementById("keyHintD");
const keyHintUpArrow = document.getElementById("keyHintUpArrow");
const keyHintW = document.getElementById("keyHintW");
const keyHintDownArrow = document.getElementById("keyHintDownArrow");
const keyHintS = document.getElementById("keyHintS");

const micrometerDialRotor = document.getElementById("micrometerDialRotor");
const dialMeasurementValue = document.getElementById("dialMeasurementValue");
const micrometerScaleFill = document.getElementById("micrometerScaleFill");
const bridgeCalibrationValue = document.getElementById("bridgeCalibrationValue");
const bridgeCalibrationBadge = document.getElementById("bridgeCalibrationBadge");

const attemptOverlay = document.getElementById("attemptOverlay");
const attemptCard = attemptOverlay ? attemptOverlay.querySelector(".attempt-card") : null;
const attemptBadge = document.getElementById("attemptBadge");
const attemptTitle = document.getElementById("attemptTitle");
const attemptMessage = document.getElementById("attemptMessage");
const attemptRestartBtn = document.getElementById("attemptRestartBtn");
const levelObjectiveText = document.getElementById("levelObjectiveText");

const LEVEL_1_CONFIG = {
  number: 1,
  name: "Basic Calibration",
  targetCalibration: 65,
  tolerance: 2.0,
  objective:
    "Calibrate the sandstone bridge to 65.00 mm (↑/↓ or W/S), then roll the marble across to the destination glyph (←/→ or A/D)."
};

const hudState = {
  levelNumber: LEVEL_1_CONFIG.number,
  levelName: LEVEL_1_CONFIG.name,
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
  bridge: {
    x: 240,
    width: 304,
    height: 18,
    y: 388,
    minY: 268,
    maxY: 388,
    targetY: 310,
    targetValue: LEVEL_1_CONFIG.targetCalibration,
    tolerance: LEVEL_1_CONFIG.tolerance,
    isCalibrated: false
  },
  marble: {
    radius: 16,
    startX: 152,
    startY: 294,
    x: 152,
    y: 294,
    vx: 0,
    vy: 0,
    maxSpeed: 260,
    acceleration: 1500,
    friction: 1200,
    gravity: 980,
    isGrounded: true,
    rotation: 0
  }
};

let attemptState = "playing"; // "playing" | "failed" | "won"

const keysPressed = {
  left: false,
  right: false,
  dialUp: false,
  dialDown: false
};

// Connected game variable & animation state for the Micrometer Dial
const micrometerState = {
  value: 0,
  displayValue: 0,
  min: 0,
  max: 100,
  adjustSpeed: 28,
  dialAngle: 0
};

let animationFrameId = null;
let lastFrameTime = 0;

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

  // Destination glyph pad and subtle beacon ring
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

    // Vertical destination glyph beacon above the pad
    const beaconGrad = ctx.createLinearGradient(padX, y - 44, padX, y);
    beaconGrad.addColorStop(0, "rgba(56, 189, 248, 0)");
    beaconGrad.addColorStop(1, "rgba(56, 189, 248, 0.35)");
    ctx.fillStyle = beaconGrad;
    ctx.fillRect(padX - 18, y - 44, 36, 44);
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
 * Draws vertical stone guide tracks and target level markers for bridge calibration.
 */
function drawCalibrationGuides(ctx, bridge) {
  const leftX = bridge.x;
  const rightX = bridge.x + bridge.width;
  const topY = bridge.minY;
  const bottomY = bridge.maxY + bridge.height;

  // Recessed stone guide tracks along both canyon edges
  ctx.fillStyle = "rgba(62, 34, 14, 0.45)";
  ctx.fillRect(leftX - 5, topY, 5, bottomY - topY);
  ctx.fillRect(rightX, topY, 5, bottomY - topY);

  // Faint dashed alignment line at target platform height
  ctx.save();
  ctx.setLineDash([6, 6]);
  ctx.strokeStyle = bridge.isCalibrated
    ? "rgba(56, 189, 248, 0.75)"
    : "rgba(243, 213, 165, 0.48)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(leftX, bridge.targetY);
  ctx.lineTo(rightX, bridge.targetY);
  ctx.stroke();
  ctx.restore();

  // Target alignment triangles on left and right cliff faces
  ctx.fillStyle = bridge.isCalibrated ? "#38bdf8" : "#edd0a3";
  ctx.beginPath();
  ctx.moveTo(leftX - 12, bridge.targetY - 5);
  ctx.lineTo(leftX - 3, bridge.targetY);
  ctx.lineTo(leftX - 12, bridge.targetY + 5);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(rightX + 12, bridge.targetY - 5);
  ctx.lineTo(rightX + 3, bridge.targetY);
  ctx.lineTo(rightX + 12, bridge.targetY + 5);
  ctx.closePath();
  ctx.fill();
}

/**
 * Draws the dial-adjusted sandstone bridge and its calibration indicator.
 */
function drawCalibrationBridge(ctx, bridge) {
  const { x, y, width, height, isCalibrated, targetY } = bridge;

  // Bridge underside shadow
  ctx.fillStyle = "rgba(52, 28, 10, 0.38)";
  ctx.fillRect(x + 4, y + height, width - 8, 6);

  // Calibrated aura around the bridge when aligned
  if (isCalibrated) {
    ctx.save();
    ctx.shadowColor = "rgba(56, 189, 248, 0.85)";
    ctx.shadowBlur = 16;
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 3;
    ctx.strokeRect(x - 1, y - 1, width + 2, height + 2);
    ctx.restore();
  }

  // Main sandstone bridge slab
  ctx.fillStyle = isCalibrated ? "#c98f53" : "#b97c42";
  ctx.fillRect(x, y, width, height);

  // Sunlit top cap (lights up cyan-tinted when calibrated)
  ctx.fillStyle = isCalibrated ? "#bae6fd" : "#e7c38d";
  ctx.fillRect(x, y, width, 5);

  // Outline and carved stone segments
  ctx.strokeStyle = isCalibrated ? "#0ea5e9" : "#7c4b22";
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, width, height);

  const segmentWidth = width / 4;
  ctx.beginPath();
  for (let i = 1; i < 4; i++) {
    const seamX = x + segmentWidth * i;
    ctx.moveTo(seamX, y + 5);
    ctx.lineTo(seamX, y + height);
  }
  ctx.stroke();

  // Glowing end-locks when bridge snaps into calibration tolerance
  if (isCalibrated) {
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.arc(x + 4, y + height / 2, 3.5, 0, Math.PI * 2);
    ctx.arc(x + width - 4, y + height / 2, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Small calibration status pill floating neatly above the bridge center
  const centerX = x + width / 2;
  const pillY = y - 24;
  const offsetPx = Math.round(targetY - y);
  const offsetSign = offsetPx > 0 ? "+" : "";
  const label = isCalibrated
    ? "✓ BRIDGE CALIBRATED"
    : `BRIDGE OFFSET: ${offsetSign}${offsetPx} px`;

  ctx.font = "bold 11px system-ui, sans-serif";
  const textWidth = ctx.measureText(label).width;
  const pillWidth = textWidth + 18;

  ctx.fillStyle = isCalibrated ? "rgba(8, 47, 73, 0.9)" : "rgba(32, 20, 11, 0.85)";
  ctx.strokeStyle = isCalibrated ? "#38bdf8" : "#d99b52";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  if (typeof ctx.roundRect === "function") {
    ctx.roundRect(centerX - pillWidth / 2, pillY, pillWidth, 20, 999);
  } else {
    ctx.rect(centerX - pillWidth / 2, pillY, pillWidth, 20);
  }
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.fillStyle = isCalibrated ? "#bae6fd" : "#f3d5a5";
  ctx.fillText(label, centerX, pillY + 13.5);
}

/**
 * Draws the marble with smooth rolling detail at its current position.
 */
function drawMarble(ctx, marble) {
  const { x, y, radius, rotation } = marble;

  // Contact shadow below the marble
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

  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = marbleGradient;
  ctx.fill();
  ctx.clip();

  // Subtle rotating inner glyph ring to show smooth rolling motion
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.strokeStyle = "rgba(224, 242, 254, 0.48)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.62, -0.7, 0.9);
  ctx.stroke();

  ctx.strokeStyle = "rgba(250, 204, 21, 0.55)";
  ctx.beginPath();
  ctx.moveTo(-radius * 0.55, 0);
  ctx.lineTo(radius * 0.55, 0);
  ctx.stroke();
  ctx.restore();

  // Outer marble outline
  ctx.strokeStyle = "#082f49";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.stroke();

  // Fixed specular highlight (light reflection stays oriented toward the sun)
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
  ctx.fillText(`LEVEL ${LEVEL_1_CONFIG.number} · ${LEVEL_1_CONFIG.name.toUpperCase()}`, 26, 36);

  ctx.fillStyle = "#6b4423";
  ctx.font = "12px system-ui, sans-serif";
  ctx.fillText("Objective: Calibrate bridge (65.00 mm) → Roll across to GLYPH", 26, 54);
}

/**
 * Renders the complete sandstone game arena with platforms, bridge, and marble.
 */
function renderArena(ctx, width, height) {
  // 1. Clear sandstone desert environment
  drawDesertEnvironment(ctx, width, height);

  // 2. Subtle arena frame brackets
  drawArenaBrackets(ctx, width, height);

  // 3. Calibration guide tracks & target line across the canyon gap
  drawCalibrationGuides(ctx, arena.bridge);

  // 4. Starting platform and destination platform
  drawSandstonePlatform(ctx, arena.startPlatform, { label: "START" });
  drawSandstonePlatform(ctx, arena.destPlatform, {
    isDestination: true,
    label: "GLYPH"
  });

  // 5. Dial-controlled sandstone bridge
  drawCalibrationBridge(ctx, arena.bridge);

  // 6. Marble in its current position
  drawMarble(ctx, arena.marble);

  // 7. Minimal arena header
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
 * Returns true only when the game screen is active and visible.
 */
function isGameScreenActive() {
  return Boolean(
    gameScreen &&
      !gameScreen.classList.contains("is-hidden") &&
      mainMenuScreen &&
      mainMenuScreen.classList.contains("is-hidden") &&
      !document.hidden
  );
}

/**
 * Highlights or unhighlights on-screen keycap hints.
 */
function syncKeyHints() {
  if (keyHintLeftArrow) {
    keyHintLeftArrow.classList.toggle("is-active", keysPressed.left);
  }
  if (keyHintA) {
    keyHintA.classList.toggle("is-active", keysPressed.left);
  }
  if (keyHintRightArrow) {
    keyHintRightArrow.classList.toggle("is-active", keysPressed.right);
  }
  if (keyHintD) {
    keyHintD.classList.toggle("is-active", keysPressed.right);
  }
  if (keyHintUpArrow) {
    keyHintUpArrow.classList.toggle("is-active", keysPressed.dialUp);
  }
  if (keyHintW) {
    keyHintW.classList.toggle("is-active", keysPressed.dialUp);
  }
  if (keyHintDownArrow) {
    keyHintDownArrow.classList.toggle("is-active", keysPressed.dialDown);
  }
  if (keyHintS) {
    keyHintS.classList.toggle("is-active", keysPressed.dialDown);
  }
}

/**
 * Clears held movement and dial keys so input never sticks across screen switches or focus loss.
 */
function clearMovementKeys() {
  keysPressed.left = false;
  keysPressed.right = false;
  keysPressed.dialUp = false;
  keysPressed.dialDown = false;
  syncKeyHints();
}

/**
 * Updates the bridge height and calibration state from the micrometer dial.
 */
function syncBridgeCalibration() {
  const bridge = arena.bridge;
  const ratio = micrometerState.displayValue / micrometerState.max;
  bridge.y = bridge.maxY - ratio * (bridge.maxY - bridge.minY);
  bridge.isCalibrated =
    Math.abs(micrometerState.value - bridge.targetValue) <= bridge.tolerance;

  if (bridgeCalibrationValue) {
    bridgeCalibrationValue.textContent = `${micrometerState.value.toFixed(2)} / ${bridge.targetValue.toFixed(2)} mm`;
  }
  if (bridgeCalibrationBadge) {
    bridgeCalibrationBadge.textContent = bridge.isCalibrated ? "Calibrated ✓" : "Adjust Dial";
    bridgeCalibrationBadge.classList.toggle("is-calibrated", bridge.isCalibrated);
  }
}

/**
 * Renders the rotary dial rotation, scale fill, and formatted measurement.
 */
function renderMicrometerDial() {
  const formatted = `${micrometerState.value.toFixed(2)} mm`;
  if (hudState.micrometerReading !== formatted) {
    hudState.micrometerReading = formatted;
    if (hudMicrometer) {
      hudMicrometer.textContent = formatted;
    }
    if (dialMeasurementValue) {
      dialMeasurementValue.textContent = formatted;
    }
  }

  micrometerState.dialAngle = (micrometerState.displayValue / micrometerState.max) * 360;
  if (micrometerDialRotor) {
    micrometerDialRotor.setAttribute(
      "transform",
      `rotate(${micrometerState.dialAngle.toFixed(2)} 60 60)`
    );
  }
  if (micrometerScaleFill) {
    const percent = (micrometerState.displayValue / micrometerState.max) * 100;
    micrometerScaleFill.style.width = `${percent.toFixed(2)}%`;
  }

  syncBridgeCalibration();
}

/**
 * Smoothly updates the micrometer dial value and eases the rotary animation.
 */
function updateMicrometerDial(dt) {
  const dialDirection = (keysPressed.dialUp ? 1 : 0) - (keysPressed.dialDown ? 1 : 0);

  if (dialDirection !== 0) {
    micrometerState.value += dialDirection * micrometerState.adjustSpeed * dt;
    micrometerState.value = Math.max(
      micrometerState.min,
      Math.min(micrometerState.max, micrometerState.value)
    );
  }

  const diff = micrometerState.value - micrometerState.displayValue;
  if (Math.abs(diff) > 0.001) {
    micrometerState.displayValue += diff * Math.min(1, dt * 16);
  } else {
    micrometerState.displayValue = micrometerState.value;
  }

  renderMicrometerDial();
}

/**
 * Shows the attempt failure or success overlay on top of the canvas.
 */
function showAttemptOutcome(outcome, badgeText, titleText, messageText) {
  if (attemptCard) {
    attemptCard.classList.toggle("is-failure", outcome === "failed");
    attemptCard.classList.toggle("is-success", outcome === "won");
  }
  if (attemptBadge) {
    attemptBadge.textContent = badgeText;
  }
  if (attemptTitle) {
    attemptTitle.textContent = titleText;
  }
  if (attemptMessage) {
    attemptMessage.textContent = messageText;
  }
  if (attemptRestartBtn) {
    attemptRestartBtn.textContent = outcome === "won" ? "Play Level 1 Again" : "Retry Level 1";
  }
  if (attemptOverlay) {
    attemptOverlay.classList.remove("is-hidden");
  }
}

/**
 * Hides the attempt outcome overlay.
 */
function hideAttemptOutcome() {
  if (attemptOverlay) {
    attemptOverlay.classList.add("is-hidden");
  }
}

/**
 * Determines the supporting floor Y under the marble's horizontal center, or null if unsupported.
 */
function getSupportSurfaceY(marble) {
  const { startPlatform, bridge, destPlatform } = arena;
  const x = marble.x;

  if (x >= startPlatform.x && x <= startPlatform.x + startPlatform.width) {
    return startPlatform.y;
  }

  if (x >= destPlatform.x && x <= destPlatform.x + destPlatform.width) {
    return destPlatform.y;
  }

  if (x > bridge.x && x < bridge.x + bridge.width) {
    // Only a calibrated bridge safely supports the marble across the canyon gap
    if (bridge.isCalibrated) {
      return bridge.y;
    }
  }

  return null;
}

/**
 * Updates marble horizontal velocity, bridge edge collisions, gravity fall, and goal checks.
 */
function updateMarbleMovement(dt) {
  if (attemptState !== "playing") {
    return;
  }

  const marble = arena.marble;
  const { startPlatform, bridge, destPlatform } = arena;
  const direction = (keysPressed.right ? 1 : 0) - (keysPressed.left ? 1 : 0);

  if (direction !== 0) {
    marble.vx += direction * marble.acceleration * dt;
    marble.vx = Math.max(-marble.maxSpeed, Math.min(marble.maxSpeed, marble.vx));
  } else if (marble.vx !== 0) {
    const decel = marble.friction * dt;
    if (Math.abs(marble.vx) <= decel) {
      marble.vx = 0;
    } else {
      marble.vx -= Math.sign(marble.vx) * decel;
    }
  }

  const prevX = marble.x;
  let nextX = marble.x + marble.vx * dt;
  let blockedByEdge = false;

  // Collision against raised uncalibrated bridge left edge while on the starting platform
  if (
    !bridge.isCalibrated &&
    bridge.y < startPlatform.y &&
    marble.y + marble.radius > bridge.y + 2 &&
    marble.y - marble.radius < bridge.y + bridge.height &&
    marble.x <= bridge.x &&
    nextX + marble.radius > bridge.x
  ) {
    nextX = bridge.x - marble.radius;
    marble.vx = 0;
    blockedByEdge = true;
  }

  // Collision against raised uncalibrated bridge right edge while on the destination platform
  if (
    !bridge.isCalibrated &&
    bridge.y < destPlatform.y &&
    marble.y + marble.radius > bridge.y + 2 &&
    marble.y - marble.radius < bridge.y + bridge.height &&
    marble.x >= bridge.x + bridge.width &&
    nextX - marble.radius < bridge.x + bridge.width
  ) {
    nextX = bridge.x + bridge.width + marble.radius;
    marble.vx = 0;
    blockedByEdge = true;
  }

  // Prevent tunneling horizontally into platform side walls once falling inside the canyon
  if (marble.y + marble.radius > startPlatform.y + 4) {
    const startRightEdge = startPlatform.x + startPlatform.width;
    if (marble.x >= startRightEdge && nextX - marble.radius < startRightEdge) {
      nextX = startRightEdge + marble.radius;
      marble.vx = 0;
    }
    if (marble.x <= destPlatform.x && nextX + marble.radius > destPlatform.x) {
      nextX = destPlatform.x - marble.radius;
      marble.vx = 0;
    }
  }

  // Keep marble within outer horizontal arena limits
  marble.x = Math.max(marble.radius, Math.min(ARENA_CONFIG.width - marble.radius, nextX));

  // Resolve vertical support or canyon gravity fall
  const supportY = getSupportSurfaceY(marble);
  if (supportY !== null && marble.y + marble.radius <= supportY + 10 && marble.vy >= 0) {
    marble.y = supportY - marble.radius;
    marble.vy = 0;
    marble.isGrounded = true;
  } else {
    marble.isGrounded = false;
    marble.vy += marble.gravity * dt;
    marble.y += marble.vy * dt;
  }

  // Rotate marble proportional to horizontal distance traveled
  const deltaX = marble.x - prevX;
  marble.rotation += deltaX / marble.radius;

  // 1. Check if marble fell off the bridge or platform into the canyon
  if (!marble.isGrounded && marble.y - marble.radius > 410) {
    attemptState = "failed";
    marble.vx = 0;
    marble.vy = 0;
    clearMovementKeys();
    hudState.marbleStatus = "Fell";
    if (hudMarbleStatus) {
      hudMarbleStatus.textContent = "Fell";
    }
    if (statusElement) {
      statusElement.textContent = "Failed — Marble Fell";
    }
    showAttemptOutcome(
      "failed",
      "Attempt Failed",
      "The Marble Fell!",
      "Calibrate the sandstone bridge to 65.00 mm and stay on the platforms before crossing."
    );
    return;
  }

  // 2. Check if marble safely reached the destination glyph on the destination platform
  const glyphCenterX = destPlatform.x + destPlatform.width / 2;
  if (
    marble.isGrounded &&
    marble.x >= destPlatform.x &&
    marble.x <= destPlatform.x + destPlatform.width &&
    Math.abs(marble.x - glyphCenterX) <= 26
  ) {
    attemptState = "won";
    marble.vx = 0;
    marble.vy = 0;
    clearMovementKeys();
    hudState.score += 100;
    hudState.marbleStatus = "Reached Glyph!";
    updateHud();
    if (statusElement) {
      statusElement.textContent = "Destination Reached!";
    }
    showAttemptOutcome(
      "won",
      "Level 1 Complete",
      "Destination Reached!",
      "You calibrated the sandstone bridge and guided the marble safely to the glyph! (+100 Score)"
    );
    return;
  }

  // 3. Sync HUD marble status during active movement
  let nextStatus = "Stationary";
  if (blockedByEdge) {
    nextStatus = "Blocked by Bridge";
  } else if (!marble.isGrounded) {
    nextStatus = "Falling";
  } else if (marble.vx > 5) {
    nextStatus = "Rolling Right";
  } else if (marble.vx < -5) {
    nextStatus = "Rolling Left";
  }

  if (hudState.marbleStatus !== nextStatus) {
    hudState.marbleStatus = nextStatus;
    if (hudMarbleStatus) {
      hudMarbleStatus.textContent = nextStatus;
    }
  }
}

/**
 * Runs the smooth requestAnimationFrame loop while the game screen is active.
 */
function gameLoop(timestamp) {
  if (!isGameScreenActive()) {
    animationFrameId = null;
    return;
  }

  if (!lastFrameTime) {
    lastFrameTime = timestamp;
  }
  const dt = Math.min((timestamp - lastFrameTime) / 1000, 0.05);
  lastFrameTime = timestamp;

  if (attemptState === "playing") {
    updateMarbleMovement(dt);
    updateMicrometerDial(dt);
  }

  const ctx = setupCanvas(canvas);
  if (ctx) {
    renderArena(ctx, ARENA_CONFIG.width, ARENA_CONFIG.height);
  }

  animationFrameId = window.requestAnimationFrame(gameLoop);
}

/**
 * Starts the animation loop if it is not already running.
 */
function startGameLoop() {
  if (animationFrameId !== null) {
    return;
  }
  lastFrameTime = 0;
  animationFrameId = window.requestAnimationFrame(gameLoop);
}

/**
 * Stops the animation loop when leaving the game screen.
 */
function stopGameLoop() {
  if (animationFrameId !== null) {
    window.cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
  }
  lastFrameTime = 0;
}

/**
 * Restarts the current attempt. After winning, resets the dial for a fresh calibration;
 * after failing, preserves the dial position so the player can adjust from their last setting.
 */
function restartAttempt() {
  const wasWin = attemptState === "won";
  clearMovementKeys();
  attemptState = "playing";
  arena.marble.x = arena.marble.startX;
  arena.marble.y = arena.marble.startY;
  arena.marble.vx = 0;
  arena.marble.vy = 0;
  arena.marble.isGrounded = true;
  arena.marble.rotation = 0;
  if (wasWin) {
    micrometerState.value = 0;
    micrometerState.displayValue = 0;
    micrometerState.dialAngle = 0;
    renderMicrometerDial();
  }
  hudState.marbleStatus = "Stationary";
  hideAttemptOutcome();
  updateHud();
  initCanvasScene();
}

/**
 * Resets the marble, dial, score, and HUD values, and re-renders the sandstone arena.
 */
function resetGame() {
  clearMovementKeys();
  attemptState = "playing";
  arena.marble.x = arena.marble.startX;
  arena.marble.y = arena.marble.startY;
  arena.marble.vx = 0;
  arena.marble.vy = 0;
  arena.marble.isGrounded = true;
  arena.marble.rotation = 0;
  micrometerState.value = 0;
  micrometerState.displayValue = 0;
  micrometerState.dialAngle = 0;
  hudState.score = 0;
  hudState.marbleStatus = "Stationary";
  hideAttemptOutcome();
  renderMicrometerDial();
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
  restartAttempt();
  startGameLoop();
}

/**
 * Returns from the Game Screen back to the Main Menu.
 */
function openMainMenu() {
  stopGameLoop();
  clearMovementKeys();
  arena.marble.vx = 0;
  arena.marble.vy = 0;
  hudState.marbleStatus = "Stationary";
  hideAttemptOutcome();
  updateHud();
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

  if (attemptRestartBtn) {
    attemptRestartBtn.addEventListener("click", restartAttempt);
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
      return;
    }

    if (!isGameScreenActive()) {
      return;
    }

    if (attemptState !== "playing" && (event.key === "r" || event.key === "R")) {
      restartAttempt();
      return;
    }

    const target = event.target;
    const isTypingTarget =
      target instanceof HTMLElement &&
      (target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.tagName === "SELECT" ||
        target.isContentEditable);
    if (isTypingTarget) {
      return;
    }

    const scrollKeys = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"];
    if (scrollKeys.includes(event.key)) {
      event.preventDefault();
    } else if (event.key === " " && !(target instanceof HTMLButtonElement)) {
      event.preventDefault();
    }

    const isLeftKey =
      event.key === "ArrowLeft" || event.key === "a" || event.key === "A" || event.code === "KeyA";
    const isRightKey =
      event.key === "ArrowRight" || event.key === "d" || event.key === "D" || event.code === "KeyD";
    const isDialUpKey =
      event.key === "ArrowUp" || event.key === "w" || event.key === "W" || event.code === "KeyW";
    const isDialDownKey =
      event.key === "ArrowDown" || event.key === "s" || event.key === "S" || event.code === "KeyS";

    if (isLeftKey) {
      keysPressed.left = true;
      syncKeyHints();
    } else if (isRightKey) {
      keysPressed.right = true;
      syncKeyHints();
    } else if (isDialUpKey) {
      keysPressed.dialUp = true;
      syncKeyHints();
    } else if (isDialDownKey) {
      keysPressed.dialDown = true;
      syncKeyHints();
    }
  });

  document.addEventListener("keyup", (event) => {
    const isLeftKey =
      event.key === "ArrowLeft" || event.key === "a" || event.key === "A" || event.code === "KeyA";
    const isRightKey =
      event.key === "ArrowRight" || event.key === "d" || event.key === "D" || event.code === "KeyD";
    const isDialUpKey =
      event.key === "ArrowUp" || event.key === "w" || event.key === "W" || event.code === "KeyW";
    const isDialDownKey =
      event.key === "ArrowDown" || event.key === "s" || event.key === "S" || event.code === "KeyS";

    if (isLeftKey) {
      keysPressed.left = false;
      syncKeyHints();
    } else if (isRightKey) {
      keysPressed.right = false;
      syncKeyHints();
    } else if (isDialUpKey) {
      keysPressed.dialUp = false;
      syncKeyHints();
    } else if (isDialDownKey) {
      keysPressed.dialDown = false;
      syncKeyHints();
    }
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      clearMovementKeys();
      lastFrameTime = 0;
    }
  });

  window.addEventListener("blur", clearMovementKeys);

  // Keep canvas crisp if device pixel ratio or viewport changes
  window.addEventListener("resize", initCanvasScene);

  // Sync HUD defaults, micrometer dial, and render the initial canvas arena
  renderMicrometerDial();
  updateHud();
  initCanvasScene();
}

// Start the app once the deferred script executes
initApp();
