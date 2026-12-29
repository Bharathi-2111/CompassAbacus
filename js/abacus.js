/**
 * Compass Abacus — Interactive Nautical Abacus
 * 4-column Soroban-style abacus (Thousands, Hundreds, Tens, Ones)
 * with Heaven (5) and Earth (1) beads, horizontal reckoning bar, and live readouts.
 */
window.CompassAbacus = (function () {
  "use strict";

  const COLUMNS = [
    { label: "1000s", multiplier: 1000 },
    { label: "100s", multiplier: 100 },
    { label: "10s", multiplier: 10 },
    { label: "1s", multiplier: 1 }
  ];

  function create(containerEl, totalEl, onChange) {
    const state = COLUMNS.map(() => ({ heaven: false, earth: 0 }));

    function getColumnValue(col) {
      return (col.heaven ? 5 : 0) + col.earth;
    }

    function getTotalValue() {
      return state.reduce((sum, col, idx) => sum + getColumnValue(col) * COLUMNS[idx].multiplier, 0);
    }

    function render() {
      containerEl.innerHTML = "";

      COLUMNS.forEach((colMeta, colIdx) => {
        const colState = state[colIdx];
        const colEl = document.createElement("div");
        colEl.className = "abacus-column";

        // Heaven section (1 bead worth 5)
        const heavenZone = document.createElement("div");
        heavenZone.className = "bead-zone heaven-zone";
        const hBead = document.createElement("button");
        hBead.type = "button";
        hBead.className = `bead bead-heaven ${colState.heaven ? "active" : ""}`;
        hBead.setAttribute("aria-label", `${colMeta.label} Heaven bead (5)`);
        hBead.addEventListener("click", () => {
          colState.heaven = !colState.heaven;
          render();
          if (onChange) onChange(getTotalValue());
        });
        heavenZone.appendChild(hBead);

        // Horizontal brass reckoning bar
        const beam = document.createElement("div");
        beam.className = "reckoning-bar";

        // Earth section (4 beads worth 1 each)
        const earthZone = document.createElement("div");
        earthZone.className = "bead-zone earth-zone";
        for (let i = 1; i <= 4; i++) {
          const eBead = document.createElement("button");
          eBead.type = "button";
          const isActive = i <= colState.earth;
          eBead.className = `bead bead-earth ${isActive ? "active" : ""}`;
          eBead.setAttribute("aria-label", `${colMeta.label} Earth bead ${i}`);
          eBead.addEventListener("click", () => {
            colState.earth = colState.earth === i ? i - 1 : i;
            render();
            if (onChange) onChange(getTotalValue());
          });
          earthZone.appendChild(eBead);
        }

        // Column digit & place-value indicator
        const digitEl = document.createElement("div");
        digitEl.className = "col-digit";
        digitEl.textContent = String(getColumnValue(colState));

        const labelEl = document.createElement("div");
        labelEl.className = "col-label";
        labelEl.textContent = colMeta.label;

        colEl.appendChild(heavenZone);
        colEl.appendChild(beam);
        colEl.appendChild(earthZone);
        colEl.appendChild(digitEl);
        colEl.appendChild(labelEl);
        containerEl.appendChild(colEl);
      });

      if (totalEl) {
        totalEl.textContent = String(getTotalValue());
      }
    }

    function reset() {
      state.forEach((col) => {
        col.heaven = false;
        col.earth = 0;
      });
      render();
      if (onChange) onChange(0);
    }

    render();

    return {
      reset,
      getValue: getTotalValue
    };
  }

  return { create };
})();
