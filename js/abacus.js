/**
 * Compass Abacus — Interactive Nautical Abacus (Phase 7: Draggable Beads)
 * 4-column Soroban-style abacus with click AND mouse/pointer drag interactions,
 * smooth sliding along rods, and automatic column/total value updates.
 */
window.CompassAbacus = (function () {
  "use strict";

  const COLUMNS = [
    { label: "1000s", multiplier: 1000 },
    { label: "100s", multiplier: 100 },
    { label: "10s", multiplier: 10 },
    { label: "1s", multiplier: 1 }
  ];

  const DRAG_THRESHOLD_PX = 4;
  const MAX_SLIDE_PX = 16;

  function create(containerEl, totalEl, onChange) {
    const state = COLUMNS.map(() => ({ heaven: false, earth: 0 }));

    function getColumnValue(col) {
      return (col.heaven ? 5 : 0) + col.earth;
    }

    function getTotalValue() {
      return state.reduce((sum, col, idx) => sum + getColumnValue(col) * COLUMNS[idx].multiplier, 0);
    }

    function attachDragBehavior(beadEl, isHeaven, isActive, onToggle) {
      beadEl.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        beadEl.setPointerCapture(e.pointerId);
        const startY = e.clientY;
        let moved = false;

        beadEl.classList.add("dragging");

        function onPointerMove(moveEvent) {
          const dy = moveEvent.clientY - startY;
          if (Math.abs(dy) > DRAG_THRESHOLD_PX) {
            moved = true;
          }

          // Heaven bead slides down (+Y) to activate, up (-Y) to deactivate
          // Earth bead slides up (-Y) to activate, down (+Y) to deactivate
          const baseOffset = isActive ? (isHeaven ? MAX_SLIDE_PX : -MAX_SLIDE_PX) : 0;
          const clamped = isHeaven
            ? Math.max(0, Math.min(MAX_SLIDE_PX, baseOffset + dy))
            : Math.min(0, Math.max(-MAX_SLIDE_PX, baseOffset + dy));

          beadEl.style.transform = `translateY(${clamped}px)`;
        }

        function onPointerUp(upEvent) {
          beadEl.classList.remove("dragging");
          beadEl.style.transform = "";
          beadEl.removeEventListener("pointermove", onPointerMove);
          beadEl.removeEventListener("pointerup", onPointerUp);
          beadEl.removeEventListener("pointercancel", onPointerUp);

          const dy = upEvent.clientY - startY;
          if (!moved) {
            onToggle();
            return;
          }

          const shouldActivate = isHeaven ? dy > 6 : dy < -6;
          const shouldDeactivate = isHeaven ? dy < -6 : dy > 6;
          if ((shouldActivate && !isActive) || (shouldDeactivate && isActive)) {
            onToggle();
          }
        }

        beadEl.addEventListener("pointermove", onPointerMove);
        beadEl.addEventListener("pointerup", onPointerUp);
        beadEl.addEventListener("pointercancel", onPointerUp);
      });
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
        attachDragBehavior(hBead, true, colState.heaven, () => {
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
          attachDragBehavior(eBead, false, isActive, () => {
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

    function setValue(num) {
      const clamped = Math.max(0, Math.min(9999, Math.floor(Number(num) || 0)));
      let remaining = clamped;
      COLUMNS.forEach((colMeta, idx) => {
        const digit = Math.floor(remaining / colMeta.multiplier);
        remaining %= colMeta.multiplier;
        state[idx].heaven = digit >= 5;
        state[idx].earth = digit % 5;
      });
      render();
    }

    render();

    return {
      reset,
      setValue,
      getValue: getTotalValue
    };
  }

  return { create };
})();
