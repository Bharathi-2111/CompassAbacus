/**
 * Compass Abacus — Level Selection & Progression
 * Manages the 5 nautical levels, difficulty indicators, lock/unlock states,
 * completion status, and star ratings with localStorage persistence.
 */
window.CompassLevels = (function () {
  "use strict";

  const STORAGE_KEY = "compass_abacus_progress_v1";

  const LEVEL_DATA = [
    { id: 1, name: "Harbor of Dawn", difficulty: "Calm", challenges: 2 },
    { id: 2, name: "Teal Shoals", difficulty: "Breezy", challenges: 2 },
    { id: 3, name: "Coral Strait", difficulty: "Moderate", challenges: 2 },
    { id: 4, name: "Stormy Meridian", difficulty: "Rough", challenges: 2 },
    { id: 5, name: "Crown Island", difficulty: "Master", challenges: 2 }
  ];

  function getDefaultProgress() {
    return {
      unlockedUpTo: 1,
      completed: {},
      stars: {}
    };
  }

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return getDefaultProgress();
      const parsed = JSON.parse(raw);
      return {
        unlockedUpTo: Math.max(1, Number(parsed.unlockedUpTo) || 1),
        completed: parsed.completed || {},
        stars: parsed.stars || {}
      };
    } catch (_) {
      return getDefaultProgress();
    }
  }

  function saveProgress(progress) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch (_) {
      // Ignore storage quota/privacy mode errors
    }
  }

  function renderStars(count) {
    const filled = Math.max(0, Math.min(3, count || 0));
    return "★".repeat(filled) + "☆".repeat(3 - filled);
  }

  function renderGrid(containerEl, onSelectLevel) {
    const progress = loadProgress();
    containerEl.innerHTML = "";

    LEVEL_DATA.forEach((lvl) => {
      const isUnlocked = lvl.id <= progress.unlockedUpTo;
      const isCompleted = Boolean(progress.completed[lvl.id]);
      const stars = progress.stars[lvl.id] || 0;

      const card = document.createElement("button");
      card.type = "button";
      card.className = `level-card ${isUnlocked ? "unlocked" : "locked"} ${isCompleted ? "completed" : ""}`;
      card.disabled = !isUnlocked;
      card.setAttribute("data-level", String(lvl.id));

      const statusText = !isUnlocked ? "🔒 Locked" : isCompleted ? "✅ Completed" : "⛵ Ready";

      card.innerHTML = `
        <span class="level-num">Level ${lvl.id}</span>
        <strong>${lvl.name}</strong>
        <span class="difficulty-badge diff-${lvl.difficulty.toLowerCase()}">${lvl.difficulty}</span>
        <span class="level-stars" aria-label="${stars} of 3 stars">${renderStars(stars)}</span>
        <small class="level-status">${statusText}</small>
      `;

      if (isUnlocked) {
        card.addEventListener("click", () => onSelectLevel(lvl));
      }

      containerEl.appendChild(card);
    });
  }

  function completeLevel(levelId, earnedStars) {
    const progress = loadProgress();
    progress.completed[levelId] = true;
    progress.stars[levelId] = Math.max(progress.stars[levelId] || 0, earnedStars || 3);
    if (levelId >= progress.unlockedUpTo && levelId < LEVEL_DATA.length) {
      progress.unlockedUpTo = levelId + 1;
    }
    saveProgress(progress);
    return progress;
  }

  return {
    getLevels: () => LEVEL_DATA,
    renderGrid,
    completeLevel
  };
})();
