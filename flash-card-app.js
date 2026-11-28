// Flash card screen: wires the vocabulary (vocab.js), the study queue (study-queue.js)
// and the review schedule (spaced-repetition-schedule.js) to the page,
// and saves progress in the browser.
(function () {
  const STORAGE_KEY = "mimikara-n3-flashcard";
  const SR = window.SpacedRepetition;
  const words = window.VOCAB || [];
  const wordById = new Map(words.map((w) => [w.id, w]));
  const $ = (id) => document.getElementById(id);

  // ---- Saved data: review schedule per word + settings (kept in this browser only) ----
  function loadSaved() {
    let saved = {};
    try {
      saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
    } catch (err) {
      // Storage blocked or unreadable: start fresh.
    }
    return {
      progress: SR.loadProgress(saved, Date.now()), lesson: saved.lesson || "all",
      mode: saved.mode === "vn" ? "vn" : "jp", studyMode: saved.studyMode === "quiz" ? "quiz" : "card",
    };
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        progress: state.progress, lesson: state.lesson, mode: state.mode, studyMode: state.studyMode,
      }));
    } catch (err) {
      // Private window or storage blocked: the app still works, progress just isn't kept.
    }
  }

  const state = { ...loadSaved(), includeKnown: false, queue: [], flipped: false };
  let quizView = null; // created at startup, see bottom of file

  function lessonWords() {
    return state.lesson === "all" ? words : words.filter((w) => String(w.lesson) === state.lesson);
  }

  // ---- Rendering ----
  function fillLessonSelect() {
    const lessons = new Map();
    words.forEach((w) => {
      const entry = lessons.get(w.lesson) || { title: w.lessonTitle, count: 0 };
      entry.count++;
      lessons.set(w.lesson, entry);
    });
    const options = [`<option value="all">Tất cả (${words.length} từ)</option>`];
    lessons.forEach((info, lesson) => {
      options.push(`<option value="${lesson}">Bài ${lesson} – ${info.title} (${info.count})</option>`);
    });
    $("lesson-select").innerHTML = options.join("");
    if (state.lesson !== "all" && !lessons.has(Number(state.lesson))) state.lesson = "all";
    $("lesson-select").value = state.lesson;
    $("mode-select").value = state.mode;
    $("study-mode-select").value = state.studyMode;
  }

  function renderProgress() {
    const list = lessonWords();
    const knownCount = list.filter((w) => SR.isKnown(state.progress[w.id])).length;
    const percent = list.length ? Math.round((knownCount / list.length) * 100) : 0;
    $("progress-text").textContent =
      `Đã nhớ ${knownCount}/${list.length} từ (${percent}%) · Còn ${state.queue.length} thẻ hôm nay`;
    $("progress-fill").style.width = percent + "%";
  }

  // "Từ mới" / "Đang học" / "Cấp 3 · ôn 7 ngày/lần"
  function statusLabel(entry) {
    if (!entry) return "Từ mới";
    if (!SR.isKnown(entry)) return "Đang học";
    return `Cấp ${entry.box} · ôn ${SR.INTERVAL_DAYS[entry.box - 1]} ngày/lần`;
  }

  function doneMessage() {
    const entries = lessonWords().map((w) => state.progress[w.id]);
    const next = SR.nextDue(entries, Date.now());
    if (next === null) return "Bạn đã học hết các từ trong phần đang chọn.";
    const count = entries.filter((e) => SR.isKnown(e) && e.due === next).length;
    const date = new Date(next).toLocaleDateString("vi-VN", { weekday: "long", day: "2-digit", month: "2-digit" });
    return `Hôm nay hết từ cần ôn. Lần ôn tiếp theo: ${date} (${count} từ).`;
  }

  function renderCard() {
    renderProgress();
    const word = wordById.get(state.queue[0]);
    const quiz = state.studyMode === "quiz";
    $("study-area").hidden = !word || quiz;
    $("quiz-area").hidden = !word || !quiz;
    $("done-area").hidden = !!word;
    if (!word) {
      $("done-text").textContent = doneMessage();
      return;
    }
    const badge = `Bài ${word.lesson} · #${word.id} · ${statusLabel(state.progress[word.id])}`;
    if (quiz) {
      quizView.show(word, state.mode, badge);
      return;
    }
    state.flipped = false;
    $("card").classList.remove("flipped");
    $("card-badge").textContent = badge;
    $("front-text").textContent = state.mode === "jp" ? word.word : word.meaning;
    $("front-text").classList.toggle("jp", state.mode === "jp");
    $("back-word").textContent = word.word;
    $("back-reading").textContent = word.reading;
    $("back-meaning").textContent = word.meaning;
  }

  // ---- Actions ----
  function startRound() {
    const now = Date.now();
    state.queue = StudyQueue.buildQueue(lessonWords(),
      (w) => state.includeKnown || SR.isDue(state.progress[w.id], now));
    renderCard();
  }

  function flip() {
    state.flipped = !state.flipped;
    $("card").classList.toggle("flipped", state.flipped);
  }

  function answer(remembered) {
    const id = state.queue[0];
    if (id === undefined) return;
    state.progress[id] = SR.scheduleAnswer(state.progress[id], remembered, Date.now());
    state.queue = StudyQueue.answerCard(state.queue, remembered);
    save();
    renderCard();
  }

  function speak() {
    const word = wordById.get(state.queue[0]);
    if (!word || !("speechSynthesis" in window)) return;
    const utterance = new SpeechSynthesisUtterance(word.reading || word.word);
    utterance.lang = "ja-JP";
    speechSynthesis.cancel();
    speechSynthesis.speak(utterance);
  }

  function resetLesson() {
    if (!confirm("Xoá toàn bộ tiến độ và lịch ôn của phần đang chọn?")) return;
    lessonWords().forEach((w) => delete state.progress[w.id]);
    save();
    startRound();
  }

  // ---- Events ----
  $("card").addEventListener("click", flip);
  $("btn-known").addEventListener("click", () => answer(true));
  $("btn-again").addEventListener("click", () => answer(false));
  $("btn-speak").addEventListener("click", speak);
  $("btn-quiz-speak").addEventListener("click", speak);
  $("study-mode-select").addEventListener("change", (e) => { state.studyMode = e.target.value; save(); renderCard(); });
  $("btn-reset").addEventListener("click", resetLesson);
  $("btn-review").addEventListener("click", () => {
    state.queue = StudyQueue.buildQueue(lessonWords(), () => true);
    renderCard();
  });
  $("lesson-select").addEventListener("change", (e) => { state.lesson = e.target.value; save(); startRound(); });
  $("mode-select").addEventListener("change", (e) => { state.mode = e.target.value; save(); renderCard(); });
  $("include-known").addEventListener("change", (e) => { state.includeKnown = e.target.checked; startRound(); });

  document.addEventListener("keydown", (e) => {
    if (e.target.tagName === "SELECT" || e.target.tagName === "INPUT") return;
    if (e.key.toLowerCase() === "s") speak();
    else if (state.studyMode === "quiz") quizView.handleKey(e);
    else if (e.key === " " || e.key === "Enter") { e.preventDefault(); flip(); }
    else if (e.key === "ArrowRight") answer(true);
    else if (e.key === "ArrowLeft") answer(false);
  });

  if (words.length === 0) {
    document.querySelector(".app").innerHTML =
      "<p>Chưa có dữ liệu từ vựng. Hãy chạy <code>python convert-excel-to-vocab.py</code> trước.</p>";
    return;
  }
  quizView = createQuizView({ words, onAnswered: answer });
  save(); // persist right away so data migrated from the old format is not re-migrated each visit
  fillLessonSelect();
  startRound();
})();
