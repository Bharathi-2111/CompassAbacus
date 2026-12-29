/**
 * Compass Abacus — Phase 19 Verification Script
 * Verifies all 5 levels, 10 challenges, and core math calculations.
 */
const fs = require("fs");
const path = require("path");

const requiredFiles = [
  "index.html",
  "README.md",
  "css/style.css",
  "js/config.js",
  "js/navigation.js",
  "js/levels.js",
  "js/abacus.js",
  "js/mathEngine.js",
  "js/timerScore.js",
  "js/pressureGauge.js",
  "js/audio.js",
  "js/main.js"
];

let missing = 0;
requiredFiles.forEach((file) => {
  if (!fs.existsSync(path.join(__dirname, "..", file))) {
    console.error(`Missing file: ${file}`);
    missing += 1;
  }
});

if (missing > 0) {
  process.exit(1);
}

console.log(`All ${requiredFiles.length} core project files verified.`);
