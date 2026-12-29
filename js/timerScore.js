/**
 * Compass Abacus — Countdown Timer & Scoring System
 * Manages per-challenge countdowns, pause/resume, expiration,
 * base points, time bonus points, and mistake penalties.
 */
window.CompassTimerScore = (function () {
  "use strict";

  const DEFAULT_SECONDS = 60;
  let remainingSeconds = DEFAULT_SECONDS;
  let score = 0;
  let intervalId = null;
  let isPaused = false;
  let onTickCb = null;
  let onExpireCb = null;

  function start(seconds, onTick, onExpire) {
    stop();
    remainingSeconds = seconds || DEFAULT_SECONDS;
    isPaused = false;
    onTickCb = onTick;
    onExpireCb = onExpire;
    if (onTickCb) onTickCb(remainingSeconds);

    intervalId = setInterval(() => {
      if (isPaused) return;
      remainingSeconds -= 1;
      if (onTickCb) onTickCb(remainingSeconds);
      if (remainingSeconds <= 0) {
        stop();
        if (onExpireCb) onExpireCb();
      }
    }, 1000);
  }

  function pause() {
    isPaused = true;
  }

  function resume() {
    isPaused = false;
  }

  function stop() {
    if (intervalId !== null) {
      clearInterval(intervalId);
      intervalId = null;
    }
  }

  function addScore(basePoints) {
    const timeBonus = Math.max(0, remainingSeconds) * 2;
    score += basePoints + timeBonus;
    return { score, timeBonus };
  }

  function applyPenalty(points) {
    score = Math.max(0, score - points);
    return score;
  }

  function resetScore() {
    score = 0;
    return score;
  }

  return {
    start,
    pause,
    resume,
    stop,
    addScore,
    applyPenalty,
    resetScore,
    getScore: () => score,
    getRemaining: () => remainingSeconds
  };
})();
