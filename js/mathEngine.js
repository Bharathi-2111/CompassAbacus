/**
 * Compass Abacus — Mathematical Engine
 * Generates addition, subtraction, and multi-column calculations,
 * and validates abacus bead values automatically.
 */
window.CompassMathEngine = (function () {
  "use strict";

  const LEVEL_CHALLENGES = {
    1: [
      { a: 4, op: "+", b: 3, prompt: "4 + 3" },
      { a: 9, op: "-", b: 4, prompt: "9 - 4" }
    ],
    2: [
      { a: 12, op: "+", b: 15, prompt: "12 + 15" },
      { a: 28, op: "-", b: 13, prompt: "28 - 13" }
    ],
    3: [
      { a: 46, op: "+", b: 37, prompt: "46 + 37" },
      { a: 94, op: "-", b: 58, prompt: "94 - 58" }
    ],
    4: [
      { a: 125, op: "+", b: 234, prompt: "125 + 234" },
      { a: 460, op: "-", b: 135, prompt: "460 - 135" }
    ],
    5: [
      { a: 1240, op: "+", b: 355, prompt: "1240 + 355" },
      { a: 2485, op: "-", b: 1130, prompt: "2485 - 1130" }
    ]
  };

  function calculate(a, op, b) {
    if (op === "+") return a + b;
    if (op === "-") return a - b;
    return 0;
  }

  function getChallenge(levelId, challengeIndex) {
    const list = LEVEL_CHALLENGES[levelId] || LEVEL_CHALLENGES[1];
    const item = list[challengeIndex] || list[0];
    return {
      ...item,
      expected: calculate(item.a, item.op, item.b)
    };
  }

  function validate(abacusValue, expectedValue) {
    return {
      isCorrect: Number(abacusValue) === Number(expectedValue),
      abacusValue: Number(abacusValue),
      expectedValue: Number(expectedValue)
    };
  }

  return {
    calculate,
    getChallenge,
    validate
  };
})();
