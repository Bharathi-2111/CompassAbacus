/**
 * Compass Abacus — Main Entry Point
 * Initializes the application shell and binds UI events.
 */
(function () {
  "use strict";

  const config = window.CompassAbacusConfig;

  function init() {
    const startBtn = document.getElementById("start-voyage-btn");
    const statusMessage = document.getElementById("status-message");
    const levelIndicator = document.getElementById("level-indicator");
    const challengeIndicator = document.getElementById("challenge-indicator");

    if (!startBtn || !statusMessage || !levelIndicator || !challengeIndicator) {
      return;
    }

    levelIndicator.textContent = `Level 1 / ${config.totalLevels}`;
    challengeIndicator.textContent = `Challenge 1 / ${config.totalChallenges}`;

    startBtn.addEventListener("click", () => {
      statusMessage.textContent =
        "Anchors aweigh! Phase 1 foundation is active and ready for Phase 2.";
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
