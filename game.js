// Grab the <canvas> element and info elements from index.html
const canvas = document.getElementById("gameCanvas");
const statusElement = document.getElementById("gameStatus");
const dimensionsElement = document.getElementById("canvasDimensions");

/**
 * Draws the initial Glyph Micrometer game screen.
 */
function drawInitialScreen(ctx, width, height) {
  // 1. Fill the background
  ctx.fillStyle = "#111827";
  ctx.fillRect(0, 0, width, height);

  // 2. Draw a subtle background grid (gives a precision/micrometer feel)
  ctx.strokeStyle = "#1e293b";
  ctx.lineWidth = 1;
  const gridSize = 40;

  for (let x = gridSize; x < width; x += gridSize) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }

  for (let y = gridSize; y < height; y += gridSize) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // 3. Draw a simple centerpiece reticle and placeholder glyph
  const centerX = width / 2;
  const centerY = height / 2 - 20;

  ctx.strokeStyle = "#38bdf8";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(centerX, centerY, 55, 0, Math.PI * 2);
  ctx.stroke();

  // Inner diamond shape as a simple placeholder glyph
  ctx.strokeStyle = "#facc15";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(centerX, centerY - 30);
  ctx.lineTo(centerX + 30, centerY);
  ctx.lineTo(centerX, centerY + 30);
  ctx.lineTo(centerX - 30, centerY);
  ctx.closePath();
  ctx.stroke();

  // 4. Draw the game title and checkpoint status text
  ctx.textAlign = "center";

  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 36px system-ui, sans-serif";
  ctx.fillText("GLYPH MICROMETER", centerX, centerY + 95);

  ctx.fillStyle = "#94a3b8";
  ctx.font = "16px system-ui, sans-serif";
  ctx.fillText("Phase 1 - Checkpoint 2: Canvas Container & Info Ready", centerX, centerY + 128);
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

  drawInitialScreen(ctx, canvas.width, canvas.height);

  if (statusElement) {
    statusElement.textContent = "Ready";
  }
}

// Start initialization once the script runs
initGame();
