(function () {
  "use strict";

  const STORAGE_KEY = "nl_trivia_custom_questions_v1";
  const QUESTIONS_PER_ROUND = 10;

  let questionPool = [];
  let roundQuestions = [];
  let currentIndex = 0;
  let score = 0;
  let answerSubmitted = false;
  let roundHistory = [];

  const poolCountBadge = document.getElementById("pool-count-badge");
  const questionCounter = document.getElementById("question-counter");
  const liveScore = document.getElementById("live-score");
  const progressBarContainer = document.getElementById("progress-bar-container");
  const progressFill = document.getElementById("progress-fill");

  const quizForm = document.getElementById("quiz-form");
  const questionText = document.getElementById("question-text");
  const questionCategory = document.getElementById("question-category");
  const optionsContainer = document.getElementById("options-container");
  const quizFeedback = document.getElementById("quiz-feedback");
  const submitAnswerBtn = document.getElementById("submit-answer-btn");
  const nextQuestionBtn = document.getElementById("next-question-btn");

  const resultsPanel = document.getElementById("results-panel");
  const finalScoreValue = document.getElementById("final-score-value");
  const finalRankMessage = document.getElementById("final-rank-message");
  const reviewList = document.getElementById("review-list");
  const playAgainBtn = document.getElementById("play-again-btn");

  const addQuestionForm = document.getElementById("add-question-form");
  const newQuestionInput = document.getElementById("new-question");
  const optionInputs = [
    document.getElementById("option-0"),
    document.getElementById("option-1"),
    document.getElementById("option-2"),
    document.getElementById("option-3")
  ];
  const correctAnswerSelect = document.getElementById("correct-answer-select");
  const newCategoryInput = document.getElementById("new-category");
  const addFormStatus = document.getElementById("add-form-status");
  const resetStorageBtn = document.getElementById("reset-storage-btn");

  function loadCustomQuestions() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      console.error("Failed to parse custom questions from localStorage:", err);
      return [];
    }
  }

  function saveCustomQuestions(customQuestions) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(customQuestions));
  }

  function refreshQuestionPool() {
    const customQuestions = loadCustomQuestions();
    questionPool = [...DEFAULT_QUESTIONS, ...customQuestions];
    poolCountBadge.textContent = `Pool: ${questionPool.length} Questions`;
  }

  function shuffleArray(array) {
    const copy = [...array];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function startNewRound() {
    refreshQuestionPool();
    const count = Math.min(QUESTIONS_PER_ROUND, questionPool.length);
    roundQuestions = shuffleArray(questionPool).slice(0, count);
    currentIndex = 0;
    score = 0;
    answerSubmitted = false;
    roundHistory = [];

    resultsPanel.classList.add("hidden");
    quizForm.classList.remove("hidden");
    updateScoreHeader();
    renderCurrentQuestion();
  }

  function updateScoreHeader() {
    const total = roundQuestions.length;
    const displayNum = Math.min(currentIndex + 1, total);
    questionCounter.textContent = `Question ${displayNum} of ${total}`;
    liveScore.textContent = `Score: ${score}`;

    const percent = (displayNum / total) * 100;
    progressFill.style.width = `${percent}%`;
    progressBarContainer.setAttribute("aria-valuenow", String(displayNum));
  }

  function renderCurrentQuestion() {
    answerSubmitted = false;
    quizFeedback.className = "feedback-banner hidden";
    quizFeedback.textContent = "";
    submitAnswerBtn.classList.remove("hidden");
    nextQuestionBtn.classList.add("hidden");

    const currentQ = roundQuestions[currentIndex];
    questionText.textContent = currentQ.question;
    questionCategory.textContent = currentQ.category || "General";

    optionsContainer.innerHTML = "";

    currentQ.options.forEach((optionText, idx) => {
      const label = document.createElement("label");
      label.className = "option-label";
      label.setAttribute("for", `answer-opt-${idx}`);

      const radio = document.createElement("input");
      radio.type = "radio";
      radio.name = "triviaAnswer";
      radio.id = `answer-opt-${idx}`;
      radio.value = String(idx);

      radio.addEventListener("change", () => {
        if (answerSubmitted) return;
        document.querySelectorAll(".option-label").forEach((el) => el.classList.remove("selected"));
        label.classList.add("selected");
      });

      const span = document.createElement("span");
      span.textContent = optionText;

      label.appendChild(radio);
      label.appendChild(span);
      optionsContainer.appendChild(label);
    });

    updateScoreHeader();
  }

  function handleQuizSubmit(event) {
    event.preventDefault();

    if (answerSubmitted) return;

    const selectedRadio = quizForm.querySelector('input[name="triviaAnswer"]:checked');
    if (!selectedRadio) {
      showFeedback(quizFeedback, "Please select an answer before submitting.", "error");
      return;
    }

    answerSubmitted = true;
    const selectedIdx = Number(selectedRadio.value);
    const currentQ = roundQuestions[currentIndex];
    const isCorrect = selectedIdx === currentQ.correctIndex;

    const allLabels = optionsContainer.querySelectorAll(".option-label");
    allLabels.forEach((label, idx) => {
      const input = label.querySelector("input");
      input.disabled = true;
      label.classList.remove("selected");

      if (idx === currentQ.correctIndex) {
        label.classList.add("correct-choice");
      } else if (idx === selectedIdx && !isCorrect) {
        label.classList.add("wrong-choice");
      }
    });

    if (isCorrect) {
      score += 1;
      showFeedback(quizFeedback, "Spot on! That is the correct answer.", "success");
    } else {
      const rightAnswerText = currentQ.options[currentQ.correctIndex];
      showFeedback(quizFeedback, `Not quite! The correct answer is: ${rightAnswerText}.`, "error");
    }

    roundHistory.push({
      question: currentQ.question,
      userAnswer: currentQ.options[selectedIdx],
      correctAnswer: currentQ.options[currentQ.correctIndex],
      isCorrect
    });

    liveScore.textContent = `Score: ${score}`;
    submitAnswerBtn.classList.add("hidden");

    if (currentIndex < roundQuestions.length - 1) {
      nextQuestionBtn.textContent = "Next Question →";
    } else {
      nextQuestionBtn.textContent = "See Final Score";
    }
    nextQuestionBtn.classList.remove("hidden");
  }

  function handleNextQuestion() {
    if (currentIndex < roundQuestions.length - 1) {
      currentIndex += 1;
      renderCurrentQuestion();
    } else {
      showFinalResults();
    }
  }

  function showFinalResults() {
    quizForm.classList.add("hidden");
    resultsPanel.classList.remove("hidden");
    progressFill.style.width = "100%";

    const total = roundQuestions.length;
    finalScoreValue.textContent = String(score);

    if (score === total) {
      finalRankMessage.textContent = "Honorary Newfoundlander! A flawless 10 out of 10!";
    } else if (score >= 7) {
      finalRankMessage.textContent = "Right on, b'y! You know The Rock inside and out.";
    } else if (score >= 4) {
      finalRankMessage.textContent = "Solid effort! A quick trip around the bay will get you to 10.";
    } else {
      finalRankMessage.textContent = "Time for a screech-in and another round to sharpen your skills!";
    }

    reviewList.innerHTML = "";
    roundHistory.forEach((entry, idx) => {
      const div = document.createElement("div");
      div.className = `review-item ${entry.isCorrect ? "correct" : "incorrect"}`;
      div.innerHTML = `
        <strong>Q${idx + 1}:</strong> ${escapeHtml(entry.question)}<br />
        <span>Your answer: <strong>${escapeHtml(entry.userAnswer)}</strong></span>
        ${entry.isCorrect ? " ✓" : ` &bull; Correct answer: <strong>${escapeHtml(entry.correctAnswer)}</strong>`}
      `;
      reviewList.appendChild(div);
    });
  }


  function handleAddQuestionSubmit(event) {
    event.preventDefault();

    const allFields = [newQuestionInput, ...optionInputs, correctAnswerSelect, newCategoryInput];
    allFields.forEach((field) => field.classList.remove("invalid-field"));

    const questionVal = newQuestionInput.value.trim();
    const optionVals = optionInputs.map((input) => input.value.trim());
    const correctVal = correctAnswerSelect.value;
    const categoryVal = newCategoryInput.value.trim();

    let hasError = false;

    if (!questionVal) {
      newQuestionInput.classList.add("invalid-field");
      hasError = true;
    }

    optionInputs.forEach((input, idx) => {
      if (!optionVals[idx]) {
        input.classList.add("invalid-field");
        hasError = true;
      }
    });

    if (correctVal === "") {
      correctAnswerSelect.classList.add("invalid-field");
      hasError = true;
    }

    if (!categoryVal) {
      newCategoryInput.classList.add("invalid-field");
      hasError = true;
    }

    if (hasError) {
      showFeedback(addFormStatus, "Please fill out every field before saving your trivia question.", "error");
      return;
    }

    const newEntry = {
      question: questionVal,
      options: optionVals,
      correctIndex: Number(correctVal),
      category: categoryVal
    };

    const customQuestions = loadCustomQuestions();
    customQuestions.push(newEntry);
    saveCustomQuestions(customQuestions);

    refreshQuestionPool();
    addQuestionForm.reset();
    showFeedback(
      addFormStatus,
      `Question saved! The trivia pool now has ${questionPool.length} questions and will include yours in new rounds.`,
      "success"
    );
  }

  function handleResetCustomQuestions() {
    localStorage.removeItem(STORAGE_KEY);
    refreshQuestionPool();
    showFeedback(
      addFormStatus,
      `Custom questions cleared. Pool reset to ${questionPool.length} default questions.`,
      "success"
    );
  }

  
  function showFeedback(element, message, type) {
    element.textContent = message;
    element.className = `feedback-banner ${type}`;
  }

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  // Event Listeners
  quizForm.addEventListener("submit", handleQuizSubmit);
  nextQuestionBtn.addEventListener("click", handleNextQuestion);
  playAgainBtn.addEventListener("click", startNewRound);
  addQuestionForm.addEventListener("submit", handleAddQuestionSubmit);
  resetStorageBtn.addEventListener("click", handleResetCustomQuestions);

  startNewRound();
})();
