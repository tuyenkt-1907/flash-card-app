// Study queue logic: which card comes next. Pure functions, no DOM,
// so it can be tested with Node and loaded directly in the browser.
(function (root) {
  // A card answered "Chưa nhớ" comes back after this many other cards.
  const RETRY_GAP = 3;

  // Fisher-Yates shuffle; returns a new array.
  function shuffle(list, random) {
    const result = [...list];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  // Ids of the words to study this round, in random order.
  function buildQueue(words, knownIds, includeKnown, random = Math.random) {
    const ids = words.filter((w) => includeKnown || !knownIds.has(w.id)).map((w) => w.id);
    return shuffle(ids, random);
  }

  // New queue after answering the first card.
  function answerCard(queue, remembered) {
    if (queue.length === 0) return [];
    const [current, ...rest] = queue;
    if (remembered) return rest;
    const position = Math.min(RETRY_GAP, rest.length);
    return [...rest.slice(0, position), current, ...rest.slice(position)];
  }

  const api = { RETRY_GAP, shuffle, buildQueue, answerCard };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.StudyQueue = api;
})(typeof window !== "undefined" ? window : globalThis);
