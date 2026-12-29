/**
 * Compass Abacus — Nautical Audio & Ambience Engine
 * Synthesizes bead clicks, victory chimes, error tones, and gentle ocean ambience
 * using the Web Audio API with zero external audio dependencies.
 */
window.CompassAudio = (function () {
  "use strict";

  let enabled = true;
  let audioCtx = null;
  let ambienceNode = null;
  let ambienceGain = null;

  function getContext() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freq, duration, type) {
    if (!enabled) return;
    const ctx = getContext();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type || "sine";
      osc.frequency.value = freq || 520;
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + (duration || 0.12));
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + (duration || 0.12));
    } catch (_) {
      // Ignore audio context restrictions
    }
  }

  function startAmbience() {
    if (!enabled || ambienceNode) return;
    const ctx = getContext();
    if (!ctx) return;
    try {
      const bufferSize = ctx.sampleRate * 2;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * 0.25;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 320;

      const gain = ctx.createGain();
      gain.gain.value = 0.035;

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start();

      ambienceNode = noise;
      ambienceGain = gain;
    } catch (_) {
      // Ignore audio context restrictions
    }
  }

  function stopAmbience() {
    if (ambienceNode) {
      try {
        ambienceNode.stop();
      } catch (_) {}
      ambienceNode = null;
      ambienceGain = null;
    }
  }

  function setEnabled(flag) {
    enabled = Boolean(flag);
    if (!enabled) {
      stopAmbience();
    }
  }

  return {
    playClick: (freq) => playTone(freq || 520, 0.12, "sine"),
    playSuccess: () => {
      playTone(587, 0.14, "triangle");
      setTimeout(() => playTone(784, 0.2, "triangle"), 90);
    },
    playAlert: () => playTone(260, 0.18, "sawtooth"),
    startAmbience,
    stopAmbience,
    setEnabled,
    isEnabled: () => enabled
  };
})();
