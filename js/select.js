/* Question draws: mocks, daily seeds, practice pools. Pure functions, no DOM. */
(function (root) {
  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function hashString(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function shuffle(list, rng) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
    return a;
  }

  function moduleIds(bank) {
    return bank.modules.map(function (m) { return m.id; });
  }

  function pool(bank, moduleId, difficulty) {
    return bank.questions.filter(function (q) {
      if (moduleId && moduleId !== "all" && q.module !== moduleId) return false;
      if (difficulty && difficulty !== "mixed" && q.difficulty !== difficulty) return false;
      return true;
    });
  }

  /* Spread `n` questions across modules so counts differ by at most one.
     Difficulty pattern prefers a mix of bronze, silver, and gold. */
  function pickSpread(bank, n, rng) {
    var mods = moduleIds(bank);
    if (!mods.length || n <= 0) return [];
    var start = Math.floor(rng() * mods.length);
    var order = mods.slice(start).concat(mods.slice(0, start));
    var buckets = {};
    mods.forEach(function (m) {
      buckets[m] = {
        bronze: shuffle(bank.questions.filter(function (q) { return q.module === m && q.difficulty === "bronze"; }), rng),
        silver: shuffle(bank.questions.filter(function (q) { return q.module === m && q.difficulty === "silver"; }), rng),
        gold: shuffle(bank.questions.filter(function (q) { return q.module === m && q.difficulty === "gold"; }), rng)
      };
    });
    var pattern = [];
    while (pattern.length < n) pattern.push("bronze", "silver", "bronze", "silver", "gold");
    var picked = [];
    var used = {};
    var cursor = 0;
    for (var i = 0; i < n; i++) {
      var placed = false;
      for (var attempt = 0; attempt < mods.length * 3 && !placed; attempt++) {
        var m = order[(cursor + attempt) % mods.length];
        var prefs = [pattern[i], "silver", "bronze", "gold"];
        for (var p = 0; p < prefs.length && !placed; p++) {
          var bucket = buckets[m][prefs[p]];
          for (var b = 0; b < bucket.length; b++) {
            if (!used[bucket[b].id]) {
              used[bucket[b].id] = true;
              picked.push(bucket[b]);
              placed = true;
              cursor = (cursor + attempt + 1) % mods.length;
              break;
            }
          }
        }
      }
    }
    return shuffle(picked, rng);
  }

  function pickExam(bank, rng) {
    return pickSpread(bank, 40, rng || Math.random);
  }

  function dailyQuestions(bank, dateStr) {
    var rng = mulberry32(hashString("jaio-daily-v1:" + dateStr));
    var mods = moduleIds(bank);
    var start = Math.floor(rng() * mods.length);
    var diffs = ["bronze", "silver", "bronze", "silver", "gold"];
    var chosen = [];
    var used = {};
    for (var i = 0; i < 5; i++) {
      var m = mods[(start + i) % mods.length];
      var want = diffs[i];
      var options = bank.questions.filter(function (q) {
        return q.module === m && q.difficulty === want && !used[q.id];
      });
      if (!options.length) {
        options = bank.questions.filter(function (q) { return q.module === m && !used[q.id]; });
      }
      var q = options[Math.floor(rng() * options.length)];
      used[q.id] = true;
      chosen.push(q);
    }
    return chosen;
  }

  function pickPractice(bank, moduleId, difficulty, count, rng) {
    var source = shuffle(pool(bank, moduleId, difficulty), rng || Math.random);
    if (source.length > count) return source.slice(0, count);
    return source;
  }

  var api = {
    mulberry32: mulberry32,
    hashString: hashString,
    shuffle: shuffle,
    pool: pool,
    pickSpread: pickSpread,
    pickExam: pickExam,
    dailyQuestions: dailyQuestions,
    pickPractice: pickPractice
  };

  root.JAIO = root.JAIO || {};
  root.JAIO.select = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
