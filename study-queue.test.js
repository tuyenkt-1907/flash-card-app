// Run with:  node --test
const test = require("node:test");
const assert = require("node:assert/strict");
const { buildQueue, answerCard, RETRY_GAP } = require("./study-queue.js");

const words = [1, 2, 3, 4, 5].map((id) => ({ id, lesson: id <= 3 ? 1 : 2 }));
const noShuffle = () => 0.999999; // Fisher-Yates with this keeps the original order

test("buildQueue skips known words unless includeKnown is on", () => {
  const known = new Set([2, 4]);
  assert.deepEqual(buildQueue(words, known, false, noShuffle), [1, 3, 5]);
  assert.deepEqual(buildQueue(words, known, true, noShuffle), [1, 2, 3, 4, 5]);
});

test("buildQueue returns empty when every word is known", () => {
  assert.deepEqual(buildQueue(words, new Set([1, 2, 3, 4, 5]), false, noShuffle), []);
  assert.deepEqual(buildQueue([], new Set(), false, noShuffle), []);
});

test("buildQueue shuffles but keeps every id exactly once", () => {
  const queue = buildQueue(words, new Set(), false, Math.random);
  assert.deepEqual([...queue].sort(), [1, 2, 3, 4, 5]);
});

test("answerCard removes the current card when remembered", () => {
  assert.deepEqual(answerCard([1, 2, 3], true), [2, 3]);
  assert.deepEqual(answerCard([7], true), []);
});

test("answerCard puts a forgotten card RETRY_GAP places later", () => {
  assert.equal(RETRY_GAP, 3);
  assert.deepEqual(answerCard([1, 2, 3, 4, 5, 6], false), [2, 3, 4, 1, 5, 6]);
});

test("answerCard puts a forgotten card at the end of a short queue", () => {
  assert.deepEqual(answerCard([1, 2], false), [2, 1]);
  assert.deepEqual(answerCard([1], false), [1]);
});

test("answerCard on an empty queue stays empty", () => {
  assert.deepEqual(answerCard([], true), []);
  assert.deepEqual(answerCard([], false), []);
});
