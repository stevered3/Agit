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

})