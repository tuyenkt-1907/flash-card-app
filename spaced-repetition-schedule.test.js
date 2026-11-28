// Run with:  node --test
const test = require("node:test");
const assert = require("node:assert/strict");
const S = require("./spaced-repetition-schedule.js");

const at = (y, m, d, h = 0, min = 0) => new Date(y, m - 1, d, h, min).getTime();
const NOW = at(2026, 11, 29, 22, 30); // late evening on purpose

test("intervals are 1, 3, 7, 14, 30, 60 days", () => {
  assert.deepEqual(S.INTERVAL_DAYS, [1, 3, 7, 14, 30, 60]);
});

test("a new word answered correctly goes to box 1, due at the start of tomorrow", () => {
  assert.deepEqual(S.scheduleAnswer(undefined, true, NOW), { box: 1, due: at(2026, 11, 30) });
});

test("a due word answered correctly moves up one box with the matching interval", () => {
  const entry = { box: 2, due: at(2026, 11, 29) };
  assert.deepEqual(S.scheduleAnswer(entry, true, NOW), { box: 3, due: at(2026, 12, 6) });
});

test("the top box stays at the top with a 60-day interval", () => {
  const entry = { box: 6, due: at(2026, 11, 1) };
  assert.deepEqual(S.scheduleAnswer(entry, true, NOW), { box: 6, due: at(2027, 1, 28) });
});

test("a forgotten word drops to box 0 and is due right away", () => {
  for (const entry of [undefined, { box: 0, due: NOW }, { box: 5, due: at(2026, 11, 1) }]) {
    assert.deepEqual(S.scheduleAnswer(entry, false, NOW), { box: 0, due: NOW });
  }
});

test("a box-0 word answered correctly goes to box 1", () => {
  assert.deepEqual(S.scheduleAnswer({ box: 0, due: NOW }, true, NOW), { box: 1, due: at(2026, 11, 30) });
});

test("reviewing a word before it is due does not move it up", () => {
  const entry = { box: 3, due: at(2026, 12, 5) };
  assert.equal(S.scheduleAnswer(entry, true, NOW), entry);
});

test("due dates cross month and year boundaries correctly", () => {
  assert.deepEqual(S.scheduleAnswer(undefined, true, at(2027, 1, 31, 9)), { box: 1, due: at(2027, 2, 1) });
  assert.deepEqual(S.scheduleAnswer(undefined, true, at(2026, 12, 31, 23, 59)), { box: 1, due: at(2027, 1, 1) });
});

test("isDue: new, box-0 and past-due words are due; future ones are not", () => {
  assert.equal(S.isDue(undefined, NOW), true);
  assert.equal(S.isDue({ box: 0, due: at(2026, 12, 9) }, NOW), true);
  assert.equal(S.isDue({ box: 2, due: at(2026, 11, 29) }, NOW), true);
  assert.equal(S.isDue({ box: 2, due: NOW }, NOW), true);
  assert.equal(S.isDue({ box: 2, due: NOW + 1 }, NOW), false);
});

test("isKnown: only box 1 and above counts as known", () => {
  assert.equal(S.isKnown(undefined), false);
  assert.equal(S.isKnown({ box: 0, due: NOW }), false);
  assert.equal(S.isKnown({ box: 1, due: NOW }), true);
});

test("nextDue returns the earliest future due date of known words, or null", () => {
  const entries = [undefined, { box: 0, due: NOW + 5 }, { box: 1, due: at(2026, 12, 2) },
    { box: 2, due: at(2026, 11, 30) }, { box: 3, due: at(2026, 11, 1) }];
  assert.equal(S.nextDue(entries, NOW), at(2026, 11, 30));
  assert.equal(S.nextDue([undefined, { box: 0, due: NOW }], NOW), null);
  assert.equal(S.nextDue([], NOW), null);
});

test("loadProgress keeps valid saved progress", () => {
  const saved = { progress: { 5: { box: 2, due: 123 }, 9: { box: 0, due: 456 } } };
  assert.deepEqual(S.loadProgress(saved, NOW), { 5: { box: 2, due: 123 }, 9: { box: 0, due: 456 } });
});

test("loadProgress migrates the old 'known' list to box 1, due tomorrow", () => {
  assert.deepEqual(S.loadProgress({ known: [3, 7] }, NOW), {
    3: { box: 1, due: at(2026, 11, 30) }, 7: { box: 1, due: at(2026, 11, 30) },
  });
});

test("loadProgress prefers the new format when both are present", () => {
  const saved = { known: [1, 2], progress: { 2: { box: 4, due: 99 } } };
  assert.deepEqual(S.loadProgress(saved, NOW), { 2: { box: 4, due: 99 } });
});

test("loadProgress drops broken entries and handles empty or bad data", () => {
  const saved = { progress: { 1: { box: 9, due: 1 }, 2: { box: -1, due: 1 }, 3: { box: 1 }, 4: null,
    5: { box: "2", due: 1 }, 6: { box: 1.5, due: 1 }, 7: { box: 3, due: 50 } } };
  assert.deepEqual(S.loadProgress(saved, NOW), { 7: { box: 3, due: 50 } });
  assert.deepEqual(S.loadProgress(null, NOW), {});
  assert.deepEqual(S.loadProgress({}, NOW), {});
  assert.deepEqual(S.loadProgress({ known: "oops" }, NOW), {});
  assert.deepEqual(S.loadProgress({ progress: [1, 2] }, NOW), {});
});
