// Grab the <canvas> element and info elements from index.html
const canvas = document.getElementById("gameCanvas");
const statusElement = document.getElementById("gameStatus");
const dimensionsElement = document.getElementById("canvasDimensions");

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
  ctx.fillText("Phase 1 · Checkpoint 3 — Sandstone Placeholder Scene", 24, 54);
}

/**
 * Renders the full Phase 1 Checkpoint 3 placeholder scene.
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
 * Initializes the canvas and updates the basic game info on the page.
 */
function initGame() {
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
    statusElement.textContent = "Ready";
  }
}

// Initialize once the deferred script executes
initGame();
