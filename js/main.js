/**
 * Compass Abacus — Main Entry Point
 * Manages Home Screen navigation, modals, sound controls, and compass interactions.
 */
(function () {
  "use strict";

  const config = window.CompassAbacusConfig;
  let currentBearing = 45;
  let soundEnabled = true;

  function playClickTone(freq) {
    if (!soundEnabled) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    try {
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq || 520;
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.12);
    } catch (_) {
      // Ignore audio context restrictions
    }
  }

  function updateCompass(needleEl, bearingEl, degrees) {
    needleEl.style.transform = `rotate(${degrees}deg)`;
    bearingEl.textContent = `${String(degrees).padStart(3, "0")}°`;
  }

  function setSoundState(enabled, toggleBtn, checkbox) {
    soundEnabled = enabled;
    toggleBtn.textContent = enabled ? "🔊 Sound: ON" : "🔇 Sound: OFF";
    toggleBtn.setAttribute("aria-pressed", String(enabled));
    if (checkbox) checkbox.checked = enabled;
  }

  function init() {
    const homeScreen = document.getElementById("home-screen");
    const gameDeck = document.getElementById("game-deck");
    const homePlayBtn = document.getElementById("home-play-btn");
    const homeInstBtn = document.getElementById("home-instructions-btn");
    const homeSetBtn = document.getElementById("home-settings-btn");
    const backHomeBtn = document.getElementById("back-home-btn");

    const soundToggleBtn = document.getElementById("sound-toggle-btn");
    const soundCheckbox = document.getElementById("setting-sound-checkbox");
    const animCheckbox = document.getElementById("setting-anim-checkbox");

    const startBtn = document.getElementById("start-voyage-btn");
    const rotateBtn = document.getElementById("rotate-compass-btn");
    const statusMessage = document.getElementById("status-message");
    const levelIndicator = document.getElementById("level-indicator");
    const challengeIndicator = document.getElementById("challenge-indicator");
    const needleEl = document.getElementById("compass-needle");
    const bearingEl = document.getElementById("bearing-readout");

    levelIndicator.textContent = `Level 1 / ${config.totalLevels}`;
    challengeIndicator.textContent = `Challenge 1 / ${config.totalChallenges}`;
    updateCompass(needleEl, bearingEl, currentBearing);

    // Home Screen -> Game Deck
    homePlayBtn.addEventListener("click", () => {
      playClickTone(640);
      homeScreen.classList.add("hidden");
      gameDeck.classList.remove("hidden");
    });

    backHomeBtn.addEventListener("click", () => {
      playClickTone(440);
      gameDeck.classList.add("hidden");
      homeScreen.classList.remove("hidden");
    });

    // Modals
    homeInstBtn.addEventListener("click", () => {
      playClickTone(520);
      document.getElementById("instructions-modal").classList.remove("hidden");
    });

    homeSetBtn.addEventListener("click", () => {
      playClickTone(520);
      document.getElementById("settings-modal").classList.remove("hidden");
    });

    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        playClickTone(400);
        const targetId = btn.getAttribute("data-close-modal");
        document.getElementById(targetId).classList.add("hidden");
      });
    });

    // Sound & Animation Controls
    soundToggleBtn.addEventListener("click", () => {
      setSoundState(!soundEnabled, soundToggleBtn, soundCheckbox);
      if (soundEnabled) playClickTone(580);
    });

    soundCheckbox.addEventListener("change", () => {
      setSoundState(soundCheckbox.checked, soundToggleBtn, soundCheckbox);
      if (soundEnabled) playClickTone(580);
    });

    animCheckbox.addEventListener("change", () => {
      document.body.classList.toggle("animations-paused", !animCheckbox.checked);
      playClickTone(500);
    });

    // Compass & Voyage Controls
    rotateBtn.addEventListener("click", () => {
      currentBearing = (currentBearing + 45) % 360;
      updateCompass(needleEl, bearingEl, currentBearing);
      statusMessage.textContent = `Compass aligned to ${String(currentBearing).padStart(3, "0")}°.`;
      playClickTone(540);
    });

    startBtn.addEventListener("click", () => {
      statusMessage.textContent =
        "Anchors aweigh! Nautical charts and compass are ready for Level 1.";
      playClickTone(680);
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
