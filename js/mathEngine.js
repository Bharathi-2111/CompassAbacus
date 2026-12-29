/**
 * Compass Abacus — Mathematical Engine & 10 Puzzle Challenges
 * 5 Levels x 2 Challenges = 10 unique nautical puzzles with starting values,
 * target calculations, instructions, answers, and difficulty progression.
 */
window.CompassMathEngine = (function () {
  "use strict";

  const LEVEL_CHALLENGES = {
    1: [
      {
        id: 1,
        title: "Harbor Departure",
        difficulty: "Calm",
        instruction: "Start at 2 knots (two Earth beads in 1s) and add 5 knots to reach 7.",
        hint: "In the 1s column, slide the upper Heaven bead (worth 5) down toward the brass bar.",
        startingValue: 2,
        op: "+",
        operand: 5,
        prompt: "2 + 5",
        expected: 7
      },
      {
        id: 2,
        title: "Harbor Buoy",
        difficulty: "Calm",
        instruction: "Start at 9 fathoms (Heaven 5 + four Earth 1s) and subtract 4 fathoms.",
        hint: "In the 1s column, slide all 4 lower Earth beads down away from the bar, leaving only Heaven (5).",
        startingValue: 9,
        op: "-",
        operand: 4,
        prompt: "9 - 4",
        expected: 5
      }
    ],
    2: [
      {
        id: 3,
        title: "Teal Current",
        difficulty: "Breezy",
        instruction: "Your log reads 12 leagues. Add 15 leagues to reach Teal Shoals.",
        hint: "Add 1 Earth bead in 10s (+10) and 1 Heaven bead in 1s (+5) to reach 27.",
        startingValue: 12,
        op: "+",
        operand: 15,
        prompt: "12 + 15",
        expected: 27
      },
      {
        id: 4,
        title: "Shoal Surge",
        difficulty: "Breezy+",
        instruction: "Start at 34 knots and add 25 knots to ride the ocean current.",
        hint: "In 10s, activate Heaven (5) and clear 3 Earths? Wait: 3+2=5, so set 10s to Heaven (5) and Earth (0). In 1s, activate Heaven (5) for 4+5=9!",
        startingValue: 34,
        op: "+",
        operand: 25,
        prompt: "34 + 25",
        expected: 59
      }
    ],
    3: [
      {
        id: 5,
        title: "Coral Passage",
        difficulty: "Moderate",
        instruction: "Begin at 42 miles and subtract 17 miles (borrow 1 ten from 10s).",
        hint: "Borrow 10 from 10s (4 -> 3, then subtract 1 -> 2). In 1s, 12 - 7 = 5 (Heaven bead only).",
        startingValue: 42,
        op: "-",
        operand: 17,
        prompt: "42 - 17",
        expected: 25
      },
      {
        id: 6,
        title: "Tide Shift",
        difficulty: "Moderate+",
        instruction: "Start at 94° heading and subtract 58° using multi-column borrowing.",
        hint: "Borrow 10 from 10s (9 -> 8, then 8 - 5 = 3). In 1s, 14 - 8 = 6 (Heaven 5 + 1 Earth).",
        startingValue: 94,
        op: "-",
        operand: 58,
        prompt: "94 - 58",
        expected: 36
      }
    ],
    4: [
      {
        id: 7,
        title: "Meridian Surge",
        difficulty: "Rough",
        instruction: "Set 125° bearing, add 234° eastbound, then subtract 45° wind drift.",
        hint: "125 + 234 = 359, then 359 - 45 = 314° (NW). Set 100s=3, 10s=1, 1s=4.",
        startingValue: 125,
        op: "+/-",
        operand: "234 - 45",
        prompt: "125 + 234 - 45",
        expected: 314,
        targetBearing: 314
      },
      {
        id: 8,
        title: "Storm Correction",
        difficulty: "Rough+",
        instruction: "Start at 460° arc, subtract 135° storm push, then add 25° rudder trim.",
        hint: "460 - 135 = 325, then 325 + 25 = 350° (NNW). Set 100s=3, 10s=5, 1s=0.",
        startingValue: 460,
        op: "-/+",
        operand: "135 + 25",
        prompt: "460 - 135 + 25",
        expected: 350,
        targetBearing: 350
      }
    ],
    5: [
      {
        id: 9,
        title: "Crown Approach",
        difficulty: "Master",
        instruction: "Begin at 1,240 paces, add 355 paces, then subtract 180 paces for reef clearance.",
        hint: "1240 + 355 = 1595, then 1595 - 180 = 1415. Set 1000s=1, 100s=4, 10s=1, 1s=5 (Heaven).",
        startingValue: 1240,
        op: "+/-",
        operand: "355 - 180",
        prompt: "1240 + 355 - 180",
        expected: 1415,
        targetBearing: 45
      },
      {
        id: 10,
        title: "Final Harbor — Master Navigator",
        difficulty: "Master+",
        instruction: "Start at 2,485 fathoms, subtract 1,130 fathoms, then add 270 fathoms to dock at Crown Island!",
        hint: "2485 - 1130 = 1355, then 1355 + 270 = 1625. Set 1000s=1, 100s=6, 10s=2, 1s=5.",
        startingValue: 2485,
        op: "-/+",
        operand: "1130 + 270",
        prompt: "2485 - 1130 + 270",
        expected: 1625,
        targetBearing: 0
      }
    ]
  };

  function getChallenge(levelId, challengeIndex) {
    const list = LEVEL_CHALLENGES[levelId] || LEVEL_CHALLENGES[1];
    return list[challengeIndex] || list[0];
  }

  function validate(abacusValue, expectedValue) {
    return {
      isCorrect: Number(abacusValue) === Number(expectedValue),
      abacusValue: Number(abacusValue),
      expectedValue: Number(expectedValue)
    };
  }

  return {
    getChallenge,
    validate
  };
})();
