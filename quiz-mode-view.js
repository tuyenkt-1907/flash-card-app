// Quiz mode screen: shows one question with 4 choices, marks the answer,
// then reports remembered (correct) / not remembered (wrong) back to the app.
window.createQuizView = function ({ words, onAnswered }) {
  const $ = (id) => document.getElementById(id);
  let current = null; // { word, correctIndex, pickedIndex }

  function show(word, mode) {
    const field = mode === "jp" ? "meaning" : "word";
    const { options, correctIndex } = QuizChoices.buildChoices(word, words, field);
    current = { word, correctIndex, pickedIndex: null };

    $("quiz-badge").textContent = `Bài ${word.lesson} · #${word.id}`;
    $("quiz-question").textContent = mode === "jp" ? word.word : word.meaning;
    $("quiz-question").classList.toggle("jp", mode === "jp");
    $("quiz-prompt").textContent = mode === "jp" ? "Nghĩa của từ này là gì?" : "Từ tiếng Nhật nào có nghĩa này?";
    $("quiz-feedback").hidden = true;
    $("btn-quiz-next").hidden = true;

    const list = $("quiz-options");
    list.innerHTML = "";
    options.forEach((text, index) => {
      const button = document.createElement("button");
      button.className = "btn quiz-option" + (field === "word" ? " jp" : "");
      button.innerHTML = `<span class="quiz-key">${index + 1}</span>`;
      button.append(text);
      button.addEventListener("click", () => pick(index));
      list.append(button);
    });
  }

  function pick(index) {
    if (!current || current.pickedIndex !== null) return;
    current.pickedIndex = index;
    const correct = index === current.correctIndex;
    const buttons = $("quiz-options").children;
    [...buttons].forEach((b, i) => {
      b.disabled = true;
      if (i === current.correctIndex) b.classList.add("correct");
      else if (i === index) b.classList.add("wrong");
    });

    const w = current.word;
    $("quiz-result").textContent = correct ? "✓ Chính xác!" : "✗ Chưa đúng";
    $("quiz-result").className = correct ? "result-correct" : "result-wrong";
    $("quiz-answer").textContent = [w.word, w.reading, w.meaning].filter(Boolean).join(" · ");
    $("quiz-feedback").hidden = false;
    $("btn-quiz-next").hidden = false;
    $("btn-quiz-next").focus();
  }

  function next() {
    if (!current || current.pickedIndex === null) return;
    const remembered = current.pickedIndex === current.correctIndex;
    current = null;
    onAnswered(remembered);
  }

  // Keys 1-4 pick an answer, Enter/Space/→ go to the next question.
  function handleKey(e) {
    const number = Number(e.key);
    if (number >= 1 && number <= $("quiz-options").children.length) pick(number - 1);
    else if (e.key === "Enter" || e.key === " " || e.key === "ArrowRight") {
      e.preventDefault();
      next();
    }
  }

  $("btn-quiz-next").addEventListener("click", next);
  return { show, handleKey };
};
