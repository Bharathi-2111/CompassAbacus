/**
 * Compass Abacus — Animated Pressure Gauge
 * Tracks boiler/hull pressure (0-100%) across Safe, Warning, and Danger zones.
 */
window.CompassPressureGauge = (function () {
  "use strict";

  let pressure = 15;

  function getZone(value) {
    if (value >= 80) return { key: "danger", label: "DANGER" };
    if (value >= 50) return { key: "warning", label: "WARNING" };
    return { key: "safe", label: "SAFE" };
  }

  function render(fillEl, labelEl, cardEl) {
    if (!fillEl || !labelEl || !cardEl) return;
    const zone = getZone(pressure);
    fillEl.style.width = `${pressure}%`;
    fillEl.className = `pressure-fill zone-${zone.key}`;
    labelEl.textContent = `${pressure}% — ${zone.label}`;
    cardEl.classList.toggle("pressure-danger-pulse", zone.key === "danger");
  }

  function adjust(delta, fillEl, labelEl, cardEl) {
    pressure = Math.max(0, Math.min(100, pressure + delta));
    render(fillEl, labelEl, cardEl);
    return pressure;
  }

  function reset(fillEl, labelEl, cardEl) {
    pressure = 15;
    render(fillEl, labelEl, cardEl);
  }

  return {
    adjust,
    reset,
    render: (fillEl, labelEl, cardEl) => render(fillEl, labelEl, cardEl),
    getPressure: () => pressure
  };
})();
