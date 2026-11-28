// Spaced repetition (Leitner boxes): when each word should be reviewed again.
// A word's progress entry is { box, due }:
//   box 0      = still learning (new or forgotten), always due
//   box 1..6   = remembered; next review after INTERVAL_DAYS[box - 1] days
//   due        = timestamp (ms) from which the word shows up again
// Pure functions, no DOM, so it can be tested with Node and loaded in the browser.
(function (root) {
  const INTERVAL_DAYS = [1, 3, 7, 14, 30, 60];
  const MAX_BOX = INTERVAL_DAYS.length;

  // Midnight (local time) `days` days after `now`: a word learned at 22:00
  // is due the next morning, not at 22:00 the next day.
  function startOfDayPlus(now, days) {
    const date = new Date(now);
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() + days);
    return date.getTime();
  }

  function isKnown(entry) {
    return !!entry && entry.box > 0;
  }

  function isDue(entry, now) {
    return !isKnown(entry) || entry.due <= now;
  }

  function scheduleAnswer(entry, remembered, now) {
    if (!remembered) return { box: 0, due: now };
    if (isKnown(entry) && entry.due > now) return entry; // early review: keep the schedule
    const box = Math.min((entry ? entry.box : 0) + 1, MAX_BOX);
    return { box, due: startOfDayPlus(now, INTERVAL_DAYS[box - 1]) };
  }

  // Earliest upcoming review among known words, or null if none.
  function nextDue(entries, now) {
    let earliest = null;
    for (const e of entries) {
      if (isKnown(e) && e.due > now && (earliest === null || e.due < earliest)) earliest = e.due;
    }
    return earliest;
  }

  function isValidEntry(e) {
    return !!e && Number.isInteger(e.box) && e.box >= 0 && e.box <= MAX_BOX && Number.isFinite(e.due);
  }

  // Read progress from saved browser data. Older versions only stored a list
  // of "known" word ids: those become box 1, due tomorrow. Broken entries are dropped.
  function loadProgress(saved, now) {
    const progress = {};
    if (!saved || typeof saved !== "object") return progress;
    if (saved.progress && typeof saved.progress === "object" && !Array.isArray(saved.progress)) {
      for (const [id, entry] of Object.entries(saved.progress)) {
        if (isValidEntry(entry)) progress[id] = { box: entry.box, due: entry.due };
      }
      return progress;
    }
    if (Array.isArray(saved.known)) {
      const due = startOfDayPlus(now, 1);
      saved.known.forEach((id) => { progress[id] = { box: 1, due }; });
    }
    return progress;
  }

  const api = { INTERVAL_DAYS, MAX_BOX, isKnown, isDue, scheduleAnswer, nextDue, loadProgress };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.SpacedRepetition = api;
})(typeof window !== "undefined" ? window : globalThis);
