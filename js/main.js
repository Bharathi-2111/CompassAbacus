/**
 * Compass Abacus — Main Entry Point
 * Wires screen navigation, level selection, modals, sound controls, and compass actions.
 */
(function () {
  "use strict";

  const config = window.CompassAbacusConfig;
  const nav = window.CompassNavigation;
  const levels = window.CompassLevels;
  const abacusModule = window.CompassAbacus;
  const mathEngine = window.CompassMathEngine;
  const timerScore = window.CompassTimerScore;
  const pressureGauge = window.CompassPressureGauge;
  const audio = window.CompassAudio;
  let currentBearing = 45;
  let currentLevel = 1;
  let currentChallengeIndex = 0;
  let activeChallenge = mathEngine.getChallenge(1, 0);

  function playClickTone(freq) {
    audio.playClick(freq);
  }

  function updateCompass(needleEl, bearingEl, degrees) {
    needleEl.style.transform = `rotate(${degrees}deg)`;
    bearingEl.textContent = `${String(degrees).padStart(3, "0")}°`;
  }

  function setSoundState(enabled, toggleBtn, checkbox) {
    audio.setEnabled(enabled);
    toggleBtn.textContent = enabled ? "🔊 Sound: ON" : "🔇 Sound: OFF";
    toggleBtn.setAttribute("aria-pressed", String(enabled));
    if (checkbox) checkbox.checked = enabled;
  }

  function updateHud(levelIndicator, challengeIndicator, level) {
    currentLevel = level;
    const firstChallenge = (level - 1) * config.challengesPerLevel + 1;
    levelIndicator.textContent = `Level ${level} / ${config.totalLevels}`;
    challengeIndicator.textContent = `Challenge ${firstChallenge} / ${config.totalChallenges}`;
  }

  function init() {
    const levelIndicator = document.getElementById("level-indicator");
    const challengeIndicator = document.getElementById("challenge-indicator");
    const timerIndicator = document.getElementById("timer-indicator");
    const scoreIndicator = document.getElementById("score-indicator");
    const soundToggleBtn = document.getElementById("sound-toggle-btn");
    const soundCheckbox = document.getElementById("setting-sound-checkbox");
    const animCheckbox = document.getElementById("setting-anim-checkbox");
    const needleEl = document.getElementById("compass-needle");
    const bearingEl = document.getElementById("bearing-readout");
    const statusMessage = document.getElementById("status-message");

    const levelGridEl = document.getElementById("level-grid");

    function refreshLevelGrid() {
      levels.renderGrid(levelGridEl, (lvl) => {
        updateHud(levelIndicator, challengeIndicator, lvl.id);
        abacus.reset();
        loadChallenge(lvl.id, 0);
        statusMessage.textContent = `Level ${lvl.id} (${lvl.name}) charted. Align your compass and set sail!`;
        playClickTone(660);
        nav.goTo("screen-gameplay");
      });
    }

    const abacusBoardEl = document.getElementById("abacus-board");
    const abacusTotalEl = document.getElementById("abacus-total");
    const mathPromptEl = document.getElementById("math-prompt");
    const mathFeedbackEl = document.getElementById("math-feedback");
    const challengeTitleEl = document.getElementById("challenge-title");
    const challengeInstEl = document.getElementById("challenge-instruction");
    const nextChallengeBtn = document.getElementById("next-challenge-btn");
    const pressureFillEl = document.getElementById("pressure-fill");
    const pressureLabelEl = document.getElementById("pressure-label");
    const pressureCardEl = document.getElementById("pressure-card");

    pressureGauge.render(pressureFillEl, pressureLabelEl, pressureCardEl);

    function updateScoreDisplay() {
      scoreIndicator.textContent = `⭐ Score: ${timerScore.getScore()}`;
    }

    function loadChallenge(levelId, challengeIdx) {
      currentChallengeIndex = challengeIdx;
      activeChallenge = mathEngine.getChallenge(levelId, challengeIdx);
      challengeIndicator.textContent = `Challenge ${activeChallenge.id} / ${config.totalChallenges}`;
      challengeTitleEl.textContent = `${activeChallenge.title} (${activeChallenge.difficulty})`;
      challengeInstEl.textContent = activeChallenge.instruction;
      mathPromptEl.textContent = `${activeChallenge.prompt} = ?`;
      mathFeedbackEl.textContent = `Starting at ${activeChallenge.startingValue} — slide beads to ${activeChallenge.prompt}`;
      mathFeedbackEl.classList.remove("correct");
      nextChallengeBtn.classList.add("hidden");
      abacus.setValue(activeChallenge.startingValue);

      timerScore.start(
        60,
        (sec) => {
          timerIndicator.textContent = `⏱ ${sec}s`;
        },
        () => {
          timerScore.applyPenalty(25);
          updateScoreDisplay();
          pressureGauge.adjust(35, pressureFillEl, pressureLabelEl, pressureCardEl);
          mathFeedbackEl.textContent = "⏳ Time expired! (-25 pts). Click Reset to Start to retry.";
          mathFeedbackEl.classList.remove("correct");
          playClickTone(300);
        }
      );
    }

    const abacus = abacusModule.create(abacusBoardEl, abacusTotalEl, (val) => {
      const result = mathEngine.validate(val, activeChallenge.expected);
      if (result.isCorrect) {
        timerScore.stop();
        const { timeBonus } = timerScore.addScore(100);
        updateScoreDisplay();
        pressureGauge.adjust(-20, pressureFillEl, pressureLabelEl, pressureCardEl);
        mathFeedbackEl.textContent = `✅ Correct! +100 pts (+${timeBonus} time bonus)`;
        mathFeedbackEl.classList.add("correct");
        nextChallengeBtn.classList.remove("hidden");
        if (typeof activeChallenge.targetBearing === "number") {
          currentBearing = activeChallenge.targetBearing % 360;
          updateCompass(needleEl, bearingEl, currentBearing);
          statusMessage.textContent = `Compass locked to ${String(currentBearing).padStart(3, "0")}°!`;
        }
        playClickTone(740);
      } else {
        mathFeedbackEl.textContent = `Current: ${result.abacusValue} — keep sliding!`;
        mathFeedbackEl.classList.remove("correct");
        nextChallengeBtn.classList.add("hidden");
        playClickTone(520);
      }
    });

    document.getElementById("abacus-hint-btn").addEventListener("click", () => {
      timerScore.applyPenalty(10);
      updateScoreDisplay();
      pressureGauge.adjust(15, pressureFillEl, pressureLabelEl, pressureCardEl);
      const tip =
        activeChallenge.hint ||
        `Target is ${activeChallenge.expected}. Adjust the 1000s, 100s, 10s, and 1s columns to match.`;
      mathFeedbackEl.textContent = `💡 Hint (-10 pts): ${tip}`;
      mathFeedbackEl.classList.remove("correct");
      playClickTone(600);
    });

    document.getElementById("abacus-reset-btn").addEventListener("click", () => {
      pressureGauge.adjust(20, pressureFillEl, pressureLabelEl, pressureCardEl);
      loadChallenge(currentLevel, currentChallengeIndex);
      playClickTone(420);
    });

    nextChallengeBtn.addEventListener("click", () => {
      playClickTone(680);
      if (currentChallengeIndex === 0) {
        loadChallenge(currentLevel, 1);
      } else {
        levels.completeLevel(currentLevel, 3);
        refreshLevelGrid();
        nav.goTo("screen-victory");
      }
    });

    loadChallenge(1, 0);

    document.getElementById("abacus-hint-btn").addEventListener("click", () => {
      const tip =
        activeChallenge.hint ||
        `Target is ${activeChallenge.expected}. Adjust the 1000s, 100s, 10s, and 1s columns to match.`;
      mathFeedbackEl.textContent = `💡 Hint: ${tip}`;
      mathFeedbackEl.classList.remove("correct");
      playClickTone(600);
    });

    document.getElementById("abacus-reset-btn").addEventListener("click", () => {
      abacus.reset();
      playClickTone(420);
    });

    updateHud(levelIndicator, challengeIndicator, 1);
    updateCompass(needleEl, bearingEl, currentBearing);
    refreshLevelGrid();

    // Home screen buttons
    document.getElementById("home-play-btn").addEventListener("click", () => {
      playClickTone(640);
      nav.goTo("screen-levels");
    });

    document.getElementById("home-instructions-btn").addEventListener("click", () => {
      playClickTone(520);
      nav.goTo("screen-instructions");
    });

    document.getElementById("home-settings-btn").addEventListener("click", () => {
      playClickTone(520);
      document.getElementById("settings-modal").classList.remove("hidden");
    });

    document.getElementById("inst-to-levels-btn").addEventListener("click", () => {
      playClickTone(600);
      nav.goTo("screen-levels");
    });

    // Global Back & Home buttons
    document.querySelectorAll("[data-nav-back]").forEach((btn) => {
      btn.addEventListener("click", () => {
        playClickTone(440);
        nav.goBack();
      });
    });

    document.querySelectorAll("[data-nav-home]").forEach((btn) => {
      btn.addEventListener("click", () => {
        playClickTone(420);
        nav.goHome();
      });
    });

    // Level selection cards are rendered and wired by refreshLevelGrid()

    // Pause & Victory screens
    document.getElementById("pause-btn").addEventListener("click", () => {
      timerScore.pause();
      playClickTone(480);
      nav.goTo("screen-pause");
    });

    document.getElementById("resume-btn").addEventListener("click", () => {
      timerScore.resume();
      playClickTone(620);
      nav.goBack();
    });

    document.getElementById("pause-restart-btn").addEventListener("click", () => {
      pressureGauge.reset(pressureFillEl, pressureLabelEl, pressureCardEl);
      loadChallenge(currentLevel, 0);
      playClickTone(600);
      nav.goTo("screen-gameplay");
    });

    document.getElementById("pause-levels-btn").addEventListener("click", () => {
      timerScore.stop();
      playClickTone(500);
      nav.goTo("screen-levels");
    });

    document.getElementById("demo-victory-btn").addEventListener("click", () => {
      levels.completeLevel(currentLevel, 3);
      refreshLevelGrid();
      playClickTone(760);
      nav.goTo("screen-victory");
    });

    document.getElementById("victory-replay-btn").addEventListener("click", () => {
      updateHud(levelIndicator, challengeIndicator, currentLevel);
      playClickTone(660);
      nav.goTo("screen-gameplay");
    });

    document.getElementById("victory-levels-btn").addEventListener("click", () => {
      playClickTone(520);
      nav.goTo("screen-levels");
    });

    // Settings modal close
    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        playClickTone(400);
        document.getElementById(btn.getAttribute("data-close-modal")).classList.add("hidden");
      });
    });

    // Sound, Fullscreen & Animation toggles
    soundToggleBtn.addEventListener("click", () => {
      setSoundState(!audio.isEnabled(), soundToggleBtn, soundCheckbox);
      if (audio.isEnabled()) {
        audio.startAmbience();
        playClickTone(580);
      }
    });

    const fullscreenBtn = document.getElementById("fullscreen-btn");
    fullscreenBtn.addEventListener("click", () => {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
        fullscreenBtn.textContent = "⛶ Exit Fullscreen";
        fullscreenBtn.setAttribute("aria-pressed", "true");
      } else {
        document.exitFullscreen().catch(() => {});
        fullscreenBtn.textContent = "⛶ Fullscreen";
        fullscreenBtn.setAttribute("aria-pressed", "false");
      }
      playClickTone(520);
    });

    soundCheckbox.addEventListener("change", () => {
      setSoundState(soundCheckbox.checked, soundToggleBtn, soundCheckbox);
      if (audio.isEnabled()) playClickTone(580);
    });

    animCheckbox.addEventListener("change", () => {
      document.body.classList.toggle("animations-paused", !animCheckbox.checked);
      playClickTone(500);
    });

    // Compass & Voyage controls
    document.getElementById("rotate-compass-btn").addEventListener("click", () => {
      currentBearing = (currentBearing + 45) % 360;
      updateCompass(needleEl, bearingEl, currentBearing);
      statusMessage.textContent = `Compass aligned to ${String(currentBearing).padStart(3, "0")}°.`;
      playClickTone(540);
    });

    document.getElementById("start-voyage-btn").addEventListener("click", () => {
      statusMessage.textContent = `Anchors aweigh on Level ${currentLevel}!`;
      playClickTone(680);
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
