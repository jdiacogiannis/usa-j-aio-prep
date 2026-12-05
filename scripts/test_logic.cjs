/* Scoring, guess threshold, and question draws. Run: node scripts/test_logic.cjs */
const assert = require("assert");
const scoring = require("../js/scoring.js");
const select = require("../js/select.js");

function item(status, module) {
  return { status: status, module: module };
}

const allCorrect = [];
for (let i = 0; i < 40; i++) allCorrect.push(item("correct", "math"));
const perfect = scoring.tally(allCorrect);
assert.strictEqual(perfect.score, 300);
assert.strictEqual(perfect.max, 300);
assert.strictEqual(perfect.correct, 40);

const allBlank = [];
for (let i = 0; i < 40; i++) allBlank.push(item("blank", "ethics"));
const blanks = scoring.tally(allBlank);
assert.strictEqual(blanks.score, 60);
assert.strictEqual(blanks.blank, 40);

const allWrong = [];
for (let i = 0; i < 40; i++) allWrong.push(item("wrong", "coding"));
assert.strictEqual(scoring.tally(allWrong).score, 0);

const mix = [];
for (let i = 0; i < 10; i++) mix.push(item("correct", "math"));
for (let i = 0; i < 10; i++) mix.push(item("blank", "deep"));
for (let i = 0; i < 20; i++) mix.push(item("wrong", "supervised"));
const mixed = scoring.tally(mix);
assert.strictEqual(mixed.score, 90);
assert.strictEqual(mixed.byModule.math.points, 75);
assert.strictEqual(mixed.byModule.deep.points, 15);
assert.strictEqual(mixed.byModule.supervised.points, 0);

assert.strictEqual(scoring.shouldGuess(0.2), false);
assert.strictEqual(scoring.shouldGuess(0.2000001), true);
assert.strictEqual(scoring.shouldGuess(0.25), true);
assert.strictEqual(scoring.expectedIfGuess(0.25), 1.9);
assert.strictEqual(scoring.expectedIfGuess(1 / 3), 2.5);
assert.strictEqual(scoring.pointsFor("blank"), 1.5);
assert.strictEqual(scoring.statusOf(null, true, 0), "blank");
assert.strictEqual(scoring.statusOf(0, false, 0), "correct");
assert.strictEqual(scoring.statusOf(1, false, 0), "wrong");
assert.strictEqual(scoring.statusOf(null, false, 2), "blank");

const bank = {
  modules: [
    { id: "ethics" },
    { id: "math" },
    { id: "coding" },
    { id: "supervised" },
    { id: "unsupervised" },
    { id: "deep" }
  ],
  questions: []
};
for (const m of bank.modules) {
  for (const d of ["bronze", "silver", "gold"]) {
    for (let i = 0; i < 8; i++) {
      bank.questions.push({ id: m.id + "-" + d + "-" + i, module: m.id, difficulty: d });
    }
  }
}

const rng = select.mulberry32(12345);
const exam = select.pickExam(bank, rng);
assert.strictEqual(exam.length, 40);
const ids = exam.map((q) => q.id);
assert.strictEqual(new Set(ids).size, 40);
const counts = {};
exam.forEach((q) => { counts[q.module] = (counts[q.module] || 0) + 1; });
const countValues = Object.values(counts);
assert.strictEqual(countValues.length, 6);
assert.ok(Math.max.apply(null, countValues) - Math.min.apply(null, countValues) <= 1);

const day = "2026-12-05";
const a = select.dailyQuestions(bank, day).map((q) => q.id).join(",");
const b = select.dailyQuestions(bank, day).map((q) => q.id).join(",");
const c = select.dailyQuestions(bank, "2026-12-06").map((q) => q.id).join(",");
assert.strictEqual(a, b);
assert.notStrictEqual(a, c);
assert.strictEqual(select.dailyQuestions(bank, day).length, 5);

const practice = select.pickPractice(bank, "math", "gold", 20, select.mulberry32(7));
assert.ok(practice.length <= 8);
assert.ok(practice.every((q) => q.module === "math" && q.difficulty === "gold"));

console.log("logic tests passed");
