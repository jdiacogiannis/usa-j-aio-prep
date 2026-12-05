/* Exam scoring for USA-J-AIO: correct 7.5, wrong 0, blank 1.5, max 300 on 40 items. */
(function (root) {
  var CORRECT = 7.5;
  var WRONG = 0;
  var BLANK = 1.5;
  var THRESHOLD = 0.2;

  function round1(n) {
    return Math.round(n * 10) / 10;
  }

  function pointsFor(status) {
    if (status === "correct") return CORRECT;
    if (status === "blank") return BLANK;
    return WRONG;
  }

  /* Guess when expected points beat a blank: 7.5 * p > 1.5, so p > 0.2. */
  function shouldGuess(probability) {
    return probability > THRESHOLD;
  }

  function expectedIfGuess(probability) {
    return round1(CORRECT * probability);
  }

  function statusOf(choice, blank, answerIndex) {
    if (blank || choice === null || choice === undefined) return "blank";
    return choice === answerIndex ? "correct" : "wrong";
  }

  function tally(items) {
    var score = 0;
    var correct = 0;
    var blank = 0;
    var wrong = 0;
    var by = {};
    items.forEach(function (item) {
      var status = item.status;
      var pts = pointsFor(status);
      score += pts;
      if (status === "correct") correct += 1;
      else if (status === "blank") blank += 1;
      else wrong += 1;
      var bucket = by[item.module] || { correct: 0, blank: 0, wrong: 0, points: 0, possible: 0 };
      bucket[status] += 1;
      bucket.points += pts;
      bucket.possible += CORRECT;
      by[item.module] = bucket;
    });
    Object.keys(by).forEach(function (key) {
      by[key].points = round1(by[key].points);
      by[key].possible = round1(by[key].possible);
    });
    return {
      score: round1(score),
      max: round1(items.length * CORRECT),
      correct: correct,
      blank: blank,
      wrong: wrong,
      byModule: by
    };
  }

  var api = {
    CORRECT: CORRECT,
    WRONG: WRONG,
    BLANK: BLANK,
    THRESHOLD: THRESHOLD,
    round1: round1,
    pointsFor: pointsFor,
    shouldGuess: shouldGuess,
    expectedIfGuess: expectedIfGuess,
    statusOf: statusOf,
    tally: tally
  };

  root.JAIO = root.JAIO || {};
  root.JAIO.scoring = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
