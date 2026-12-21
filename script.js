// === 1. Animated Starfield Background ===
const starCanvas = document.getElementById("starfield");
const starCtx = starCanvas.getContext("2d");

let stars = [];
const STAR_COUNT = 140;

function resizeStarfield() {
  starCanvas.width = window.innerWidth;
  starCanvas.height = window.innerHeight;
  stars = Array.from({ length: STAR_COUNT }, () => ({
    x: Math.random() * starCanvas.width,
    y: Math.random() * starCanvas.height,
    r: Math.random() * 1.6 + 0.4,
    speed: Math.random() * 0.25 + 0.05,
    alpha: Math.random() * 0.7 + 0.3,
  }));
}

function animateStars() {
  starCtx.clearRect(0, 0, starCanvas.width, starCanvas.height);
  for (const s of stars) {
    s.y += s.speed;
    if (s.y > starCanvas.height) {
      s.y = 0;
      s.x = Math.random() * starCanvas.width;
    }
    starCtx.beginPath();
    starCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    starCtx.fillStyle = `rgba(226, 232, 240, ${s.alpha})`;
    starCtx.fill();
  }
  requestAnimationFrame(animateStars);
}

window.addEventListener("resize", resizeStarfield);
resizeStarfield();
animateStars();

// === 2. Interactive Wormhole & Spacetime Simulator ===
const whCanvas = document.getElementById("wormholeCanvas");
const whCtx = whCanvas.getContext("2d");

const foldRange = document.getElementById("foldRange");
const throatRange = document.getElementById("throatRange");
const exoticRange = document.getElementById("exoticRange");

const foldVal = document.getElementById("foldVal");
const throatVal = document.getElementById("throatVal");
const exoticVal = document.getElementById("exoticVal");
const simStatus = document.getElementById("simStatus");

const pulseBtn = document.getElementById("pulseBtn");
const resetSimBtn = document.getElementById("resetSimBtn");

let pulseActive = false;
let pulseProgress = 0;

function updateLabels() {
  foldVal.textContent = `${foldRange.value}%`;
  throatVal.textContent = `${throatRange.value} px`;
  exoticVal.textContent = `${exoticRange.value}%`;

  const stability = Number(exoticRange.value);
  if (stability < 40) {
    simStatus.innerHTML =
      "⚠️ <strong>Unstable throat!</strong> Increase Exotic Matter Stability above 40% to keep the wormhole traversable.";
  } else {
    simStatus.innerHTML =
      "Throat is stable! Click <strong>Send Light Pulse</strong> to race both paths.";
  }
}

function drawWormholeScene() {
  const w = whCanvas.width;
  const h = whCanvas.height;
  whCtx.clearRect(0, 0, w, h);

  const fold = Number(foldRange.value) / 100;
  const throat = Number(throatRange.value);
  const stability = Number(exoticRange.value) / 100;

  // Coordinates for Mouth A (top sheet) and Mouth B (bottom sheet)
  const topY = 95 + fold * 45;
  const botY = 325 - fold * 45;
  const mouthX = w * 0.5;

  // Draw top and bottom spacetime sheets
  whCtx.strokeStyle = "rgba(148, 163, 184, 0.35)";
  whCtx.lineWidth = 2;

  // Top sheet
  whCtx.beginPath();
  whCtx.moveTo(60, topY);
  whCtx.quadraticCurveTo(mouthX, topY + 25 * fold, w - 60, topY);
  whCtx.stroke();

  // Bottom sheet
  whCtx.beginPath();
  whCtx.moveTo(60, botY);
  whCtx.quadraticCurveTo(mouthX, botY - 25 * fold, w - 60, botY);
  whCtx.stroke();

  // Long normal-space curve connecting right side of top sheet to right side of bottom sheet
  whCtx.strokeStyle = "rgba(245, 158, 11, 0.45)";
  whCtx.setLineDash([6, 6]);
  whCtx.beginPath();
  whCtx.moveTo(110, topY + 4);
  whCtx.bezierCurveTo(w - 20, topY - 40, w - 20, botY + 40, 110, botY - 4);
  whCtx.stroke();
  whCtx.setLineDash([]);

  // Draw wormhole throat
  const throatColor =
    stability >= 0.4 ? `rgba(56, 189, 248, ${0.35 + stability * 0.5})` : "rgba(248, 113, 113, 0.45)";
  whCtx.fillStyle = throatColor;
  whCtx.beginPath();
  whCtx.moveTo(mouthX - throat, topY + 8);
  whCtx.quadraticCurveTo(mouthX - throat * 0.45, (topY + botY) / 2, mouthX - throat, botY - 8);
  whCtx.lineTo(mouthX + throat, botY - 8);
  whCtx.quadraticCurveTo(mouthX + throat * 0.45, (topY + botY) / 2, mouthX + throat, topY + 8);
  whCtx.closePath();
  whCtx.fill();

  // Mouths
  whCtx.fillStyle = "#38bdf8";
  whCtx.beginPath();
  whCtx.ellipse(mouthX, topY + 8, throat, 10, 0, 0, Math.PI * 2);
  whCtx.fill();

  whCtx.beginPath();
  whCtx.ellipse(mouthX, botY - 8, throat, 10, 0, 0, Math.PI * 2);
  whCtx.fill();

  // Labels
  whCtx.fillStyle = "#e2e8f0";
  whCtx.font = "13px system-ui, sans-serif";
  whCtx.fillText("Start (Earth)", 75, topY - 14);
  whCtx.fillText("Destination (Distant Galaxy)", 75, botY + 26);

  // Animate light pulses if active
  if (pulseActive) {
    pulseProgress += 0.012;

    // Normal route photon (orange) - moves slower along the long arc
    const tNorm = Math.min(pulseProgress * 0.45, 1);
    const nx =
      (1 - tNorm) ** 3 * 110 +
      3 * (1 - tNorm) ** 2 * tNorm * (w - 20) +
      3 * (1 - tNorm) * tNorm ** 2 * (w - 20) +
      tNorm ** 3 * 110;
    const ny =
      (1 - tNorm) ** 3 * (topY + 4) +
      3 * (1 - tNorm) ** 2 * tNorm * (topY - 40) +
      3 * (1 - tNorm) * tNorm ** 2 * (botY + 40) +
      tNorm ** 3 * (botY - 4);

    whCtx.fillStyle = "#f59e0b";
    whCtx.beginPath();
    whCtx.arc(nx, ny, 6, 0, Math.PI * 2);
    whCtx.fill();

    // Wormhole shortcut photon (cyan)
    if (stability >= 0.4) {
      const tWh = Math.min(pulseProgress, 1);
      let wx, wy;
      if (tWh < 0.35) {
        const p = tWh / 0.35;
        wx = 110 + (mouthX - 110) * p;
        wy = topY + 6;
      } else if (tWh < 0.65) {
        const p = (tWh - 0.35) / 0.3;
        wx = mouthX;
        wy = topY + 8 + (botY - topY - 16) * p;
      } else {
        const p = (tWh - 0.65) / 0.35;
        wx = mouthX - (mouthX - 110) * p;
        wy = botY - 6;
      }

      whCtx.fillStyle = "#38bdf8";
      whCtx.beginPath();
      whCtx.arc(wx, wy, 7, 0, Math.PI * 2);
      whCtx.fill();
    }

    if (pulseProgress >= 2.25) {
      pulseActive = false;
      pulseProgress = 0;
    }
  }

  requestAnimationFrame(drawWormholeScene);
}

[foldRange, throatRange, exoticRange].forEach((el) => {
  el.addEventListener("input", updateLabels);
});

pulseBtn.addEventListener("click", () => {
  pulseProgress = 0;
  pulseActive = true;
});

resetSimBtn.addEventListener("click", () => {
  foldRange.value = 75;
  throatRange.value = 28;
  exoticRange.value = 85;
  pulseActive = false;
  pulseProgress = 0;
  updateLabels();
});

updateLabels();
drawWormholeScene();

// === 3. Interactive Knowledge Quiz ===
const quizData = [
  {
    question: "What did Einstein and Rosen's 1935 paper theoretically describe?",
    options: [
      "A bridge connecting two regions of spacetime",
      "A spaceship engine faster than light",
      "The surface temperature of neutron stars",
      "A method to destroy black holes",
    ],
    answer: 0,
    explanation:
      "Correct! Einstein and Rosen described a mathematical bridge in general relativity, now known as an Einstein-Rosen bridge or wormhole.",
  },
  {
    question: "Why would a Schwarzschild wormhole be impossible for humans to cross?",
    options: [
      "It is too cold inside",
      "It pinches off and collapses faster than light can cross it",
      "It only exists inside the Sun",
      "It has no gravity",
    ],
    answer: 1,
    explanation:
      "Right! A Schwarzschild wormhole is non-traversable because its throat collapses before anything—even light—can pass through.",
  },
  {
    question: "What hypothetical substance is needed to hold a traversable wormhole open?",
    options: [
      "Dark chocolate",
      "Liquid nitrogen",
      "Exotic matter with negative energy density",
      "Pure diamond",
    ],
    answer: 2,
    explanation:
      "Spot on! Exotic matter with negative energy density would push outward against gravity to keep the throat open.",
  },
  {
    question: "Do wormholes let a spaceship exceed the local speed of light?",
    options: [
      "Yes, it travels at 10x light speed inside",
      "No, it just takes a shorter geometric path through spacetime",
      "Only on Tuesdays",
      "Yes, if you turn off gravity",
    ],
    answer: 1,
    explanation:
      "Exactly! Locally, the ship still travels slower than light—it simply takes a shortcut through folded spacetime.",
  },
];

let currentQ = 0;
let score = 0;

const quizProgress = document.getElementById("quizProgress");
const quizQuestion = document.getElementById("quizQuestion");
const quizOptions = document.getElementById("quizOptions");
const quizFeedback = document.getElementById("quizFeedback");
const nextQuestionBtn = document.getElementById("nextQuestionBtn");

function renderQuestion() {
  const q = quizData[currentQ];
  quizProgress.textContent = `Question ${currentQ + 1} of ${quizData.length}`;
  quizQuestion.textContent = q.question;
  quizFeedback.textContent = "";
  nextQuestionBtn.hidden = true;
  quizOptions.innerHTML = "";

  q.options.forEach((opt, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "quiz-option";
    btn.textContent = opt;
    btn.addEventListener("click", () => handleAnswer(idx, btn));
    quizOptions.appendChild(btn);
  });
}

function handleAnswer(selectedIdx, selectedBtn) {
  const q = quizData[currentQ];
  const buttons = quizOptions.querySelectorAll(".quiz-option");
  buttons.forEach((b) => (b.disabled = true));

  if (selectedIdx === q.answer) {
    score++;
    selectedBtn.classList.add("correct");
    quizFeedback.textContent = q.explanation;
  } else {
    selectedBtn.classList.add("wrong");
    buttons[q.answer].classList.add("correct");
    quizFeedback.textContent = `Not quite. ${q.explanation}`;
  }

  nextQuestionBtn.textContent =
    currentQ < quizData.length - 1 ? "Next Question" : "See Final Score";
  nextQuestionBtn.hidden = false;
}

nextQuestionBtn.addEventListener("click", () => {
  currentQ++;
  if (currentQ < quizData.length) {
    renderQuestion();
  } else {
    quizProgress.textContent = "Quiz Complete";
    quizQuestion.textContent = `You scored ${score} out of ${quizData.length}!`;
    quizOptions.innerHTML = "";
    quizFeedback.textContent =
      score === quizData.length
        ? "Cosmic master! You're ready to navigate the multiverse."
        : "Great effort! Try the simulator above and retake the quiz anytime.";
    nextQuestionBtn.textContent = "Restart Quiz";
    nextQuestionBtn.hidden = false;
    nextQuestionBtn.onclick = () => {
      currentQ = 0;
      score = 0;
      nextQuestionBtn.onclick = null;
      location.reload();
    };
  }
});

renderQuestion();
