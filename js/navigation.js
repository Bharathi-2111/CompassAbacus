/**
 * Compass Abacus — Screen Navigation Controller
 * Manages smooth transitions and history between Home, Instructions,
 * Level Selection, Gameplay, Pause, and Victory screens.
 */
window.CompassNavigation = (function () {
  "use strict";

  const historyStack = ["screen-home"];

  function showScreen(targetId, pushHistory) {
    const screens = document.querySelectorAll(".screen");
    const target = document.getElementById(targetId);
    if (!target) return;

    screens.forEach((screen) => {
      screen.classList.remove("screen-active");
    });

    target.classList.add("screen-active");

    if (pushHistory !== false) {
      const last = historyStack[historyStack.length - 1];
      if (last !== targetId) {
        historyStack.push(targetId);
      }
    }
  }

  function goBack() {
    if (historyStack.length > 1) {
      historyStack.pop();
      const previousId = historyStack[historyStack.length - 1];
      showScreen(previousId, false);
    } else {
      goHome();
    }
  }

  function goHome() {
    historyStack.length = 0;
    historyStack.push("screen-home");
    showScreen("screen-home", false);
  }

  return {
    goTo: (id) => showScreen(id, true),
    goBack,
    goHome
  };
})();
