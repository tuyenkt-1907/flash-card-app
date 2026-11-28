// Run with:  node --test
const test = require("node:test");
const assert = require("node:assert/strict");
const { buildChoices } = require("./quiz-choices.js");

const make = (id, lesson, meaning) => ({ id, lesson, word: "語" + id, reading: "", meaning });
const words = [
  make(1, 1, "một"), make(2, 1, "hai"), make(3, 1, "ba"), make(4, 1, "bốn"), make(5, 1, "năm"),
  make(6, 2, "sáu"), make(7, 2, "bảy"),
];

test("returns 4 distinct options with the correct answer exactly once", () => {
  for (let i = 0; i < 20; i++) {
    const { options, correctIndex } = buildChoices(words[0], words, "meaning");
    assert.equal(options.length, 4);
    assert.equal(new Set(options).size, 4);
    assert.equal(options.filter((o) => o === "một").length, 1);
    assert.equal(options[correctIndex], "một");
  }
});

test("prefers distractors from the same lesson", () => {
  for (let i = 0; i < 20; i++) {
    const { options } = buildChoices(words[0], words, "meaning");
    assert.ok(!options.includes("sáu") && !options.includes("bảy"), options.join(","));
  }
});

test("fills from other lessons when the lesson is too small", () => {
  const { options } = buildChoices(words[5], words, "meaning");
  assert.equal(options.length, 4);
  assert.ok(options.includes("sáu") && options.includes("bảy"));
});

test("skips distractors whose text equals the correct answer", () => {
  const dupes = [make(1, 1, "nóng"), make(2, 1, "nóng"), make(3, 1, "lạnh"), make(4, 1, "ấm"), make(5, 1, "mát")];
  const { options, correctIndex } = buildChoices(dupes[0], dupes, "meaning");
  assert.equal(options.filter((o) => o === "nóng").length, 1);
  assert.equal(options[correctIndex], "nóng");
  assert.equal(options.length, 4);
});

test("returns fewer options when there are not enough words", () => {
  const { options, correctIndex } = buildChoices(words[0], words.slice(0, 2), "meaning");
  assert.equal(options.length, 2);
  assert.equal(options[correctIndex], "một");
});

test("works with the Japanese word as the answer field", () => {
  const { options, correctIndex } = buildChoices(words[2], words, "word");
  assert.equal(options[correctIndex], "語3");
  assert.equal(options.length, 4);
});
