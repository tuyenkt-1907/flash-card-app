// Multiple-choice options for quiz mode. Pure function, no DOM,
// so it can be tested with Node and loaded directly in the browser.
(function (root) {
  const { shuffle } = typeof module !== "undefined" && module.exports
    ? require("./study-queue.js")
    : root.StudyQueue;

  // field: "meaning" (question shows Japanese) or "word" (question shows meaning).
  // Distractors come from the same lesson first (harder to guess), then others.
  function buildChoices(target, words, field, count = 4, random = Math.random) {
    const correct = target[field];
    const seen = new Set([correct]);
    const sameLesson = shuffle(words.filter((w) => w.lesson === target.lesson), random);
    const otherLessons = shuffle(words.filter((w) => w.lesson !== target.lesson), random);

    const distractors = [];
    for (const w of [...sameLesson, ...otherLessons]) {
      if (distractors.length >= count - 1) break;
      const text = w[field];
      if (!text || seen.has(text)) continue;
      seen.add(text);
      distractors.push(text);
    }

    const options = shuffle([correct, ...distractors], random);
    return { options, correctIndex: options.indexOf(correct) };
  }

  const api = { buildChoices };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.QuizChoices = api;
})(typeof window !== "undefined" ? window : globalThis);
