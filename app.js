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
})