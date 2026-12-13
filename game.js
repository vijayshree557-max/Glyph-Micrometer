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
const levelMapGrid = document.getElementById("levelMapGrid");
const levelMapProgressText = document.getElementById("levelMapProgressText");
const levelMapProgressFill = document.getElementById("levelMapProgressFill");
const resetProgressBtn = document.getElementById("resetProgressBtn");
const resetConfirmBox = document.getElementById("resetConfirmBox");
const confirmResetProgressBtn = document.getElementById("confirmResetProgressBtn");
const cancelResetProgressBtn = document.getElementById("cancelResetProgressBtn");

// Grab HUD elements and Reset button from index.html
const gameHud = document.getElementById("gameHud");
const hudLevel = document.getElementById("hudLevel");
const hudScore = document.getElementById("hudScore");
const hudMarbleStatus = document.getElementById("hudMarbleStatus");
const hudMicrometer = document.getElementById("hudMicrometer");
const resetGameBtn = document.getElementById("resetGameBtn");
const gameLevelSubtitle = document.getElementById("gameLevelSubtitle");
const levelObjectiveText = document.getElementById("levelObjectiveText");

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
const touchLeftBtn = document.getElementById("touchLeftBtn");
const touchRightBtn = document.getElementById("touchRightBtn");
const touchDialDownBtn = document.getElementById("touchDialDownBtn");
const touchDialUpBtn = document.getElementById("touchDialUpBtn");

const micrometerDialRotor = document.getElementById("micrometerDialRotor");
const dialMeasurementValue = document.getElementById("dialMeasurementValue");
const micrometerScaleFill = document.getElementById("micrometerScaleFill");
const bridgeCalibrationValue = document.getElementById("bridgeCalibrationValue");
const bridgeCalibrationBadge = document.getElementById("bridgeCalibrationBadge");
const bridgeSelectorRow = document.getElementById("bridgeSelectorRow");
const selectBridge1Btn = document.getElementById("selectBridge1Btn");
const selectBridge2Btn = document.getElementById("selectBridge2Btn");
const selectBridge3Btn = document.getElementById("selectBridge3Btn");
const keyHint3 = document.getElementById("keyHint3");
const nodeControlRow = document.getElementById("nodeControlRow");
const nodePill1 = document.getElementById("nodePill1");
const nodePill2 = document.getElementById("nodePill2");
const nodePill3 = document.getElementById("nodePill3");
const lockNodeBtn = document.getElementById("lockNodeBtn");

const attemptOverlay = document.getElementById("attemptOverlay");
const attemptCard = attemptOverlay ? attemptOverlay.querySelector(".attempt-card") : null;
const victoryCrown = document.getElementById("victoryCrown");
const attemptBadge = document.getElementById("attemptBadge");
const attemptTitle = document.getElementById("attemptTitle");
const attemptStats = document.getElementById("attemptStats");
const completedLevelValue = document.getElementById("completedLevelValue");
const completedScoreValue = document.getElementById("completedScoreValue");
const completedBestScoreValue = document.getElementById("completedBestScoreValue");
const expeditionStat = document.getElementById("expeditionStat");
const completedExpeditionValue = document.getElementById("completedExpeditionValue");
const attemptMessage = document.getElementById("attemptMessage");
const victoryLevelsSection = document.getElementById("victoryLevelsSection");
const victoryLevelsCount = document.getElementById("victoryLevelsCount");
const victoryLevelsGrid = document.getElementById("victoryLevelsGrid");
const attemptRestartBtn = document.getElementById("attemptRestartBtn");
const nextLevelBtn = document.getElementById("nextLevelBtn");
const playAgainBtn = document.getElementById("playAgainBtn");
const victoryLevelMapBtn = document.getElementById("victoryLevelMapBtn");

const PROGRESS_STORAGE_KEY = "glyphMicrometerProgress";
let highestUnlockedLevel = 1;
const completedLevels = new Set();
let bestScores = {};
let savedSelectedLevel = 1;

// Logical canvas dimensions
const ARENA_CONFIG = {
  width: 800,
  height: 500
};

// Full 10-level expedition map metadata
const LEVEL_MAP = [
  { number: 1, name: "Basic Calibration", desc: "Calibrate one sandstone bridge" },
  { number: 2, name: "Two Bridge Challenge", desc: "Calibrate two separate bridges" },
  { number: 3, name: "Multiple Bridges", desc: "Three stepped sanctum bridges" },
  { number: 4, name: "Desert Wind", desc: "Twin bridges in gentle wind" },
  { number: 5, name: "Timing Challenge", desc: "Calibrate a moving sandstone bridge" },
  { number: 6, name: "Multi-Node Control", desc: "Calibrate 3 ordered bridge nodes" },
  { number: 7, name: "Tide Current", desc: "Three bridges over shifting tide" },
  { number: 8, name: "Combined Obstacles", desc: "Wind, tide, timing & 3 bridges" },
  { number: 9, name: "Advanced Strategy", desc: "Plan sequence: B2 → B3 → B1" },
  { number: 10, name: "Crown of the Micrometer", desc: "Final Master Challenge" }
];

// Level configurations (Level 1 preserved identically; Level 2 adds two separate bridges)
const LEVELS = {
  1: {
    number: 1,
    name: "Basic Calibration",
    subtitle: "Level 1 · Basic Calibration — Sunlit Span",
    arenaTitle: "LEVEL 1 · BASIC CALIBRATION",
    arenaHint: "Objective: Calibrate bridge (65.00 mm) → Roll across to GLYPH",
    objectiveHtml:
      "Calibrate the sandstone bridge to <strong>65.00 mm</strong> (↑/↓ or W/S), then roll the marble across to the destination glyph (←/→ or A/D).",
    failTip: "Calibrate the sandstone bridge to 65.00 mm and stay on the platforms before crossing.",
    winMessage:
      "You calibrated the sandstone bridge and guided the marble safely to the glyph!",
    rewardScore: 100,
    startPlatform: { x: 64, y: 310, width: 176, height: 190, label: "START" },
    middlePlatforms: [],
    destPlatform: { x: 544, y: 310, width: 192, height: 190, label: "GLYPH" },
    bridges: [
      {
        id: 1,
        label: "BRIDGE",
        x: 240,
        width: 304,
        height: 18,
        minY: 268,
        maxY: 388,
        targetY: 310,
        targetValue: 65,
        tolerance: 2.0
      }
    ],
    marbleStart: { x: 152, y: 294 }
  },
  2: {
    number: 2,
    name: "Two Bridge Challenge",
    subtitle: "Level 2 · Two Bridge Challenge — Twin Spans",
    arenaTitle: "LEVEL 2 · TWO BRIDGE CHALLENGE",
    arenaHint: "Objective: Calibrate B1 (40.00 mm) & B2 (75.00 mm) → Roll to GLYPH",
    objectiveHtml:
      "Calibrate <strong>Bridge 1 (40.00 mm)</strong> and <strong>Bridge 2 (75.00 mm)</strong> (switch with <strong>1 / 2</strong> or <strong>Tab</strong>), then cross both spans to the glyph.",
    failTip:
      "Calibrate Bridge 1 to 40.00 mm and Bridge 2 to 75.00 mm before crossing each canyon span.",
    winMessage:
      "You calibrated both sandstone bridges and guided the marble across the twin spans!",
    rewardScore: 200,
    startPlatform: { x: 40, y: 310, width: 120, height: 190, label: "START" },
    middlePlatforms: [{ x: 310, y: 310, width: 130, height: 190, label: "MID" }],
    destPlatform: { x: 590, y: 310, width: 170, height: 190, label: "GLYPH" },
    bridges: [
      {
        id: 1,
        label: "B1",
        x: 160,
        width: 150,
        height: 18,
        minY: 250,
        maxY: 350,
        targetY: 310,
        targetValue: 40,
        tolerance: 2.0
      },
      {
        id: 2,
        label: "B2",
        x: 440,
        width: 150,
        height: 18,
        minY: 270,
        maxY: 430,
        targetY: 310,
        targetValue: 75,
        tolerance: 2.0
      }
    ],
    marbleStart: { x: 100, y: 294 }
  },
  3: {
    number: 3,
    name: "Multiple Bridges",
    subtitle: "Level 3 · Multiple Bridges — Stepped Sanctum",
    arenaTitle: "LEVEL 3 · MULTIPLE BRIDGES",
    arenaHint: "Objective: Align B1 (35 mm), B2 (80 mm) & B3 (55 mm) at each terrace → GLYPH",
    objectiveHtml:
      "Calibrate all three stepped bridges flush with each terrace: <strong>B1 (35.00 mm)</strong>, <strong>B2 (80.00 mm)</strong>, and <strong>B3 (55.00 mm)</strong>, then cross to the glyph.",
    failTip:
      "Align each bridge flush with the terrace you are leaving (35.00 mm, 80.00 mm, 55.00 mm) before rolling across.",
    winMessage:
      "You mastered all three stepped sandstone bridges and reached the sanctum glyph!",
    rewardScore: 300,
    startPlatform: { x: 24, y: 240, width: 92, height: 260, label: "START" },
    middlePlatforms: [
      { x: 224, y: 270, width: 96, height: 230, label: "STEP 1" },
      { x: 428, y: 300, width: 96, height: 200, label: "STEP 2" }
    ],
    destPlatform: { x: 632, y: 330, width: 144, height: 170, label: "GLYPH" },
    bridges: [
      {
        id: 1,
        label: "B1",
        x: 116,
        width: 108,
        height: 18,
        minY: 175,
        maxY: 275,
        targetY: 240,
        targetValue: 35,
        tolerance: 1.75
      },
      {
        id: 2,
        label: "B2",
        x: 320,
        width: 108,
        height: 18,
        minY: 250,
        maxY: 350,
        targetY: 270,
        targetValue: 80,
        tolerance: 1.75
      },
      {
        id: 3,
        label: "B3",
        x: 524,
        width: 108,
        height: 18,
        minY: 255,
        maxY: 355,
        targetY: 300,
        targetValue: 55,
        tolerance: 1.75
      }
    ],
    marbleStart: { x: 70, y: 224 }
  },
  4: {
    number: 4,
    name: "Desert Wind",
    subtitle: "Level 4 · Desert Wind — Headwind Crossing",
    arenaTitle: "LEVEL 4 · DESERT WIND",
    arenaHint: "Objective: Calibrate B1 (35.00 mm) & B2 (70.00 mm) · Counter westward wind!",
    objectiveHtml:
      "Calibrate <strong>Bridge 1 (35.00 mm)</strong> and <strong>Bridge 2 (70.00 mm)</strong>, then roll carefully against the <strong>gentle westward wind</strong> to the glyph.",
    failTip:
      "Calibrate B1 (35.00 mm) and B2 (70.00 mm) and hold Right (→ / D) steadily against the westward wind.",
    winMessage:
      "You countered the desert wind and crossed both sandstone bridges to the glyph!",
    rewardScore: 400,
    wind: {
      enabled: true,
      baseForce: -210,
      gustAmplitude: 55,
      gustSpeed: 1.5,
      drag: 2.8
    },
    startPlatform: { x: 40, y: 290, width: 120, height: 210, label: "START" },
    middlePlatforms: [{ x: 310, y: 290, width: 130, height: 210, label: "OASIS" }],
    destPlatform: { x: 590, y: 290, width: 170, height: 210, label: "GLYPH" },
    bridges: [
      {
        id: 1,
        label: "B1",
        x: 160,
        width: 150,
        height: 18,
        minY: 225,
        maxY: 325,
        targetY: 290,
        targetValue: 35,
        tolerance: 1.75
      },
      {
        id: 2,
        label: "B2",
        x: 440,
        width: 150,
        height: 18,
        minY: 260,
        maxY: 360,
        targetY: 290,
        targetValue: 70,
        tolerance: 1.75
      }
    ],
    marbleStart: { x: 100, y: 274 }
  },
  5: {
    number: 5,
    name: "Timing Challenge",
    subtitle: "Level 5 · Timing Challenge — Moving Bridge",
    arenaTitle: "LEVEL 5 · TIMING CHALLENGE",
    arenaHint: "Objective: Dial near 50.00 mm & cross during the cyan TIMING WINDOW → GLYPH",
    objectiveHtml:
      "Dial near <strong>50.00 mm</strong> (↑/↓ or W/S) so the slowly moving bridge enters the <strong>cyan Timing Window</strong>, then roll across to the glyph!",
    failTip:
      "Set the dial near 50.00 mm, watch the Timing Indicator enter the glowing center zone, and cross while aligned.",
    winMessage:
      "Perfect timing! You calibrated the moving bridge and crossed cleanly to the glyph!",
    rewardScore: 500,
    startPlatform: { x: 56, y: 310, width: 224, height: 190, label: "START" },
    middlePlatforms: [],
    destPlatform: { x: 520, y: 310, width: 224, height: 190, label: "GLYPH" },
    bridges: [
      {
        id: 1,
        label: "TIMING BRIDGE",
        x: 280,
        width: 240,
        height: 18,
        minY: 230,
        maxY: 390,
        targetY: 310,
        targetValue: 50,
        tolerance: 2.0,
        moving: {
          enabled: true,
          amplitude: 32,
          speed: 0.6,
          windowPx: 15
        }
      }
    ],
    marbleStart: { x: 168, y: 294 }
  },
  6: {
    number: 6,
    name: "Multi-Node Control",
    subtitle: "Level 6 · Multi-Node Control — Ordered Nodes",
    arenaTitle: "LEVEL 6 · MULTI-NODE CONTROL",
    arenaHint: "Objective: Lock Node 1 (25 mm) → Node 2 (75 mm) → Node 3 (45 mm) in order!",
    objectiveHtml:
      "Calibrate and lock <strong>Node 1 (25.00 mm) → Node 2 (75.00 mm) → Node 3 (45.00 mm)</strong> in order using <strong>Lock Node (Space)</strong>, then roll to the glyph!",
    failTip:
      "Align the active node to its target (25 → 75 → 45 mm) before pressing Lock Node (Space), and lock all 3 nodes before crossing.",
    winMessage:
      "Masterful calibration! You locked all three bridge nodes in order and reached the glyph!",
    rewardScore: 600,
    multiNode: true,
    startPlatform: { x: 40, y: 310, width: 140, height: 190, label: "START" },
    middlePlatforms: [],
    destPlatform: { x: 600, y: 310, width: 160, height: 190, label: "GLYPH" },
    bridges: [
      {
        id: 1,
        label: "NODE 1",
        x: 180,
        width: 140,
        height: 18,
        minY: 235,
        maxY: 335,
        targetY: 310,
        targetValue: 25,
        tolerance: 1.75
      },
      {
        id: 2,
        label: "NODE 2",
        x: 320,
        width: 140,
        height: 18,
        minY: 285,
        maxY: 385,
        targetY: 310,
        targetValue: 75,
        tolerance: 1.75
      },
      {
        id: 3,
        label: "NODE 3",
        x: 460,
        width: 140,
        height: 18,
        minY: 255,
        maxY: 355,
        targetY: 310,
        targetValue: 45,
        tolerance: 1.75
      }
    ],
    marbleStart: { x: 110, y: 294 }
  },
  7: {
    number: 7,
    name: "Tide Current",
    subtitle: "Level 7 · Tide Current — Oasis Canal",
    arenaTitle: "LEVEL 7 · TIDE CURRENT",
    arenaHint: "Objective: Calibrate B1 (25 mm), B2 (70 mm) & B3 (45 mm) · Watch tide direction!",
    objectiveHtml:
      "Calibrate <strong>B1 (25.00 mm)</strong>, <strong>B2 (70.00 mm)</strong>, and <strong>B3 (45.00 mm)</strong>, then guide the marble carefully through the <strong>alternating tide current</strong>!",
    failTip:
      "Calibrate all three bridges (25, 70, 45 mm) and counter sudden Eastward or Westward tide surges before crossing.",
    winMessage:
      "You mastered the shifting oasis tide and crossed all three bridges to the glyph!",
    rewardScore: 700,
    tide: {
      enabled: true,
      maxForce: 195,
      cycleSpeed: 0.84,
      drag: 2.8
    },
    startPlatform: { x: 24, y: 295, width: 92, height: 205, label: "START" },
    middlePlatforms: [
      { x: 224, y: 295, width: 96, height: 205, label: "PIER 1" },
      { x: 428, y: 295, width: 96, height: 205, label: "PIER 2" }
    ],
    destPlatform: { x: 632, y: 295, width: 144, height: 205, label: "GLYPH" },
    bridges: [
      {
        id: 1,
        label: "B1",
        x: 116,
        width: 108,
        height: 18,
        minY: 220,
        maxY: 320,
        targetY: 295,
        targetValue: 25,
        tolerance: 1.75
      },
      {
        id: 2,
        label: "B2",
        x: 320,
        width: 108,
        height: 18,
        minY: 265,
        maxY: 365,
        targetY: 295,
        targetValue: 70,
        tolerance: 1.75
      },
      {
        id: 3,
        label: "B3",
        x: 524,
        width: 108,
        height: 18,
        minY: 240,
        maxY: 340,
        targetY: 295,
        targetValue: 45,
        tolerance: 1.75
      }
    ],
    marbleStart: { x: 70, y: 279 }
  },
  8: {
    number: 8,
    name: "Combined Obstacles",
    subtitle: "Level 8 · Combined Obstacles — Wind, Tide & Timing",
    arenaTitle: "LEVEL 8 · COMBINED OBSTACLES",
    arenaHint: "Objective: B1 (30 mm) · Moving B2 (75 mm) · B3 (60 mm) · Counter Wind & Tide!",
    objectiveHtml:
      "Plan across <strong>B1 (30.00 mm)</strong>, <strong>Moving B2 (75.00 mm)</strong>, and <strong>B3 (60.00 mm)</strong> while balancing <strong>desert wind & shifting tide</strong>!",
    failTip:
      "Calibrate B1 (30 mm), time Moving B2 (75 mm), and align B3 (60 mm) while countering wind and tide currents.",
    winMessage:
      "Remarkable precision! You conquered wind, tide, and timing across all three bridges!",
    rewardScore: 800,
    wind: {
      enabled: true,
      baseForce: -115,
      gustAmplitude: 35,
      gustSpeed: 1.3,
      drag: 2.9
    },
    tide: {
      enabled: true,
      maxForce: 135,
      cycleSpeed: 0.78,
      drag: 2.9
    },
    startPlatform: { x: 24, y: 265, width: 92, height: 235, label: "START" },
    middlePlatforms: [
      { x: 224, y: 295, width: 96, height: 205, label: "STEP 1" },
      { x: 428, y: 315, width: 96, height: 185, label: "OASIS" }
    ],
    destPlatform: { x: 632, y: 335, width: 144, height: 165, label: "GLYPH" },
    bridges: [
      {
        id: 1,
        label: "B1",
        x: 116,
        width: 108,
        height: 18,
        minY: 195,
        maxY: 295,
        targetY: 265,
        targetValue: 30,
        tolerance: 1.65
      },
      {
        id: 2,
        label: "B2",
        x: 320,
        width: 108,
        height: 18,
        minY: 270,
        maxY: 370,
        targetY: 295,
        targetValue: 75,
        tolerance: 1.75,
        moving: {
          enabled: true,
          amplitude: 26,
          speed: 0.62,
          windowPx: 15
        }
      },
      {
        id: 3,
        label: "B3",
        x: 524,
        width: 108,
        height: 18,
        minY: 275,
        maxY: 375,
        targetY: 315,
        targetValue: 60,
        tolerance: 1.65
      }
    ],
    marbleStart: { x: 70, y: 249 }
  },
  9: {
    number: 9,
    name: "Advanced Strategy",
    subtitle: "Level 9 · Advanced Strategy — Sequenced Bridges",
    arenaTitle: "LEVEL 9 · ADVANCED STRATEGY",
    arenaHint: "Sequence: Lock B2 (85 mm) → B3 (50 mm) → B1 (20 mm) · Counter Wind & Tide!",
    objectiveHtml:
      "Plan & lock in sequence: <strong>B2 (85.00 mm) → B3 (50.00 mm) → B1 (20.00 mm)</strong> (press <strong>Space</strong>), then cross all three spans against <strong>wind & tide</strong>!",
    failTip:
      "Lock the bridges in strict sequence (B2 85 mm → B3 50 mm → B1 20 mm) before crossing through the wind and tide.",
    winMessage:
      "Brilliant strategy! You executed the exact calibration sequence and conquered wind & tide!",
    rewardScore: 900,
    multiNode: true,
    calibrationOrder: [1, 2, 0],
    wind: {
      enabled: true,
      baseForce: -125,
      gustAmplitude: 35,
      gustSpeed: 1.35,
      drag: 2.9
    },
    tide: {
      enabled: true,
      maxForce: 145,
      cycleSpeed: 0.82,
      drag: 2.9
    },
    startPlatform: { x: 24, y: 270, width: 92, height: 230, label: "START" },
    middlePlatforms: [
      { x: 224, y: 295, width: 96, height: 205, label: "PIER 1" },
      { x: 428, y: 315, width: 96, height: 185, label: "PIER 2" }
    ],
    destPlatform: { x: 632, y: 335, width: 144, height: 165, label: "GLYPH" },
    bridges: [
      {
        id: 1,
        label: "B1",
        x: 116,
        width: 108,
        height: 18,
        minY: 190,
        maxY: 290,
        targetY: 270,
        targetValue: 20,
        tolerance: 1.5
      },
      {
        id: 2,
        label: "B2",
        x: 320,
        width: 108,
        height: 18,
        minY: 280,
        maxY: 380,
        targetY: 295,
        targetValue: 85,
        tolerance: 1.5
      },
      {
        id: 3,
        label: "B3",
        x: 524,
        width: 108,
        height: 18,
        minY: 265,
        maxY: 365,
        targetY: 315,
        targetValue: 50,
        tolerance: 1.5
      }
    ],
    marbleStart: { x: 70, y: 254 }
  },
  10: {
    number: 10,
    name: "Crown of the Micrometer",
    subtitle: "Level 10 · Crown of the Micrometer — Final Master Challenge",
    arenaTitle: "LEVEL 10 · CROWN OF THE MICROMETER",
    arenaHint:
      "Objective: Lock N3 (80 mm) → N1 (40 mm) → N2 (50 mm), then cross wind, tide & moving N2!",
    objectiveHtml:
      "Final Master Trial: Lock nodes in order <strong>N3 (80.00 mm) → N1 (40.00 mm) → N2 (50.00 mm)</strong> using <strong>Lock Node (Space)</strong>, then guide the marble across <strong>desert wind, tide current &amp; moving Bridge N2</strong> to claim the Crown!",
    failTip:
      "Lock N3 (80 mm) → N1 (40 mm) → N2 (50 mm) in sequence, wait for N2's cyan timing window before crossing, and counter the wind and tide.",
    winMessage:
      "Grand Triumph! You conquered every trial of the Glyph Micrometer—multi-node order, desert wind, shifting tide, and moving bridge timing!",
    rewardScore: 1000,
    isFinalLevel: true,
    multiNode: true,
    calibrationOrder: [2, 0, 1],
    wind: {
      enabled: true,
      baseForce: -110,
      gustAmplitude: 35,
      gustSpeed: 1.25,
      drag: 2.9
    },
    tide: {
      enabled: true,
      maxForce: 130,
      cycleSpeed: 0.75,
      drag: 2.9
    },
    startPlatform: { x: 24, y: 275, width: 92, height: 225, label: "START" },
    middlePlatforms: [
      { x: 224, y: 295, width: 96, height: 205, label: "SANCTUM 1" },
      { x: 428, y: 315, width: 96, height: 185, label: "SANCTUM 2" }
    ],
    destPlatform: { x: 632, y: 340, width: 144, height: 160, label: "CROWN" },
    bridges: [
      {
        id: 1,
        label: "N1",
        x: 116,
        width: 108,
        height: 18,
        minY: 215,
        maxY: 315,
        targetY: 275,
        targetValue: 40,
        tolerance: 1.5
      },
      {
        id: 2,
        label: "N2",
        x: 320,
        width: 108,
        height: 18,
        minY: 235,
        maxY: 355,
        targetY: 295,
        targetValue: 50,
        tolerance: 1.75,
        moving: {
          enabled: true,
          amplitude: 25,
          speed: 0.64,
          windowPx: 15
        }
      },
      {
        id: 3,
        label: "N3",
        x: 524,
        width: 108,
        height: 18,
        minY: 295,
        maxY: 395,
        targetY: 315,
        targetValue: 80,
        tolerance: 1.5
      }
    ],
    marbleStart: { x: 70, y: 259 }
  }
};

const hudState = {
  levelNumber: 1,
  levelName: LEVELS[1].name,
  score: 0,
  marbleStatus: "Stationary",
  micrometerReading: "0.00 mm"
};
let resetPulseTimeoutId = null;

const arena = {
  startPlatform: { ...LEVELS[1].startPlatform },
  middlePlatforms: [],
  destPlatform: { ...LEVELS[1].destPlatform },
  bridges: [],
  activeBridgeIndex: 0,
  calibrationStep: 0,
  autoSwitchedIndices: new Set(),
  hasMovedThisAttempt: false,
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

// Gentle desert wind animation state (active on levels with wind enabled)
const windState = {
  time: 0,
  currentForce: 0,
  particles: Array.from({ length: 18 }, (_, i) => ({
    x: (i * 47) % ARENA_CONFIG.width,
    y: 75 + ((i * 39) % 285),
    length: 22 + (i % 4) * 10,
    speed: 140 + (i % 5) * 28,
    alpha: 0.22 + (i % 3) * 0.1
  }))
};

// Oasis tide current animation state (active on levels with tide enabled)
const tideState = {
  time: 0,
  currentForce: 0,
  particles: Array.from({ length: 16 }, (_, i) => ({
    x: (i * 53) % ARENA_CONFIG.width,
    y: 95 + ((i * 41) % 275),
    length: 18 + (i % 3) * 10,
    speedFactor: 0.8 + (i % 4) * 0.2,
    alpha: 0.22 + (i % 3) * 0.1
  }))
};

/**
 * Computes vertical Y coordinate for a bridge from its dial value (0–100 mm) plus motion offset.
 */
function computeBridgeY(bridge, dialVal) {
  const ratio = dialVal / micrometerState.max;
  const baseY = bridge.maxY - ratio * (bridge.maxY - bridge.minY);
  return baseY + (bridge.oscOffset || 0);
}

/**
 * Returns the sum of saved best scores across all completed levels.
 */
function getTotalBestScore() {
  return Object.values(bestScores).reduce((sum, val) => sum + (Number(val) || 0), 0);
}

/**
 * Calculates score for completing a level based on base reward + calibration precision.
 */
function calculateAttemptScore(level) {
  let precisionRatioSum = 0;
  arena.bridges.forEach((bridge) => {
    const err = Math.abs(bridge.dialValue - bridge.targetValue);
    const accuracy = Math.max(0, 1 - err / bridge.tolerance);
    precisionRatioSum += accuracy;
  });
  const avgPrecision =
    arena.bridges.length > 0 ? precisionRatioSum / arena.bridges.length : 0;
  const precisionBonus = Math.round(avgPrecision * 50);
  return level.rewardScore + precisionBonus;
}

/**
 * Loads saved unlock, completion, best scores, and selected level safely from localStorage.
 */
function loadProgress() {
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) {
      return;
    }
    const parsed = JSON.parse(raw);
    if (typeof parsed.highestUnlockedLevel === "number") {
      highestUnlockedLevel = Math.max(
        1,
        Math.min(LEVEL_MAP.length, Math.floor(parsed.highestUnlockedLevel))
      );
    }
    if (Array.isArray(parsed.completedLevels)) {
      completedLevels.clear();
      parsed.completedLevels.forEach((lvl) => {
        const num = Number(lvl);
        if (num >= 1 && num <= LEVEL_MAP.length) {
          completedLevels.add(num);
        }
      });
    }
    if (completedLevels.size > 0) {
      const maxCompleted = Math.max(...completedLevels);
      highestUnlockedLevel = Math.max(
        highestUnlockedLevel,
        Math.min(LEVEL_MAP.length, maxCompleted + 1)
      );
    }
    if (parsed.bestScores && typeof parsed.bestScores === "object") {
      bestScores = {};
      Object.entries(parsed.bestScores).forEach(([key, val]) => {
        const lvl = Number(key);
        const scoreVal = Number(val);
        if (lvl >= 1 && lvl <= LEVEL_MAP.length && Number.isFinite(scoreVal) && scoreVal >= 0) {
          bestScores[lvl] = Math.floor(scoreVal);
        }
      });
    }
    if (typeof parsed.lastSelectedLevel === "number") {
      const cand = Math.floor(parsed.lastSelectedLevel);
      if (isLevelUnlocked(cand) && LEVELS[cand]) {
        savedSelectedLevel = cand;
      }
    }
    hudState.score = getTotalBestScore();
  } catch {
    // Ignore storage errors if unavailable
  }
}

/**
 * Saves unlock, completion, best scores, and last selected level safely to localStorage.
 */
function saveProgress() {
  try {
    window.localStorage.setItem(
      PROGRESS_STORAGE_KEY,
      JSON.stringify({
        highestUnlockedLevel,
        completedLevels: Array.from(completedLevels).sort((a, b) => a - b),
        bestScores,
        lastSelectedLevel: hudState.levelNumber
      })
    );
  } catch {
    // Ignore storage errors if unavailable
  }
}

/**
 * Marks a level completed, records its best score, and unlocks the next sequential level.
 */
function recordLevelCompletion(completedLevelNumber, attemptScore) {
  completedLevels.add(completedLevelNumber);

  const prevBest = bestScores[completedLevelNumber] || 0;
  const isNewBest = attemptScore > prevBest;
  if (isNewBest) {
    bestScores[completedLevelNumber] = attemptScore;
  }

  hudState.score = getTotalBestScore();

  const nextLevelNumber = Math.min(LEVEL_MAP.length, completedLevelNumber + 1);
  if (nextLevelNumber > highestUnlockedLevel) {
    highestUnlockedLevel = nextLevelNumber;
  }

  saveProgress();
  syncLevelSelectUI();

  return {
    bestScore: bestScores[completedLevelNumber],
    isNewBest
  };
}

/**
 * Shows or hides the Reset Progress confirmation box.
 */
function toggleResetConfirmation(show) {
  if (resetConfirmBox) {
    resetConfirmBox.classList.toggle("is-hidden", !show);
  }
}

/**
 * Clears all saved progress from state and localStorage after user confirmation.
 */
function confirmResetProgress() {
  completedLevels.clear();
  bestScores = {};
  highestUnlockedLevel = 1;
  savedSelectedLevel = 1;
  hudState.score = 0;

  try {
    window.localStorage.removeItem(PROGRESS_STORAGE_KEY);
  } catch {
    // Ignore storage errors if unavailable
  }

  toggleResetConfirmation(false);
  loadLevel(1);
  syncLevelSelectUI();
  if (levelSelectFeedback) {
    levelSelectFeedback.textContent =
      "All saved progress has been reset! Complete Level 1 to unlock Level 2.";
  }
}

/**
 * Returns true if the given level number has been unlocked by progression.
 */
function isLevelUnlocked(levelNumber) {
  return levelNumber >= 1 && levelNumber <= highestUnlockedLevel;
}

const LOCK_ICON_SVG =
  '<svg class="level-lock-icon" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M5 7V5a3 3 0 0 1 6 0v2h1a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1h1zm1.5 0h3V5a1.5 1.5 0 0 0-3 0v2z"/></svg>';

/**
 * Renders all 10 level cards into the Level Map grid and syncs unlock/completed status.
 */
function renderLevelMap() {
  if (!levelMapGrid) {
    return;
  }

  levelMapGrid.innerHTML = "";
  const unlockedCount = Math.min(highestUnlockedLevel, LEVEL_MAP.length);

  if (levelMapProgressText) {
    levelMapProgressText.textContent = `${completedLevels.size} Completed · ${unlockedCount} / ${LEVEL_MAP.length} Unlocked`;
  }
  if (levelMapProgressFill) {
    levelMapProgressFill.style.width = `${(unlockedCount / LEVEL_MAP.length) * 100}%`;
  }

  LEVEL_MAP.forEach((entry) => {
    const unlocked = isLevelUnlocked(entry.number);
    const completed = completedLevels.has(entry.number);
    const playable = Boolean(LEVELS[entry.number]);
    const isSelected = entry.number === hudState.levelNumber;

    const card = document.createElement("button");
    card.type = "button";
    card.className = "level-item";
    card.setAttribute("role", "listitem");
    card.dataset.level = String(entry.number);
    card.dataset.levelName = entry.name;
    card.classList.toggle("is-locked", !unlocked);
    card.classList.toggle("is-selected", isSelected && unlocked);
    card.classList.toggle("is-completed", completed);
    card.setAttribute("aria-disabled", String(!unlocked));

    const code = String(entry.number).padStart(2, "0");
    let badgeClass = "level-badge-locked";
    let statusLabel = "Locked";

    if (unlocked) {
      if (completed) {
        badgeClass = "level-badge-done";
        statusLabel = isSelected ? "Selected · ✓" : "Completed ✓";
      } else {
        badgeClass = "level-badge-open";
        statusLabel = isSelected ? "Selected" : playable ? "Unlocked" : "Preview";
      }
    }

    const bestScoreText =
      completed && bestScores[entry.number]
        ? `${entry.desc} · Best: ${bestScores[entry.number]}`
        : entry.desc;

    card.innerHTML = `
      <span class="level-card-left">
        <span class="level-number-badge">${code}</span>
        <span class="level-meta">
          <span class="level-name">Level ${entry.number} · ${entry.name}</span>
          <span class="level-desc">${bestScoreText}</span>
        </span>
      </span>
      <span class="level-badge ${badgeClass}">
        ${unlocked ? "" : LOCK_ICON_SVG}
        <span>${statusLabel}</span>
      </span>
    `;

    card.addEventListener("click", () => handleLevelSelect(card));
    levelMapGrid.appendChild(card);
  });
}

/**
 * Updates the Level Map cards and progress bar to match unlocked/locked progression state.
 */
function syncLevelSelectUI() {
  renderLevelMap();
}

/**
 * Returns the ordered calibration index sequence for the given level.
 */
function getCalibrationOrder(level) {
  if (Array.isArray(level.calibrationOrder) && level.calibrationOrder.length > 0) {
    return level.calibrationOrder;
  }
  return arena.bridges.map((_, idx) => idx);
}

/**
 * Loads a level configuration into the arena and resets bridge/marble positions.
 */
function loadLevel(levelNumber) {
  const safeLevel =
    isLevelUnlocked(levelNumber) && LEVELS[levelNumber] ? levelNumber : 1;
  const level = LEVELS[safeLevel];

  hudState.levelNumber = level.number;
  hudState.levelName = level.name;
  hudState.marbleStatus = "Stationary";

  arena.startPlatform = { ...level.startPlatform };
  arena.middlePlatforms = level.middlePlatforms.map((platform) => ({ ...platform }));
  arena.destPlatform = { ...level.destPlatform };
  const order = getCalibrationOrder(level);
  arena.bridges = level.bridges.map((cfg, idx) => ({
    ...cfg,
    dialValue: 0,
    displayValue: 0,
    motionTime: 0,
    oscOffset: 0,
    y: cfg.maxY,
    isCalibrated: false,
    isLockedIn: false,
    isAligned: false,
    isSealed: Boolean(level.multiNode && idx !== (order[0] ?? 0))
  }));
  arena.calibrationStep = 0;
  arena.activeBridgeIndex = order[0] || 0;
  arena.autoSwitchedIndices = new Set();
  arena.hasMovedThisAttempt = false;
  windState.time = 0;
  windState.currentForce = level.wind && level.wind.enabled ? level.wind.baseForce : 0;
  tideState.time = 0;
  tideState.currentForce =
    level.tide && level.tide.enabled ? Math.sin(0.6) * level.tide.maxForce : 0;

  arena.marble.startX = level.marbleStart.x;
  arena.marble.startY = level.marbleStart.y;
  arena.marble.x = level.marbleStart.x;
  arena.marble.y = level.marbleStart.y;
  arena.marble.vx = 0;
  arena.marble.vy = 0;
  arena.marble.isGrounded = true;
  arena.marble.rotation = 0;

  micrometerState.value = 0;
  micrometerState.displayValue = 0;
  micrometerState.dialAngle = 0;

  if (gameLevelSubtitle) {
    gameLevelSubtitle.textContent = level.subtitle;
  }
  if (levelObjectiveText) {
    levelObjectiveText.innerHTML = level.objectiveHtml;
  }
  if (bridgeSelectorRow) {
    bridgeSelectorRow.classList.toggle(
      "is-hidden",
      arena.bridges.length <= 1 || Boolean(level.multiNode)
    );
  }
  if (nodeControlRow) {
    nodeControlRow.classList.toggle("is-hidden", !level.multiNode);
  }
  const bridgeButtons = [selectBridge1Btn, selectBridge2Btn, selectBridge3Btn];
  bridgeButtons.forEach((btn, idx) => {
    if (!btn) {
      return;
    }
    const cfg = arena.bridges[idx];
    btn.classList.toggle("is-hidden", !cfg);
    if (cfg) {
      btn.textContent = `Bridge ${cfg.id} (${cfg.targetValue.toFixed(2)} mm)`;
    }
  });
  if (keyHint3) {
    keyHint3.classList.toggle("is-hidden", arena.bridges.length < 3);
  }

  // Sync selection highlight in Level Map
  renderLevelMap();
  if (levelSelectFeedback) {
    levelSelectFeedback.textContent = `Selected: Level ${level.number} · ${level.name}`;
  }

  renderMicrometerDial();
  updateHud();
}

/**
 * Switches which bridge is currently controlled by the micrometer dial (Level 2).
 */
function setActiveBridge(index) {
  const level = LEVELS[hudState.levelNumber] || LEVELS[1];
  if (level.multiNode) {
    return;
  }
  if (index < 0 || index >= arena.bridges.length) {
    return;
  }
  arena.activeBridgeIndex = index;
  const activeBridge = arena.bridges[index];
  micrometerState.value = activeBridge.dialValue;
  renderMicrometerDial();
}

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

  const rect = targetCanvas.getBoundingClientRect();
  const displayWidth = rect.width > 0 ? rect.width : ARENA_CONFIG.width;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const backingWidth = Math.max(320, Math.round(displayWidth * dpr));
  const backingHeight = Math.round(
    backingWidth * (ARENA_CONFIG.height / ARENA_CONFIG.width)
  );

  if (targetCanvas.width !== backingWidth || targetCanvas.height !== backingHeight) {
    targetCanvas.width = backingWidth;
    targetCanvas.height = backingHeight;
  }

  const scale = backingWidth / ARENA_CONFIG.width;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  return ctx;
}

/**
 * Draws the sandstone desert sky, distant mesas, rolling dunes, and canyon floor.
 */
function drawDesertEnvironment(ctx, width, height) {
  const skyGradient = ctx.createLinearGradient(0, 0, 0, height * 0.74);
  skyGradient.addColorStop(0, "#cde4eb");
  skyGradient.addColorStop(0.55, "#f4dec1");
  skyGradient.addColorStop(1, "#e7bc82");
  ctx.fillStyle = skyGradient;
  ctx.fillRect(0, 0, width, height);

  const sunGradient = ctx.createRadialGradient(640, 92, 10, 640, 92, 68);
  sunGradient.addColorStop(0, "rgba(255, 250, 224, 0.96)");
  sunGradient.addColorStop(0.5, "rgba(254, 232, 166, 0.45)");
  sunGradient.addColorStop(1, "rgba(254, 232, 166, 0)");
  ctx.fillStyle = sunGradient;
  ctx.beginPath();
  ctx.arc(640, 92, 68, 0, Math.PI * 2);
  ctx.fill();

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

  ctx.fillStyle = "#c9965f";
  ctx.beginPath();
  ctx.moveTo(0, 355);
  ctx.quadraticCurveTo(210, 316, 415, 356);
  ctx.quadraticCurveTo(625, 394, width, 342);
  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.closePath();
  ctx.fill();

  const floorGradient = ctx.createLinearGradient(0, 392, 0, height);
  floorGradient.addColorStop(0, "#a86f3b");
  floorGradient.addColorStop(1, "#6f411b");
  ctx.fillStyle = floorGradient;
  ctx.fillRect(0, 392, width, height - 392);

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
  ctx.moveTo(pad, pad + len);
  ctx.lineTo(pad, pad);
  ctx.lineTo(pad + len, pad);
  ctx.moveTo(width - pad - len, pad);
  ctx.lineTo(width - pad, pad);
  ctx.lineTo(width - pad, pad + len);
  ctx.moveTo(pad, height - pad - len);
  ctx.lineTo(pad, height - pad);
  ctx.lineTo(pad + len, height - pad);
  ctx.moveTo(width - pad - len, height - pad);
  ctx.lineTo(width - pad, height - pad);
  ctx.lineTo(width - pad, height - pad - len);
  ctx.stroke();
}

/**
 * Draws a carved sandstone platform block (starting, middle, or destination).
 */
function drawSandstonePlatform(ctx, platform, options = {}) {
  const { x, y, width, height, label: platformLabel } = platform;
  const { isDestination = false, label = platformLabel || "" } = options;

  const bodyGradient = ctx.createLinearGradient(x, y, x, y + height);
  bodyGradient.addColorStop(0, "#cf9354");
  bodyGradient.addColorStop(1, "#9a602d");
  ctx.fillStyle = bodyGradient;
  ctx.fillRect(x, y, width, height);

  ctx.fillStyle = "#f0d3a5";
  ctx.fillRect(x, y, width, 12);

  ctx.fillStyle = "rgba(74, 40, 14, 0.25)";
  ctx.fillRect(x + width - 10, y + 12, 10, height - 12);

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

    const beaconGrad = ctx.createLinearGradient(padX, y - 44, padX, y);
    beaconGrad.addColorStop(0, "rgba(56, 189, 248, 0)");
    beaconGrad.addColorStop(1, "rgba(56, 189, 248, 0.35)");
    ctx.fillStyle = beaconGrad;
    ctx.fillRect(padX - 18, y - 44, 36, 44);
  }

  if (label) {
    ctx.textAlign = "center";
    ctx.fillStyle = "#4b2c13";
    ctx.font = "bold 11px system-ui, sans-serif";
    ctx.fillText(label, x + width / 2, y + 33);
  }
}

/**
 * Draws vertical stone guide tracks and target level markers for a bridge span.
 */
function drawCalibrationGuides(ctx, bridge) {
  const leftX = bridge.x;
  const rightX = bridge.x + bridge.width;
  const topY = bridge.minY;
  const bottomY = bridge.maxY + bridge.height;

  ctx.fillStyle = "rgba(62, 34, 14, 0.45)";
  ctx.fillRect(leftX - 5, topY, 5, bottomY - topY);
  ctx.fillRect(rightX, topY, 5, bottomY - topY);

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

  ctx.fillStyle = bridge.isCalibrated ? "#38bdf8" : "#edd0a3";
  ctx.beginPath();
  ctx.moveTo(leftX - 10, bridge.targetY - 4.5);
  ctx.lineTo(leftX - 2, bridge.targetY);
  ctx.lineTo(leftX - 10, bridge.targetY + 4.5);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(rightX + 10, bridge.targetY - 4.5);
  ctx.lineTo(rightX + 2, bridge.targetY);
  ctx.lineTo(rightX + 10, bridge.targetY + 4.5);
  ctx.closePath();
  ctx.fill();
}

/**
 * Draws a dial-adjusted sandstone bridge and its calibration indicator.
 */
function drawCalibrationBridge(ctx, bridge, index) {
  const { x, y, width, height, isCalibrated, targetY, label: bridgeLabel } = bridge;
  const isActive = arena.bridges.length > 1 && index === arena.activeBridgeIndex;

  ctx.fillStyle = "rgba(52, 28, 10, 0.38)";
  ctx.fillRect(x + 4, y + height, width - 8, 6);

  if (isCalibrated) {
    ctx.save();
    ctx.shadowColor = "rgba(56, 189, 248, 0.85)";
    ctx.shadowBlur = 16;
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 3;
    ctx.strokeRect(x - 1, y - 1, width + 2, height + 2);
    ctx.restore();
  } else if (isActive) {
    ctx.save();
    ctx.strokeStyle = "rgba(250, 204, 21, 0.8)";
    ctx.lineWidth = 2;
    ctx.strokeRect(x - 1, y - 1, width + 2, height + 2);
    ctx.restore();
  }

  ctx.fillStyle = isCalibrated ? "#c98f53" : "#b97c42";
  ctx.fillRect(x, y, width, height);

  ctx.fillStyle = isCalibrated ? "#bae6fd" : "#e7c38d";
  ctx.fillRect(x, y, width, 5);

  ctx.strokeStyle = isCalibrated ? "#0ea5e9" : "#7c4b22";
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, width, height);

  const segments = arena.bridges.length > 1 ? 3 : 4;
  const segmentWidth = width / segments;
  ctx.beginPath();
  for (let i = 1; i < segments; i++) {
    const seamX = x + segmentWidth * i;
    ctx.moveTo(seamX, y + 5);
    ctx.lineTo(seamX, y + height);
  }
  ctx.stroke();

  if (isCalibrated) {
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.arc(x + 4, y + height / 2, 3.5, 0, Math.PI * 2);
    ctx.arc(x + width - 4, y + height / 2, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Calibration status pill above bridge
  const level = LEVELS[hudState.levelNumber] || LEVELS[1];
  if (level.multiNode && bridge.isSealed) {
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = isActive ? "rgba(250, 204, 21, 0.85)" : "rgba(217, 155, 82, 0.72)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 1, targetY - 28);
    ctx.lineTo(x + 1, targetY + height);
    ctx.stroke();
    ctx.restore();
  }
  const centerX = x + width / 2;
  const pillY = y - 24;
  const offsetPx = Math.round(targetY - y);
  const offsetSign = offsetPx > 0 ? "+" : "";
  const prefix = arena.bridges.length > 1 ? `${bridgeLabel} ` : "";
  let pillText = isCalibrated
    ? `✓ ${prefix}${arena.bridges.length > 1 ? "CALIBRATED" : "BRIDGE CALIBRATED"}`
    : `${prefix}${isActive ? "ACTIVE · " : ""}${offsetSign}${offsetPx} px`;

  if (level.multiNode) {
    if (bridge.isLockedIn && bridge.moving && bridge.moving.enabled) {
      pillText = isCalibrated
        ? `✓ ${bridgeLabel} WINDOW OPEN`
        : `${bridgeLabel} WAIT TIMING`;
    } else if (bridge.isLockedIn) {
      pillText = `✓ ${bridgeLabel} LOCKED`;
    } else if (isActive && bridge.isAligned) {
      pillText = `✓ ${bridgeLabel} READY (SPACE)`;
    } else if (isActive) {
      pillText = `▶ ${bridgeLabel} ACTIVE · ${offsetSign}${offsetPx} px`;
    } else {
      pillText = `🔒 ${bridgeLabel} SEALED`;
    }
  }

  ctx.font = "bold 10.5px system-ui, sans-serif";
  const textWidth = ctx.measureText(pillText).width;
  const pillWidth = textWidth + 16;

  ctx.fillStyle = isCalibrated ? "rgba(8, 47, 73, 0.9)" : "rgba(32, 20, 11, 0.86)";
  ctx.strokeStyle = isCalibrated ? "#38bdf8" : isActive ? "#facc15" : "#d99b52";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  if (typeof ctx.roundRect === "function") {
    ctx.roundRect(centerX - pillWidth / 2, pillY, pillWidth, 19, 999);
  } else {
    ctx.rect(centerX - pillWidth / 2, pillY, pillWidth, 19);
  }
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.fillStyle = isCalibrated ? "#bae6fd" : isActive ? "#fef08a" : "#f3d5a5";
  ctx.fillText(pillText, centerX, pillY + 13);
}

/**
 * Draws the marble with smooth rolling detail at its current position.
 */
function drawMarble(ctx, marble) {
  const { x, y, radius, rotation } = marble;

  ctx.fillStyle = "rgba(62, 35, 14, 0.38)";
  ctx.beginPath();
  ctx.ellipse(x, y + radius - 1, radius * 0.9, 4, 0, 0, Math.PI * 2);
  ctx.fill();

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

  ctx.strokeStyle = "#082f49";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = "rgba(255, 255, 255, 0.88)";
  ctx.beginPath();
  ctx.arc(x - radius * 0.35, y - radius * 0.35, radius * 0.2, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * Draws the current level title and objective inside the upper-left corner of the arena.
 */
function drawArenaHeader(ctx) {
  const level = LEVELS[hudState.levelNumber] || LEVELS[1];
  ctx.textAlign = "left";
  ctx.fillStyle = "#3f2712";
  ctx.font = "bold 16px system-ui, sans-serif";
  ctx.fillText(level.arenaTitle, 26, 36);

  ctx.fillStyle = "#6b4423";
  ctx.font = "12px system-ui, sans-serif";
  ctx.fillText(level.arenaHint, 26, 54);
}

/**
 * Draws animated wind streaks and a wind indicator badge when desert wind is active.
 */
function drawDesertWind(ctx, width) {
  const level = LEVELS[hudState.levelNumber] || LEVELS[1];
  if (!level.wind || !level.wind.enabled) {
    return;
  }

  ctx.save();
  ctx.lineCap = "round";
  windState.particles.forEach((p) => {
    ctx.strokeStyle = `rgba(255, 245, 220, ${p.alpha})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x + p.length, p.y);
    ctx.stroke();
  });

  // Top-right wind direction indicator pill
  const label = "← DESERT WIND ACTIVE";
  ctx.font = "bold 11px system-ui, sans-serif";
  const textW = ctx.measureText(label).width;
  const pillW = textW + 20;
  const pillX = width - 22 - pillW;
  const pillY = 22;

  ctx.fillStyle = "rgba(42, 26, 14, 0.84)";
  ctx.strokeStyle = "#facc15";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  if (typeof ctx.roundRect === "function") {
    ctx.roundRect(pillX, pillY, pillW, 24, 999);
  } else {
    ctx.rect(pillX, pillY, pillW, 24);
  }
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.fillStyle = "#fef08a";
  ctx.fillText(label, pillX + pillW / 2, pillY + 15.5);
  ctx.restore();
}

/**
 * Draws a visual Timing Indicator bar when a level includes a moving bridge.
 */
function drawTimingIndicator(ctx, width) {
  const movingBridge = arena.bridges.find((b) => b.moving && b.moving.enabled);
  if (!movingBridge) {
    return;
  }

  const centerX = width / 2;
  const panelW = 280;
  const panelH = 66;
  const panelX = centerX - panelW / 2;
  const panelY = 74;

  ctx.save();
  ctx.fillStyle = "rgba(32, 20, 11, 0.88)";
  ctx.strokeStyle = movingBridge.isCalibrated ? "#38bdf8" : "#d99b52";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  if (typeof ctx.roundRect === "function") {
    ctx.roundRect(panelX, panelY, panelW, panelH, 10);
  } else {
    ctx.rect(panelX, panelY, panelW, panelH);
  }
  ctx.fill();
  ctx.stroke();

  // Gauge title
  ctx.textAlign = "center";
  ctx.fillStyle = "#f3d5a5";
  ctx.font = "bold 10px system-ui, sans-serif";
  ctx.fillText("TIMING WINDOW INDICATOR", centerX, panelY + 15);

  // Track
  const trackW = 220;
  const trackH = 12;
  const trackX = centerX - trackW / 2;
  const trackY = panelY + 24;

  ctx.fillStyle = "#140b05";
  ctx.strokeStyle = "#8d572a";
  ctx.lineWidth = 1;
  ctx.beginPath();
  if (typeof ctx.roundRect === "function") {
    ctx.roundRect(trackX, trackY, trackW, trackH, 999);
  } else {
    ctx.rect(trackX, trackY, trackW, trackH);
  }
  ctx.fill();
  ctx.stroke();

  // Sweet-spot center zone (+/- windowPx out of +/- 60 px full range)
  const maxGaugeOffset = 60;
  const zoneHalfW = (movingBridge.moving.windowPx / maxGaugeOffset) * (trackW / 2);
  ctx.fillStyle = movingBridge.isCalibrated
    ? "rgba(56, 189, 248, 0.45)"
    : "rgba(56, 189, 248, 0.25)";
  ctx.fillRect(centerX - zoneHalfW, trackY + 1, zoneHalfW * 2, trackH - 2);

  // Center target tick
  ctx.strokeStyle = "#7dd3fc";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(centerX, trackY - 2);
  ctx.lineTo(centerX, trackY + trackH + 2);
  ctx.stroke();

  // Moving needle showing live bridge Y relative to targetY
  const normalized = Math.max(
    -1,
    Math.min(1, (movingBridge.y - movingBridge.targetY) / maxGaugeOffset)
  );
  const markerX = centerX + normalized * (trackW / 2 - 6);
  ctx.fillStyle = movingBridge.isCalibrated ? "#38bdf8" : "#facc15";
  ctx.strokeStyle = "#fff7ed";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(markerX, trackY + trackH / 2, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Status caption
  ctx.fillStyle = movingBridge.isCalibrated ? "#7dd3fc" : "#fef08a";
  ctx.font = "bold 11px system-ui, sans-serif";
  ctx.fillText(
    movingBridge.isCalibrated
      ? "✓ WINDOW OPEN — CROSS NOW!"
      : movingBridge.isLockedIn
        ? "WAIT FOR CYAN TIMING WINDOW"
        : "CALIBRATE DIAL TO ALIGN IN CENTER",
    centerX,
    panelY + 55
  );
  ctx.restore();
}

/**
 * Draws the oasis canal water, flowing current arrows, and tide direction badge.
 */
function drawTideCurrent(ctx, width, height) {
  const level = LEVELS[hudState.levelNumber] || LEVELS[1];
  if (!level.tide || !level.tide.enabled) {
    return;
  }

  ctx.save();

  // Oasis water filling the canyon floor (y = 392..height)
  const waterGrad = ctx.createLinearGradient(0, 392, 0, height);
  waterGrad.addColorStop(0, "#0e7490");
  waterGrad.addColorStop(0.55, "#155e75");
  waterGrad.addColorStop(1, "#083344");
  ctx.fillStyle = waterGrad;
  ctx.fillRect(0, 392, width, height - 392);

  // Shimmering animated water surface wave line
  ctx.strokeStyle = "rgba(165, 243, 252, 0.72)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = 0; x <= width; x += 20) {
    const waveY = 394 + Math.sin(x * 0.04 + tideState.time * 2.4) * 2.5;
    if (x === 0) {
      ctx.moveTo(x, waveY);
    } else {
      ctx.lineTo(x, waveY);
    }
  }
  ctx.stroke();

  // Flowing directional chevrons in the canal water
  const isSlack = Math.abs(tideState.currentForce) <= 18;
  const dirSign = tideState.currentForce >= 0 ? 1 : -1;
  if (!isSlack) {
    ctx.strokeStyle = "rgba(186, 230, 253, 0.45)";
    ctx.lineWidth = 2;
    const shift = ((tideState.time * 70 * dirSign) % 80 + 80) % 80;
    for (let x = -40 + shift; x < width + 40; x += 80) {
      const cy = 442;
      ctx.beginPath();
      ctx.moveTo(x - 6 * dirSign, cy - 7);
      ctx.lineTo(x + 4 * dirSign, cy);
      ctx.lineTo(x - 6 * dirSign, cy + 7);
      ctx.stroke();
    }
  }

  // Gentle mist streaks in the air matching live current direction
  ctx.lineCap = "round";
  tideState.particles.forEach((p) => {
    ctx.strokeStyle = `rgba(186, 230, 253, ${p.alpha})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x + p.length, p.y);
    ctx.stroke();
  });

  // Top-right current direction pill
  const label = isSlack
    ? "≈ TIDE CURRENT: SLACK TURN"
    : dirSign > 0
      ? "TIDE CURRENT: → EASTWARD"
      : "TIDE CURRENT: ← WESTWARD";

  ctx.font = "bold 11px system-ui, sans-serif";
  const textW = ctx.measureText(label).width;
  const pillW = textW + 20;
  const pillX = width - 22 - pillW;
  const pillY = level.wind && level.wind.enabled ? 52 : 22;

  ctx.fillStyle = "rgba(8, 47, 73, 0.88)";
  ctx.strokeStyle = isSlack ? "#facc15" : "#38bdf8";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  if (typeof ctx.roundRect === "function") {
    ctx.roundRect(pillX, pillY, pillW, 24, 999);
  } else {
    ctx.rect(pillX, pillY, pillW, 24);
  }
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.fillStyle = isSlack ? "#fef08a" : "#bae6fd";
  ctx.fillText(label, pillX + pillW / 2, pillY + 15.5);
  ctx.restore();
}

/**
 * Renders the complete sandstone game arena for the active level.
 */
function renderArena(ctx, width, height) {
  drawDesertEnvironment(ctx, width, height);
  drawDesertWind(ctx, width);
  drawTideCurrent(ctx, width, height);
  drawArenaBrackets(ctx, width, height);

  arena.bridges.forEach((bridge) => drawCalibrationGuides(ctx, bridge));

  drawSandstonePlatform(ctx, arena.startPlatform);
  arena.middlePlatforms.forEach((platform) => drawSandstonePlatform(ctx, platform));
  drawSandstonePlatform(ctx, arena.destPlatform, { isDestination: true });

  arena.bridges.forEach((bridge, index) => drawCalibrationBridge(ctx, bridge, index));

  drawMarble(ctx, arena.marble);
  drawArenaHeader(ctx);
  drawTimingIndicator(ctx, width);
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

  if (!isLevelUnlocked(levelNumber)) {
    if (levelSelectFeedback) {
      levelSelectFeedback.textContent = `Level ${levelNumber} (${levelName}) is locked! Complete Level ${levelNumber - 1} first to unlock it.`;
    }
    return;
  }

  if (!LEVELS[levelNumber]) {
    if (levelSelectFeedback) {
      levelSelectFeedback.textContent = `Level ${levelNumber} (${levelName}) is unlocked! Playable sanctum trials arrive in the next phase.`;
    }
    return;
  }

  loadLevel(levelNumber);
  saveProgress();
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
  [touchLeftBtn, touchRightBtn, touchDialDownBtn, touchDialUpBtn].forEach((btn) => {
    if (btn) {
      btn.classList.remove("is-active");
    }
  });
  syncKeyHints();
}

/**
 * Updates bridge heights and calibration indicators for all bridges in the active level.
 */
function syncBridgeCalibration() {
  const level = LEVELS[hudState.levelNumber] || LEVELS[1];

  const activeOrder = getCalibrationOrder(level);
  arena.bridges.forEach((bridge, index) => {
    bridge.y = computeBridgeY(bridge, bridge.displayValue);
    if (level.multiNode) {
      bridge.isAligned =
        Math.abs(bridge.dialValue - bridge.targetValue) <= bridge.tolerance;
      const stepIdx = activeOrder.indexOf(index);
      bridge.isSealed = !bridge.isLockedIn && stepIdx > arena.calibrationStep;
      if (bridge.moving && bridge.moving.enabled) {
        bridge.isCalibrated =
          bridge.isLockedIn &&
          Math.abs(bridge.y - bridge.targetY) <= bridge.moving.windowPx;
      } else {
        const isCurrentActiveNode = index === arena.activeBridgeIndex;
        bridge.isCalibrated =
          bridge.isLockedIn || (isCurrentActiveNode && bridge.isAligned);
      }
    } else if (bridge.moving && bridge.moving.enabled) {
      bridge.isSealed = false;
      bridge.isCalibrated =
        Math.abs(bridge.y - bridge.targetY) <= bridge.moving.windowPx;
    } else {
      bridge.isSealed = false;
      bridge.isCalibrated =
        Math.abs(bridge.dialValue - bridge.targetValue) <= bridge.tolerance;
    }
  });

  const activeBridge = arena.bridges[arena.activeBridgeIndex];
  if (!activeBridge) {
    return;
  }

  if (bridgeCalibrationValue) {
    if (level.multiNode) {
      const allLocked = arena.bridges.every((b) => b.isLockedIn);
      bridgeCalibrationValue.textContent = allLocked
        ? "All 3 Nodes Locked ✓"
        : `${activeBridge.label} (Active): ${activeBridge.dialValue.toFixed(2)} / ${activeBridge.targetValue.toFixed(2)} mm`;
    } else {
      const prefix = arena.bridges.length > 1 ? `Bridge ${activeBridge.id}: ` : "";
      bridgeCalibrationValue.textContent = `${prefix}${activeBridge.dialValue.toFixed(2)} / ${activeBridge.targetValue.toFixed(2)} mm`;
    }
  }

  if (bridgeCalibrationBadge) {
    const allCalibrated = arena.bridges.every((bridge) => bridge.isCalibrated);
    if (level.multiNode) {
      const allLocked = arena.bridges.every((b) => b.isLockedIn);
      bridgeCalibrationBadge.textContent =
        allLocked && allCalibrated
          ? "Sequence Locked ✓"
          : allLocked
            ? "Wait Timing Window"
            : activeBridge.isAligned
              ? `Lock ${activeBridge.label}!`
              : `Calibrate ${activeBridge.label}`;
      bridgeCalibrationBadge.classList.toggle(
        "is-calibrated",
        (allLocked && allCalibrated) || (!allLocked && activeBridge.isAligned)
      );
    } else if (arena.bridges.length > 1) {
      bridgeCalibrationBadge.textContent = allCalibrated
        ? `All ${arena.bridges.length} Calibrated ✓`
        : activeBridge.isCalibrated
          ? `Bridge ${activeBridge.id} Calibrated ✓`
          : `Adjust Bridge ${activeBridge.id}`;
      bridgeCalibrationBadge.classList.toggle("is-calibrated", activeBridge.isCalibrated);
    } else {
      bridgeCalibrationBadge.textContent = activeBridge.isCalibrated
        ? "Calibrated ✓"
        : "Adjust Dial";
      bridgeCalibrationBadge.classList.toggle("is-calibrated", activeBridge.isCalibrated);
    }
  }

  if (level.multiNode) {
    const nodePills = [nodePill1, nodePill2, nodePill3];
    const order = getCalibrationOrder(level);
    const allLocked = arena.bridges.every((b) => b.isLockedIn);
    nodePills.forEach((pill, stepIdx) => {
      const bridgeIdx = order[stepIdx];
      const node = arena.bridges[bridgeIdx];
      if (!pill || !node) {
        return;
      }
      const shortName = level.calibrationOrder ? node.label : `Node ${node.id}`;
      const isStepActive = !node.isLockedIn && stepIdx === arena.calibrationStep;
      const isStepSealed = !node.isLockedIn && stepIdx > arena.calibrationStep;
      pill.classList.toggle("is-locked-done", node.isLockedIn);
      pill.classList.toggle("is-active", isStepActive);
      pill.classList.toggle("is-sealed", isStepSealed);
      pill.textContent = node.isLockedIn
        ? `✓ ${shortName}`
        : isStepActive
          ? `▶ ${shortName} (${node.targetValue} mm)`
          : `${shortName} (${node.targetValue} mm)`;
    });
    if (lockNodeBtn) {
      lockNodeBtn.disabled = allLocked;
      lockNodeBtn.classList.toggle("is-ready", !allLocked && activeBridge.isAligned);
    }
  }

  const bridgeButtons = [selectBridge1Btn, selectBridge2Btn, selectBridge3Btn];
  bridgeButtons.forEach((btn, idx) => {
    if (btn && arena.bridges[idx]) {
      btn.classList.toggle("is-active", arena.activeBridgeIndex === idx);
      btn.classList.toggle("is-calibrated", arena.bridges[idx].isCalibrated);
    }
  });
}

/**
 * Locks the current calibration node in Level 6 in strict order (Node 1 -> 2 -> 3),
 * or triggers a Calibration Failed outcome if locked while misaligned.
 */
function lockCurrentNode() {
  const level = LEVELS[hudState.levelNumber] || LEVELS[1];
  if (!level.multiNode || attemptState !== "playing") {
    return;
  }

  const activeNode = arena.bridges[arena.activeBridgeIndex];
  if (!activeNode || activeNode.isLockedIn) {
    return;
  }

  const isAligned =
    Math.abs(activeNode.dialValue - activeNode.targetValue) <= activeNode.tolerance;

  if (!isAligned) {
    attemptState = "failed";
    arena.marble.vx = 0;
    clearMovementKeys();
    hudState.marbleStatus = "Calibration Failed";
    if (hudMarbleStatus) {
      hudMarbleStatus.textContent = "Calibration Failed";
    }
    if (statusElement) {
      statusElement.textContent = `Calibration Failed (Node ${activeNode.id})`;
    }
    showAttemptOutcome(
      "failed",
      "Calibration Failed",
      `Node ${activeNode.id} Misaligned!`,
      `Locked at ${activeNode.dialValue.toFixed(2)} mm instead of ${activeNode.targetValue.toFixed(2)} mm. Align within ±${activeNode.tolerance.toFixed(2)} mm before locking.`
    );
    return;
  }

  activeNode.isLockedIn = true;
  activeNode.isCalibrated = true;
  activeNode.isSealed = false;
  activeNode.displayValue = activeNode.dialValue;

  const order = getCalibrationOrder(level);
  if (arena.calibrationStep < order.length - 1) {
    arena.calibrationStep += 1;
    arena.activeBridgeIndex = order[arena.calibrationStep];
    const nextNode = arena.bridges[arena.activeBridgeIndex];
    nextNode.isSealed = false;
    micrometerState.value = nextNode.dialValue;
    if (statusElement) {
      statusElement.textContent = `${activeNode.label} Locked ✓ — Now Calibrate ${nextNode.label} (${nextNode.targetValue} mm)`;
    }
  } else if (statusElement) {
    statusElement.textContent = "All 3 Nodes Locked ✓ — Cross to Glyph!";
  }

  renderMicrometerDial();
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
  }
  if (dialMeasurementValue && dialMeasurementValue.textContent !== formatted) {
    dialMeasurementValue.textContent = formatted;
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
 * Smoothly updates the active bridge's dial value and eases dial & bridge animations.
 */
function updateMicrometerDial(dt) {
  const activeBridge = arena.bridges[arena.activeBridgeIndex];
  if (!activeBridge) {
    return;
  }

  if (!activeBridge.isLockedIn) {
    const dialDirection = (keysPressed.dialUp ? 1 : 0) - (keysPressed.dialDown ? 1 : 0);
    if (dialDirection !== 0) {
      activeBridge.dialValue += dialDirection * micrometerState.adjustSpeed * dt;
      activeBridge.dialValue = Math.max(
        micrometerState.min,
        Math.min(micrometerState.max, activeBridge.dialValue)
      );
    }
  }

  micrometerState.value = activeBridge.dialValue;

  const dialDiff = micrometerState.value - micrometerState.displayValue;
  if (Math.abs(dialDiff) > 0.001) {
    micrometerState.displayValue += dialDiff * Math.min(1, dt * 16);
  } else {
    micrometerState.displayValue = micrometerState.value;
  }

  arena.bridges.forEach((bridge) => {
    if (bridge.isLockedIn) {
      bridge.displayValue = bridge.dialValue;
      return;
    }
    const bDiff = bridge.dialValue - bridge.displayValue;
    if (Math.abs(bDiff) > 0.001) {
      bridge.displayValue += bDiff * Math.min(1, dt * 16);
    } else {
      bridge.displayValue = bridge.dialValue;
    }
  });

  renderMicrometerDial();
}

/**
 * Renders the 10-level completion summary grid inside the Final Victory screen.
 */
function renderVictoryLevelsSummary() {
  if (victoryLevelsCount) {
    victoryLevelsCount.textContent = `${completedLevels.size} / ${LEVEL_MAP.length} Completed`;
  }
  if (!victoryLevelsGrid) {
    return;
  }
  victoryLevelsGrid.innerHTML = "";

  LEVEL_MAP.forEach((entry) => {
    const isCompleted = completedLevels.has(entry.number);
    const bestScore = bestScores[entry.number] || 0;

    const chip = document.createElement("div");
    chip.className = `victory-level-chip${isCompleted ? " is-completed" : ""}`;
    chip.setAttribute("role", "listitem");

    const topRow = document.createElement("div");
    topRow.className = "victory-level-chip-top";

    const numLabel = document.createElement("span");
    numLabel.textContent = `L${entry.number}`;

    const statusIcon = document.createElement("span");
    statusIcon.className = "victory-level-status";
    statusIcon.textContent = isCompleted ? "✓" : "○";

    topRow.appendChild(numLabel);
    topRow.appendChild(statusIcon);

    const nameLabel = document.createElement("span");
    nameLabel.className = "victory-level-chip-name";
    nameLabel.textContent = entry.name;
    nameLabel.title = entry.name;

    const scoreLabel = document.createElement("span");
    scoreLabel.className = "victory-level-chip-score";
    scoreLabel.textContent = isCompleted ? `${bestScore} pts` : "—";

    chip.appendChild(topRow);
    chip.appendChild(nameLabel);
    chip.appendChild(scoreLabel);
    victoryLevelsGrid.appendChild(chip);
  });
}

/**
 * Shows the attempt failure or Level Completed screen on top of the canvas.
 */
function showAttemptOutcome(outcome, badgeText, titleText, messageText, completionInfo = null) {
  const isGrandVictory = outcome === "won" && Boolean(completionInfo && completionInfo.isGrandVictory);

  if (attemptCard) {
    attemptCard.classList.toggle("is-failure", outcome === "failed");
    attemptCard.classList.toggle("is-success", outcome === "won" && !isGrandVictory);
    attemptCard.classList.toggle("is-grand-victory", isGrandVictory);
  }
  if (victoryCrown) {
    victoryCrown.classList.toggle("is-hidden", !isGrandVictory);
  }
  if (attemptBadge) {
    attemptBadge.textContent = badgeText;
  }
  if (attemptTitle) {
    attemptTitle.textContent = titleText;
  }
  if (attemptStats) {
    const showStats = outcome === "won" && Boolean(completionInfo);
    attemptStats.classList.toggle("is-hidden", !showStats);
    if (showStats) {
      if (completedLevelValue) {
        completedLevelValue.textContent = `Level ${completionInfo.levelNumber}`;
      }
      if (completedScoreValue) {
        completedScoreValue.textContent = `+${completionInfo.levelScore}`;
      }
      if (completedBestScoreValue) {
        completedBestScoreValue.textContent = completionInfo.isNewBest
          ? `${completionInfo.bestScore} (New!)`
          : String(completionInfo.bestScore);
      }
      if (expeditionStat) {
        expeditionStat.classList.toggle("is-hidden", !isGrandVictory);
      }
      if (completedExpeditionValue && isGrandVictory) {
        completedExpeditionValue.textContent = String(completionInfo.totalBestScore ?? getTotalBestScore());
      }
    }
  }
  if (attemptMessage) {
    attemptMessage.textContent = messageText;
  }
  if (victoryLevelsSection) {
    victoryLevelsSection.classList.toggle("is-hidden", !isGrandVictory);
    if (isGrandVictory) {
      renderVictoryLevelsSummary();
    }
  }

  const nextNumber = hudState.levelNumber + 1;
  const hasPlayableNext =
    outcome === "won" &&
    !isGrandVictory &&
    isLevelUnlocked(nextNumber) &&
    Boolean(LEVELS[nextNumber]);

  if (nextLevelBtn) {
    nextLevelBtn.classList.toggle("is-hidden", !hasPlayableNext);
    if (hasPlayableNext) {
      nextLevelBtn.textContent = `Next Level (Level ${nextNumber})`;
    }
  }
  if (playAgainBtn) {
    playAgainBtn.classList.toggle("is-hidden", !isGrandVictory);
  }
  if (attemptRestartBtn) {
    attemptRestartBtn.classList.toggle("is-hidden", isGrandVictory);
    attemptRestartBtn.textContent =
      outcome === "won" ? "Replay Level" : `Retry Level ${hudState.levelNumber}`;
    attemptRestartBtn.classList.toggle("hud-btn-primary", !hasPlayableNext);
    attemptRestartBtn.classList.toggle("hud-btn-secondary", hasPlayableNext);
  }
  if (victoryLevelMapBtn) {
    victoryLevelMapBtn.classList.toggle("is-hidden", !isGrandVictory);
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
  const x = marble.x;
  const solidPlatforms = [
    arena.startPlatform,
    ...arena.middlePlatforms,
    arena.destPlatform
  ];

  let bestSurfaceY = null;

  for (const platform of solidPlatforms) {
    if (x >= platform.x && x <= platform.x + platform.width) {
      if (bestSurfaceY === null || platform.y < bestSurfaceY) {
        bestSurfaceY = platform.y;
      }
    }
  }

  for (const bridge of arena.bridges) {
    if (x >= bridge.x && x <= bridge.x + bridge.width && bridge.isCalibrated) {
      if (bestSurfaceY === null || bridge.y < bestSurfaceY) {
        bestSurfaceY = bridge.y;
      }
    }
  }

  return bestSurfaceY;
}

/**
 * Updates marble horizontal velocity, bridge edge collisions, gravity fall, and goal checks.
 */
function updateMarbleMovement(dt) {
  if (attemptState !== "playing") {
    return;
  }

  const marble = arena.marble;
  const level = LEVELS[hudState.levelNumber] || LEVELS[1];
  const wind = level.wind && level.wind.enabled ? level.wind : null;
  const tide = level.tide && level.tide.enabled ? level.tide : null;
  const hasAmbientCurrent = Boolean(wind || tide);
  const currentForce =
    (wind ? windState.currentForce : 0) + (tide ? tideState.currentForce : 0);
  const currentDrag = Math.max(wind ? wind.drag : 0, tide ? tide.drag : 0);
  const direction = (keysPressed.right ? 1 : 0) - (keysPressed.left ? 1 : 0);

  if (direction !== 0) {
    arena.hasMovedThisAttempt = true;
    marble.vx += direction * marble.acceleration * dt;
    if (hasAmbientCurrent) {
      marble.vx += currentForce * dt;
    }
    marble.vx = Math.max(-marble.maxSpeed, Math.min(marble.maxSpeed, marble.vx));
  } else if (hasAmbientCurrent && arena.hasMovedThisAttempt) {
    // Combined gentle wind and tide forces push the marble sideways once underway
    marble.vx += currentForce * dt;
    marble.vx -= marble.vx * currentDrag * dt;
    if (Math.abs(marble.vx) < 1) {
      marble.vx = 0;
    }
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
  const stepSnapTolerance = marble.isGrounded ? 16 : 10;

  // Collision against raised uncalibrated bridge edges (or sealed multi-node bridges)
  for (const bridge of arena.bridges) {
    const bridgeLeft = bridge.x;
    const bridgeRight = bridge.x + bridge.width;
    const isSealedMultiNode = Boolean(level.multiNode && bridge.isSealed);
    const overlapsBridgeVertically =
      (marble.y + marble.radius > bridge.y + 2 &&
        marble.y - marble.radius < bridge.y + bridge.height) ||
      (isSealedMultiNode &&
        marble.y + marble.radius > bridge.targetY - 24 &&
        marble.y - marble.radius < bridge.targetY + bridge.height + 24);

    const blocksAsRaisedStep =
      isSealedMultiNode ||
      (!bridge.isCalibrated && bridge.y < bridge.targetY) ||
      bridge.y < marble.y + marble.radius - stepSnapTolerance;

    if (blocksAsRaisedStep && overlapsBridgeVertically) {
      if (marble.x <= bridgeLeft && nextX + marble.radius > bridgeLeft) {
        nextX = bridgeLeft - marble.radius;
        marble.vx = 0;
        blockedByEdge = true;
      } else if (marble.x >= bridgeRight && nextX - marble.radius < bridgeRight) {
        nextX = bridgeRight + marble.radius;
        marble.vx = 0;
        blockedByEdge = true;
      }
    }
  }

  // Prevent tunneling horizontally into solid platform walls while falling inside canyon gaps
  const solidPlatforms = [
    arena.startPlatform,
    ...arena.middlePlatforms,
    arena.destPlatform
  ];
  for (const platform of solidPlatforms) {
    if (marble.y + marble.radius > platform.y + stepSnapTolerance) {
      const leftEdge = platform.x;
      const rightEdge = platform.x + platform.width;
      if (marble.x <= leftEdge && nextX + marble.radius > leftEdge) {
        nextX = leftEdge - marble.radius;
        marble.vx = 0;
      } else if (marble.x >= rightEdge && nextX - marble.radius < rightEdge) {
        nextX = rightEdge + marble.radius;
        marble.vx = 0;
      }
    }
  }

  // Keep marble within outer horizontal arena limits
  marble.x = Math.max(marble.radius, Math.min(ARENA_CONFIG.width - marble.radius, nextX));

  // Resolve vertical support or canyon gravity fall (with swept landing detection)
  const supportY = getSupportSurfaceY(marble);
  const prevBottom = marble.y + marble.radius;

  if (marble.isGrounded) {
    if (supportY !== null && prevBottom <= supportY + stepSnapTolerance) {
      marble.y = supportY - marble.radius;
      marble.vy = 0;
      marble.isGrounded = true;
    } else {
      marble.isGrounded = false;
    }
  }

  if (!marble.isGrounded) {
    marble.vy += marble.gravity * dt;
    const nextY = marble.y + marble.vy * dt;
    const nextBottom = nextY + marble.radius;
    if (
      supportY !== null &&
      marble.vy >= 0 &&
      prevBottom <= supportY + stepSnapTolerance &&
      nextBottom >= supportY
    ) {
      marble.y = supportY - marble.radius;
      marble.vy = 0;
      marble.isGrounded = true;
    } else {
      marble.y = nextY;
    }
  }

  // Rotate marble proportional to horizontal distance traveled
  const deltaX = marble.x - prevX;
  marble.rotation += deltaX / marble.radius;

  // In multi-bridge levels (except ordered multiNode puzzle), auto-switch when stepping onto a terrace
  if (arena.bridges.length > 1 && !level.multiNode && marble.isGrounded) {
    arena.middlePlatforms.forEach((platform, idx) => {
      const nextBridgeIndex = idx + 1;
      if (
        !arena.autoSwitchedIndices.has(nextBridgeIndex) &&
        arena.bridges[nextBridgeIndex] &&
        !arena.bridges[nextBridgeIndex].isCalibrated &&
        marble.x >= platform.x + marble.radius &&
        marble.x <= platform.x + platform.width
      ) {
        arena.autoSwitchedIndices.add(nextBridgeIndex);
        setActiveBridge(nextBridgeIndex);
      }
    });
  }

  // 1. Check if marble fell off a bridge or platform into the canyon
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
      level.failTip
    );
    return;
  }

  // 2. Check if marble safely reached the destination glyph on the destination platform
  const dest = arena.destPlatform;
  const glyphCenterX = dest.x + dest.width / 2;
  if (
    marble.isGrounded &&
    marble.x >= dest.x &&
    marble.x <= dest.x + dest.width &&
    Math.abs(marble.x - glyphCenterX) <= 26
  ) {
    attemptState = "won";
    marble.vx = 0;
    marble.vy = 0;
    clearMovementKeys();
    const attemptScore = calculateAttemptScore(level);
    hudState.marbleStatus = "Reached Glyph!";

    // Record completion, save best score, and unlock the next sequential level
    const nextNumber = level.number + 1;
    const { bestScore, isNewBest } = recordLevelCompletion(level.number, attemptScore);
    const isGrandVictory = Boolean(level.isFinalLevel || level.number >= LEVEL_MAP.length);

    updateHud();
    if (statusElement) {
      statusElement.textContent = isGrandVictory
        ? "Grand Victory! All 10 Levels Complete!"
        : `Level ${level.number} Completed!`;
    }

    if (isGrandVictory) {
      const totalBestScore = getTotalBestScore();
      showAttemptOutcome(
        "won",
        "Final Victory",
        "Congratulations! All 10 Trials Mastered!",
        `${level.winMessage} Final expedition score: ${totalBestScore} points across ${completedLevels.size} of ${LEVEL_MAP.length} completed trials.`,
        {
          levelNumber: level.number,
          levelScore: attemptScore,
          bestScore,
          isNewBest,
          isGrandVictory: true,
          totalBestScore
        }
      );
      return;
    }

    const unlockNotice = LEVELS[nextNumber]
      ? `Level ${nextNumber} (${LEVELS[nextNumber].name}) is now unlocked!`
      : `All current trials complete! Level ${nextNumber} is unlocked in Level Selection.`;

    showAttemptOutcome(
      "won",
      "Level Completed",
      `Level ${level.number} Completed!`,
      `${level.winMessage} ${unlockNotice}`,
      {
        levelNumber: level.number,
        levelScore: attemptScore,
        bestScore,
        isNewBest
      }
    );
    return;
  }

  // 3. Sync HUD marble status during active movement
  let nextStatus = "Stationary";
  if (blockedByEdge) {
    nextStatus = "Blocked by Bridge";
  } else if (!marble.isGrounded) {
    nextStatus = "Falling";
  } else if (wind && tide && direction === 0 && arena.hasMovedThisAttempt && Math.abs(marble.vx) > 5) {
    nextStatus = marble.vx > 0 ? "Wind+Tide Drift (→)" : "Wind+Tide Drift (←)";
  } else if (wind && direction === 0 && arena.hasMovedThisAttempt && marble.vx < -5) {
    nextStatus = "Drifting (Wind)";
  } else if (tide && direction === 0 && arena.hasMovedThisAttempt && Math.abs(marble.vx) > 5) {
    nextStatus = marble.vx > 0 ? "Tide Drift (→)" : "Tide Drift (←)";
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
 * Advances gentle desert wind gusts and drifting sand particles.
 */
function updateDesertWind(dt) {
  const level = LEVELS[hudState.levelNumber] || LEVELS[1];
  if (!level.wind || !level.wind.enabled) {
    return;
  }

  windState.time += dt;
  windState.currentForce =
    level.wind.baseForce +
    Math.sin(windState.time * level.wind.gustSpeed) * level.wind.gustAmplitude;

  windState.particles.forEach((p) => {
    p.x -= p.speed * dt;
    if (p.x + p.length < 0) {
      p.x = ARENA_CONFIG.width + 10;
    }
  });
}

/**
 * Advances gentle alternating oasis tide current and mist particles.
 */
function updateTideCurrent(dt) {
  const level = LEVELS[hudState.levelNumber] || LEVELS[1];
  if (!level.tide || !level.tide.enabled) {
    return;
  }

  tideState.time += dt;
  tideState.currentForce =
    Math.sin(0.6 + tideState.time * level.tide.cycleSpeed) * level.tide.maxForce;

  const flowVelocity = tideState.currentForce * 0.72;
  tideState.particles.forEach((p) => {
    p.x += flowVelocity * p.speedFactor * dt;
    if (p.x > ARENA_CONFIG.width + 10) {
      p.x = -p.length - 10;
    } else if (p.x + p.length < -10) {
      p.x = ARENA_CONFIG.width + 10;
    }
  });
}

/**
 * Updates slow vertical oscillation for any moving bridges in the active level.
 */
function updateMovingBridges(dt) {
  arena.bridges.forEach((bridge) => {
    if (!bridge.moving || !bridge.moving.enabled) {
      return;
    }
    bridge.motionTime += dt;
    bridge.oscOffset =
      Math.sin(bridge.motionTime * bridge.moving.speed) * bridge.moving.amplitude;
  });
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
    updateDesertWind(dt);
    updateTideCurrent(dt);
    updateMovingBridges(dt);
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
 * Restarts the current attempt. After winning, resets bridges/dial for a fresh run;
 * after failing, preserves bridge calibration settings so the player can refine them.
 */
function restartAttempt() {
  const wasWin = attemptState === "won";
  const level = LEVELS[hudState.levelNumber] || LEVELS[1];
  clearMovementKeys();
  attemptState = "playing";

  if (wasWin || level.multiNode) {
    loadLevel(hudState.levelNumber);
  } else {
    arena.marble.x = arena.marble.startX;
    arena.marble.y = arena.marble.startY;
    arena.marble.vx = 0;
    arena.marble.vy = 0;
    arena.marble.isGrounded = true;
    arena.marble.rotation = 0;
    arena.autoSwitchedIndices = new Set();
    arena.hasMovedThisAttempt = false;
    windState.time = 0;
    windState.currentForce = level.wind && level.wind.enabled ? level.wind.baseForce : 0;
    tideState.time = 0;
    tideState.currentForce =
      level.tide && level.tide.enabled ? Math.sin(0.6) * level.tide.maxForce : 0;
    arena.bridges.forEach((bridge) => {
      bridge.motionTime = 0;
      bridge.oscOffset = 0;
      bridge.displayValue = bridge.dialValue;
    });
    if (arena.bridges[0]) {
      micrometerState.displayValue = arena.bridges[0].dialValue;
    }
    setActiveBridge(0);
    hudState.marbleStatus = "Stationary";
  }

  if (statusElement) {
    statusElement.textContent = `Ready (Level ${level.number})`;
  }

  hideAttemptOutcome();
  updateHud();
  initCanvasScene();
}

/**
 * Resets the current level's marble, bridges, dial, score, and HUD values.
 */
function resetGame() {
  clearMovementKeys();
  attemptState = "playing";
  hudState.score = getTotalBestScore();
  loadLevel(hudState.levelNumber);
  hideAttemptOutcome();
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
 * Switches from the Main Menu to the Game Screen and initializes the selected unlocked level.
 */
function openGameScreen() {
  if (mainMenuScreen) {
    mainMenuScreen.classList.add("is-hidden");
  }
  if (gameScreen) {
    gameScreen.classList.remove("is-hidden");
  }
  showMenuPanel(mainMenuCard);
  attemptState = "playing";
  const targetLevel =
    isLevelUnlocked(hudState.levelNumber) && LEVELS[hudState.levelNumber]
      ? hudState.levelNumber
      : 1;
  loadLevel(targetLevel);
  hideAttemptOutcome();
  initCanvasScene();
  startGameLoop();
}

/**
 * Advances to the next unlocked playable level when available.
 */
function goToNextLevel() {
  const nextNumber = hudState.levelNumber + 1;
  if (!isLevelUnlocked(nextNumber) || !LEVELS[nextNumber]) {
    return;
  }
  clearMovementKeys();
  attemptState = "playing";
  loadLevel(nextNumber);
  hideAttemptOutcome();
  initCanvasScene();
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
 * Restarts the expedition cleanly from Level 1 while preserving saved progress.
 */
function playAgainFromStart() {
  clearMovementKeys();
  attemptState = "playing";
  hudState.score = getTotalBestScore();
  savedSelectedLevel = 1;
  loadLevel(1);
  saveProgress();
  syncLevelSelectUI();
  hideAttemptOutcome();
  initCanvasScene();
  startGameLoop();
  if (statusElement) {
    statusElement.textContent = "Playing Level 1 · Fresh Run!";
  }
}

/**
 * Opens the 10-Level Temple Map directly from the Final Victory screen.
 */
function openLevelMapFromVictory() {
  openMainMenu();
  syncLevelSelectUI();
  showMenuPanel(levelSelectPanel);
}

/**
 * Updates the displayed canvas dimensions readout to match the responsive viewport size.
 */
function updateCanvasDimensionsReadout() {
  if (!dimensionsElement || !canvas) {
    return;
  }
  const rect = canvas.getBoundingClientRect();
  if (rect.width > 0 && rect.height > 0) {
    dimensionsElement.textContent = `${Math.round(rect.width)} × ${Math.round(rect.height)} px`;
  } else {
    dimensionsElement.textContent = `${ARENA_CONFIG.width} × ${ARENA_CONFIG.height}`;
  }
}

/**
 * Re-scales the canvas safely when the viewport or device orientation changes.
 */
function handleViewportResize() {
  if (!canvas) {
    return;
  }
  const ctx = setupCanvas(canvas);
  if (ctx) {
    updateCanvasDimensionsReadout();
    renderArena(ctx, ARENA_CONFIG.width, ARENA_CONFIG.height);
  }
}

/**
 * Binds press-and-hold pointer/touch behavior cleanly to a mobile control button.
 */
function bindHoldTouchButton(button, keyName) {
  if (!button) {
    return;
  }

  const release = () => {
    keysPressed[keyName] = false;
    button.classList.remove("is-active");
    syncKeyHints();
  };

  button.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    if (!isGameScreenActive() || attemptState !== "playing") {
      return;
    }
    if (typeof button.setPointerCapture === "function") {
      try {
        button.setPointerCapture(event.pointerId);
      } catch {
        // Ignore if pointer capture is unsupported
      }
    }
    keysPressed[keyName] = true;
    button.classList.add("is-active");
    syncKeyHints();
  });

  button.addEventListener("pointerup", release);
  button.addEventListener("pointercancel", release);
  button.addEventListener("lostpointercapture", release);
  button.addEventListener("contextmenu", (event) => event.preventDefault());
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

  updateCanvasDimensionsReadout();

  renderArena(ctx, ARENA_CONFIG.width, ARENA_CONFIG.height);

  if (statusElement && attemptState === "playing") {
    statusElement.textContent = `Ready (Level ${hudState.levelNumber})`;
  }
}

/**
 * Connects menu/HUD button handlers and prepares the initial canvas.
 */
function initApp() {
  if (startGameBtn) {
    startGameBtn.addEventListener("click", (event) => {
      event.currentTarget.blur();
      openGameScreen();
    });
  }

  if (levelSelectBtn) {
    levelSelectBtn.addEventListener("click", () => showMenuPanel(levelSelectPanel));
  }

  if (howToPlayBtn) {
    howToPlayBtn.addEventListener("click", () => showMenuPanel(howToPlayPanel));
  }

  if (playSelectedLevelBtn) {
    playSelectedLevelBtn.addEventListener("click", (event) => {
      event.currentTarget.blur();
      if (!isLevelUnlocked(hudState.levelNumber) || !LEVELS[hudState.levelNumber]) {
        if (levelSelectFeedback) {
          levelSelectFeedback.textContent = "Select an unlocked playable level to enter.";
        }
        return;
      }
      openGameScreen();
    });
  }

  if (resetProgressBtn) {
    resetProgressBtn.addEventListener("click", () => toggleResetConfirmation(true));
  }

  if (confirmResetProgressBtn) {
    confirmResetProgressBtn.addEventListener("click", confirmResetProgress);
  }

  if (cancelResetProgressBtn) {
    cancelResetProgressBtn.addEventListener("click", () => toggleResetConfirmation(false));
  }

  if (closeLevelSelectBtn) {
    closeLevelSelectBtn.addEventListener("click", () => {
      toggleResetConfirmation(false);
      showMenuPanel(mainMenuCard);
    });
  }

  if (closeHowToPlayBtn) {
    closeHowToPlayBtn.addEventListener("click", () => showMenuPanel(mainMenuCard));
  }

  if (resetGameBtn) {
    resetGameBtn.addEventListener("click", (event) => {
      event.currentTarget.blur();
      resetGame();
    });
  }

  if (attemptRestartBtn) {
    attemptRestartBtn.addEventListener("click", (event) => {
      event.currentTarget.blur();
      restartAttempt();
    });
  }

  if (nextLevelBtn) {
    nextLevelBtn.addEventListener("click", (event) => {
      event.currentTarget.blur();
      goToNextLevel();
    });
  }

  if (playAgainBtn) {
    playAgainBtn.addEventListener("click", (event) => {
      event.currentTarget.blur();
      playAgainFromStart();
    });
  }

  if (victoryLevelMapBtn) {
    victoryLevelMapBtn.addEventListener("click", openLevelMapFromVictory);
  }

  if (selectBridge1Btn) {
    selectBridge1Btn.addEventListener("click", (event) => {
      event.currentTarget.blur();
      setActiveBridge(0);
    });
  }

  if (selectBridge2Btn) {
    selectBridge2Btn.addEventListener("click", (event) => {
      event.currentTarget.blur();
      setActiveBridge(1);
    });
  }

  if (selectBridge3Btn) {
    selectBridge3Btn.addEventListener("click", (event) => {
      event.currentTarget.blur();
      setActiveBridge(2);
    });
  }

  if (lockNodeBtn) {
    lockNodeBtn.addEventListener("click", (event) => {
      event.currentTarget.blur();
      lockCurrentNode();
    });
  }

  if (backToMenuBtn) {
    backToMenuBtn.addEventListener("click", (event) => {
      event.currentTarget.blur();
      openMainMenu();
    });
  }

  bindHoldTouchButton(touchLeftBtn, "left");
  bindHoldTouchButton(touchRightBtn, "right");
  bindHoldTouchButton(touchDialDownBtn, "dialDown");
  bindHoldTouchButton(touchDialUpBtn, "dialUp");

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && mainMenuScreen && !mainMenuScreen.classList.contains("is-hidden")) {
      toggleResetConfirmation(false);
      showMenuPanel(mainMenuCard);
      return;
    }

    if (!isGameScreenActive()) {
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

    if (attemptState !== "playing" && (event.key === "r" || event.key === "R")) {
      restartAttempt();
      return;
    }

    const activeLevel = LEVELS[hudState.levelNumber] || LEVELS[1];
    if (activeLevel.multiNode && attemptState === "playing") {
      const isLockShortcut =
        event.key === " " || event.code === "Space" || event.key === "Enter";
      if (isLockShortcut) {
        if (event.repeat) {
          event.preventDefault();
          return;
        }
        const isProtectedHeaderBtn =
          target instanceof HTMLButtonElement &&
          (target === resetGameBtn || target === backToMenuBtn);
        if (!isProtectedHeaderBtn) {
          event.preventDefault();
          lockCurrentNode();
          return;
        }
      }
      if (event.key === "1" || event.key === "2" || event.key === "3" || event.key === "Tab") {
        event.preventDefault();
        const activeTarget = arena.bridges[arena.activeBridgeIndex];
        if (statusElement && activeTarget) {
          statusElement.textContent = `Follow sequence: Lock ${activeTarget.label} first!`;
        }
        return;
      }
    }

    if (arena.bridges.length > 1 && !activeLevel.multiNode && attemptState === "playing") {
      if (event.key === "1") {
        setActiveBridge(0);
        return;
      }
      if (event.key === "2" && arena.bridges.length >= 2) {
        setActiveBridge(1);
        return;
      }
      if (event.key === "3" && arena.bridges.length >= 3) {
        setActiveBridge(2);
        return;
      }
      if (event.key === "Tab") {
        event.preventDefault();
        setActiveBridge((arena.activeBridgeIndex + 1) % arena.bridges.length);
        return;
      }
    }

    const scrollKeys = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"];
    if (scrollKeys.includes(event.key)) {
      event.preventDefault();
    } else if (event.key === " " && !(target instanceof HTMLButtonElement)) {
      event.preventDefault();
    }

    if (attemptState !== "playing") {
      return;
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
  window.addEventListener("resize", handleViewportResize);
  window.addEventListener("orientationchange", handleViewportResize);

  // Load saved progress, sync lock/map state, restore last unlocked level, and render canvas
  loadProgress();
  syncLevelSelectUI();
  loadLevel(savedSelectedLevel);
  initCanvasScene();
}

// Start the app once the deferred script executes
initApp();
