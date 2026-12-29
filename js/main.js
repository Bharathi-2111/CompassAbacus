/**
 * Compass Abacus — Main Entry Point
 * Initializes the nautical UI, compass needle rotation, and HUD indicators.
 */
(function () {
  "use strict";

  const config = window.CompassAbacusConfig;
  let currentBearing = 45;

  function updateCompass(needleEl, bearingEl, degrees) {
    needleEl.style.transform = `rotate(${degrees}deg)`;
    bearingEl.textContent = `${String(degrees).padStart(3, "0")}°`;
  }

  function init() {
    const startBtn = document.getElementById("start-voyage-btn");
    const rotateBtn = document.getElementById("rotate-compass-btn");
    const statusMessage = document.getElementById("status-message");
    const levelIndicator = document.getElementById("level-indicator");
    const challengeIndicator = document.getElementById("challenge-indicator");
    const needleEl = document.getElementById("compass-needle");
    const bearingEl = document.getElementById("bearing-readout");

    if (!startBtn || !rotateBtn || !statusMessage || !levelIndicator || !challengeIndicator || !needleEl || !bearingEl) {
      return;
    }

    levelIndicator.textContent = `Level 1 / ${config.totalLevels}`;
    challengeIndicator.textContent = `Challenge 1 / ${config.totalChallenges}`;
    updateCompass(needleEl, bearingEl, currentBearing);

    rotateBtn.addEventListener("click", () => {
      currentBearing = (currentBearing + 45) % 360;
      updateCompass(needleEl, bearingEl, currentBearing);
      statusMessage.textContent = `Compass aligned to ${String(currentBearing).padStart(3, "0")}°.`;
    });

    startBtn.addEventListener("click", () => {
      statusMessage.textContent =
        "Anchors aweigh! Nautical charts and compass are ready for Level 1.";
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
