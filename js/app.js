/* USA-J-AIO Prep Quest. All modes run in the browser. Progress stays in localStorage. */
(function () {
  var BANK = window.JAIO_BANK;
  var scoring = window.JAIO.scoring;
  var select = window.JAIO.select;
  var audio = window.JAIO.audio;
  var storeApi = window.JAIO.store;

  var EMOJIS = ["🧪", "🦊", "🧠", "🤖", "🦉", "🐼", "🦁", "🐯", "🦄", "🐙", "🐸", "🐧", "🐲", "🌟", "🚀", "🎯", "🧩", "📐", "🎲", "👾", "🔮", "⚡", "🏆", "🐻"];
  var TITLES = [
    [0, "Random Initializer"],
    [40, "Token Apprentice"],
    [100, "Feature Scout"],
    [180, "Bias Hunter"],
    [280, "Gradient Cadet"],
    [420, "Vector Pilot"],
    [600, "Margin Ranger"],
    [820, "Split Finder"],
    [1100, "Ensemble Captain"],
    [1450, "Attention Ace"],
    [1850, "Latent Explorer"],
    [2350, "Alignment Sage"],
    [2950, "Olympiad Mind"]
  ];
  var BADGES = [
    { id: "first-answer", name: "First Spark", emoji: "✨", desc: "Answer your first question." },
    { id: "perfect-quiz", name: "Clean Sweep", emoji: "💯", desc: "Finish a set of at least 5 questions with every one correct." },
    { id: "streak-7", name: "Week of Weights", emoji: "🔥", desc: "Finish the daily challenge 7 days in a row." },
    { id: "mock-240", name: "Honor Roll Form", emoji: "🏅", desc: "Score 240 or higher on a full mock exam." },
    { id: "dot-master", name: "Dot-Product Master", emoji: "✳️", desc: "Get 6 dot-product questions right." },
    { id: "tracer", name: "Code Tracer", emoji: "🐍", desc: "Trace 12 coding questions correctly." },
    { id: "ethics-guard", name: "Alignment Guard", emoji: "🛡️", desc: "Get 10 ethics questions right." },
    { id: "gold-five", name: "Gold Standard", emoji: "🥇", desc: "Get 5 gold questions right." },
    { id: "duel-win", name: "Duel Winner", emoji: "⚔️", desc: "Win a head-to-head duel." },
    { id: "century", name: "Century", emoji: "📚", desc: "Answer 100 questions." },
    { id: "strategist", name: "Blank Strategist", emoji: "🎯", desc: "On a mock, leave at least 3 blank and still score 180 or higher." },
    { id: "full-map", name: "Full Heatmap", emoji: "🗺️", desc: "Reach 75% accuracy with at least 8 tries in every module." }
  ];
  var INTERVALS = [1, 2, 4, 8, 16, 32];

  var app = document.getElementById("app");
  var state = storeApi.load();
  var live = null;
  var modal = null;
  var emojiOpen = false;

  function save() { storeApi.save(state); }
  function player() { return storeApi.active(state); }
  function byId(id) {
    for (var i = 0; i < BANK.questions.length; i++) if (BANK.questions[i].id === id) return BANK.questions[i];
    return null;
  }
  function moduleMeta(id) {
    for (var i = 0; i < BANK.modules.length; i++) if (BANK.modules[i].id === id) return BANK.modules[i];
    return { id: id, name: id, short: id };
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function inline(s) {
    return esc(s).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  }
  function paras(list) {
    return (list || []).map(function (p) { return "<p>" + inline(p) + "</p>"; }).join("");
  }
  function fmt(n) {
    var r = scoring.round1(n);
    return Number.isInteger(r) ? String(r) : r.toFixed(1);
  }
  function localDate(d) {
    d = d || new Date();
    var m = d.getMonth() + 1;
    var day = d.getDate();
    return d.getFullYear() + "-" + (m < 10 ? "0" : "") + m + "-" + (day < 10 ? "0" : "") + day;
  }
  function addDays(dateStr, days) {
    var parts = dateStr.split("-").map(Number);
    var dt = new Date(parts[0], parts[1] - 1, parts[2]);
    dt.setDate(dt.getDate() + days);
    return localDate(dt);
  }
  function prevDate(dateStr) { return addDays(dateStr, -1); }

  function levelInfo(xp) {
    var idx = 0;
    for (var i = 0; i < TITLES.length; i++) if (xp >= TITLES[i][0]) idx = i;
    var cur = TITLES[idx];
    var next = TITLES[idx + 1];
    var span = next ? next[0] - cur[0] : 1;
    var into = next ? xp - cur[0] : 1;
    return {
      level: idx + 1,
      title: cur[1],
      nextAt: next ? next[0] : null,
      nextTitle: next ? next[1] : null,
      pct: next ? Math.max(0, Math.min(100, (into / span) * 100)) : 100
    };
  }

  function moduleStat(p, id) {
    return (p.stats.byModule && p.stats.byModule[id]) || { answered: 0, correct: 0 };
  }
  function accuracy(correct, answered) {
    if (!answered) return null;
    return Math.round((100 * correct) / answered);
  }

  function toast(text) {
    var el = document.getElementById("toast");
    el.textContent = text;
    el.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.classList.remove("show"); }, 2200);
  }

  function giveBadge(p, id) {
    if (p.badges.indexOf(id) !== -1) return;
    p.badges.push(id);
    var badge = BADGES.filter(function (b) { return b.id === id; })[0];
    if (badge) {
      toast(badge.emoji + " Badge: " + badge.name);
      audio.play("badge", state.settings.muted);
    }
  }

  function noteAnswer(p, q, status) {
    var correct = status === "correct";
    var wrong = status === "wrong";
    p.seen[q.id] = p.seen[q.id] || { correct: 0, wrong: 0 };
    var firstCorrect = correct && p.seen[q.id].correct === 0;
    if (correct || wrong) {
      p.stats.answered += 1;
      var ms = p.stats.byModule[q.module] || { answered: 0, correct: 0 };
      ms.answered += 1;
      if (correct) {
        p.stats.correct += 1;
        p.seen[q.id].correct += 1;
        ms.correct += 1;
        if (q.difficulty === "gold") p.stats.goldCorrect += 1;
      } else {
        p.seen[q.id].wrong += 1;
      }
      p.stats.byModule[q.module] = ms;
    }
    if (correct) {
      (q.tags || []).forEach(function (tag) {
        var ts = p.stats.byTag[tag] || { correct: 0 };
        ts.correct += 1;
        p.stats.byTag[tag] = ts;
      });
    }

    var today = localDate();
    var card = p.mistakes[q.id];
    if (correct) {
      if (card) {
        card.box = Math.min(INTERVALS.length, (card.box || 0) + 1);
        card.due = addDays(today, INTERVALS[card.box - 1]);
      }
    } else if (wrong) {
      p.mistakes[q.id] = { box: 0, due: today, lapses: (card ? card.lapses : 0) + 1 };
    }

    var xp = 0;
    if (correct) {
      var base = q.difficulty === "gold" ? 18 : q.difficulty === "silver" ? 12 : 8;
      xp = firstCorrect ? base : Math.ceil(base / 4);
      p.xp += xp;
    }

    if (p.stats.answered >= 1) giveBadge(p, "first-answer");
    if (p.stats.answered >= 100) giveBadge(p, "century");
    if (p.stats.goldCorrect >= 5) giveBadge(p, "gold-five");
    if ((p.stats.byTag["dot-product"] || {}).correct >= 6) giveBadge(p, "dot-master");
    if (moduleStat(p, "coding").correct >= 12) giveBadge(p, "tracer");
    if (moduleStat(p, "ethics").correct >= 10) giveBadge(p, "ethics-guard");
    var full = BANK.modules.every(function (m) {
      var s = moduleStat(p, m.id);
      return s.answered >= 8 && s.correct / s.answered >= 0.75;
    });
    if (full) giveBadge(p, "full-map");
    save();
    return xp;
  }

  function dueMistakes(p) {
    var today = localDate();
    return Object.keys(p.mistakes).filter(function (id) {
      return p.mistakes[id].due <= today && byId(id);
    }).map(byId);
  }

  function header(opts) {
    opts = opts || {};
    return (
      '<header class="topbar wrap">' +
        '<button class="brand" data-action="home" aria-label="Home">' +
          '<span class="mark">J</span>' +
          '<span><div class="brand-name">Prep Quest</div><div class="brand-sub">USA Junior AI Olympiad</div></span>' +
        "</button>" +
        '<div class="spacer"></div>' +
        (opts.quit ? '<button class="ghost" data-action="home">' + (opts.quitLabel || "Save & exit") + "</button>" : "") +
        '<button class="icon-btn" data-action="theme" aria-label="Toggle color theme">' + (state.settings.theme === "dark" ? "☀" : "☾") + "</button>" +
        '<button class="icon-btn" data-action="mute" aria-label="Toggle sound" aria-pressed="' + (state.settings.muted ? "true" : "false") + '">' + (state.settings.muted ? "🔇" : "🔊") + "</button>" +
        '<button class="icon-btn" data-action="help" aria-label="Keyboard help">?</button>' +
      "</header>"
    );
  }

  function render() {
    document.documentElement.dataset.theme = state.settings.theme;
    if (!BANK || !BANK.questions) {
      app.innerHTML = header() + '<main class="wrap"><p>Question bank failed to load.</p></main>';
      return;
    }
    var name = (live && live.screen) || "home";
    if (name === "home") renderHome();
    else if (name === "learn") renderLearn();
    else if (name === "play") renderPlay();
    else if (name === "lesson") renderLearn();
    else if (name === "practice") renderPractice();
    else if (name === "quiz") renderQuiz();
    else if (name === "results") renderResults();
    else if (name === "duel") renderDuelSetup();
    else if (name === "handoff") renderHandoff();
    else if (name === "daily") renderDaily();
    else if (name === "mistakes") renderMistakes();
    else if (name === "duel-results") renderDuelResults();
  }

  function go(screen, extra) {
    if (live && live.timer) clearInterval(live.timer);
    var keep = extra || {};
    live = { screen: screen };
    Object.keys(keep).forEach(function (k) { live[k] = keep[k]; });
    render();
    window.scrollTo(0, 0);
  }

  function renderHome() {
    var p = player();
    var lv = levelInfo(p.xp);
    var mock = state.mocks[p.id];
    var today = localDate();
    var dailyDone = p.daily && p.daily[today];
    var due = dueMistakes(p).length;
    app.innerHTML =
      header() +
      '<main class="wrap">' +
        '<section class="hero rise">' +
          "<h1>Train for the 60-minute paper.</h1>" +
          '<p class="lede">Forty multiple-choice questions, 300 points, no code writing. Read the idea, trace the program, and learn when a blank is worth more than a guess.</p>' +
          '<div class="score-row">' +
            '<span class="pill ok"><b>7.5</b> correct</span>' +
            '<span class="pill bad"><b>0</b> incorrect</span>' +
            '<span class="pill mid"><b>1.5</b> blank</span>' +
            '<span class="pill"><b>300</b> max</span>' +
          "</div>" +
        "</section>" +
        '<div class="layout">' +
          '<div class="stack">' +
            playerCard(p, lv) +
            (mock ? '<div class="banner"><div><strong>Mock in progress.</strong><div class="tiny">The clock is still running from when you started.</div></div><button class="primary" data-action="resume-mock">Resume</button></div>' : "") +
            (state.duel ? '<div class="banner"><div><strong>Duel in progress.</strong><div class="tiny">Same 10 questions, both players.</div></div><button class="primary" data-action="resume-duel">Resume duel</button></div>' : "") +
            '<section class="card"><h2>Modes</h2><div class="modes">' +
              modeBtn("learn", "Quest", "Teach Rook one idea at a time") +
              modeBtn("practice", "Practice", "By module and difficulty, with explanations") +
              modeBtn("mock-intro", "Mock exam", "40 questions, 60:00, scored out of 300") +
              modeBtn("duel", "Head-to-head", "Same 10 questions, one laptop, race clock") +
              modeBtn("daily", "Daily challenge", dailyDone ? "Done today · streak " + p.streak.count : "5 seeded questions · build a streak") +
              modeBtn("mistakes", "Mistake review", due ? due + " due for spaced review" : "Missed questions come back on a schedule") +
            "</div></section>" +
            strategyCard() +
          "</div>" +
          '<div class="stack">' +
            leaderboard() +
            heatmap(p) +
            badgeCase(p) +
            backupCard() +
          "</div>" +
        "</div>" +
      "</main>";
  }

  function modeBtn(action, title, text) {
    return '<button class="mode" data-action="' + action + '"><div class="kicker">Mode</div><strong>' + title + "</strong><span>" + esc(text) + "</span></button>";
  }

  function playerCard(p, lv) {
    var chips = state.players.map(function (pl) {
      return '<button class="player-chip' + (pl.id === p.id ? " active" : "") + '" data-action="switch" data-id="' + pl.id + '"><span class="avatar">' + esc(pl.emoji) + "</span>" + esc(pl.name) + "</button>";
    }).join("");
    var add = state.players.length < 8 ? '<button class="player-chip" data-action="add-player">+ Add</button>' : "";
    var emojis = EMOJIS.map(function (e) {
      return '<button type="button" data-action="emoji" data-emoji="' + e + '" class="' + (e === p.emoji ? "on" : "") + '" aria-label="Choose ' + e + '">' + e + "</button>";
    }).join("");
    return (
      '<section class="card">' +
        '<div class="players">' + chips + add + "</div>" +
        '<div class="who"><span class="avatar lg">' + esc(p.emoji) + "</span><div><h2>" + esc(p.name) + "</h2>" +
          '<div class="level">Level ' + lv.level + " · " + esc(lv.title) + "</div></div></div>" +
        '<div class="xp-track" aria-hidden="true"><div class="xp-bar" style="width:' + lv.pct + '%"></div></div>' +
        '<div class="tiny">' + p.xp + " XP" + (lv.nextAt ? " · " + (lv.nextAt - p.xp) + " to " + esc(lv.nextTitle) : " · max title") +
          " · streak " + (p.streak.count || 0) + " · best mock " + (p.bestMock == null ? "—" : fmt(p.bestMock)) + "</div>" +
        '<div class="name-row"><input id="rename" maxlength="18" value="' + esc(p.name) + '" aria-label="Player name"><button class="ghost" data-action="rename">Rename</button>' +
          (state.players.length > 1 ? '<button class="ghost danger-text" data-action="delete-player">Remove</button>' : "") +
        "</div>" +
        '<div class="name-row"><button class="ghost" data-action="toggle-emoji">' + (emojiOpen ? "Close avatars" : "Change avatar") + "</button></div>" +
        (emojiOpen ? '<div class="emoji-grid" aria-label="Avatar">' + emojis + "</div>" : "") +
      "</section>"
    );
  }

  function strategyCard() {
    var s = BANK.strategy;
    return (
      '<section class="card strategy"><h2>' + esc(s.title) + "</h2>" + paras(s.paragraphs) +
      "<ul>" + s.bullets.map(function (b) { return "<li>" + inline(b) + "</li>"; }).join("") + "</ul></section>"
    );
  }

  function leaderboard() {
    var rows = state.players.slice().sort(function (a, b) { return b.xp - a.xp; });
    var body = rows.map(function (pl, i) {
      var acc = accuracy(pl.stats.correct, pl.stats.answered);
      var lv = levelInfo(pl.xp);
      return "<tr class=\"" + (pl.id === player().id ? "active" : "") + "\"><td>" + (i + 1) + "</td><td>" + esc(pl.emoji) + " " + esc(pl.name) +
        '<div class="tiny">' + esc(lv.title) + "</div></td><td class=\"num\">" + pl.xp + "</td><td class=\"num\">" +
        (pl.bestMock == null ? "—" : fmt(pl.bestMock)) + "</td><td class=\"num\">" + (acc == null ? "—" : acc + "%") + "</td></tr>";
    }).join("");
    return '<section class="card"><h2>Sibling board</h2><table class="board"><thead><tr><th>#</th><th>Player</th><th class="num">XP</th><th class="num">Best mock</th><th class="num">Accuracy</th></tr></thead><tbody>' +
      body + "</tbody></table></section>";
  }

  function heatmap(p) {
    var cells = BANK.modules.map(function (m) {
      var s = moduleStat(p, m.id);
      var acc = accuracy(s.correct, s.answered);
      var tone = "cold";
      if (acc == null) tone = "cold";
      else if (acc >= 85) tone = "gold";
      else if (acc >= 75) tone = "hot";
      else if (acc >= 50) tone = "warm";
      var width = acc == null ? 0 : acc;
      return '<button data-action="open-module" data-id="' + m.id + '"><div class="tiny">' + esc(m.short) + "</div><strong>" +
        (acc == null ? "—" : acc + "%") + "</strong><div class=\"tiny\">" + s.correct + "/" + s.answered + " correct</div>" +
        '<div class="bar ' + tone + '"><i style="width:' + width + '%"></i></div></button>';
    }).join("");
    return '<section class="card"><h2>Mastery</h2><p class="quiet">Accuracy by module. Open one to study it.</p><div class="heat">' + cells + "</div></section>";
  }

  function badgeCase(p) {
    var html = BADGES.map(function (b) {
      var owned = p.badges.indexOf(b.id) !== -1;
      return '<span class="badge' + (owned ? "" : " locked") + '" title="' + esc(b.desc) + '">' + b.emoji + " " + esc(b.name) + "</span>";
    }).join("");
    return '<section class="card"><h2>Badges</h2><div class="badges">' + html + "</div></section>";
  }

  function backupCard() {
    return '<section class="card"><h3>Backup</h3><p class="quiet">Progress stays in this browser only. Export a JSON file before you clear site data, and import it on another Mac.</p>' +
      '<div class="name-row"><button class="ghost" data-action="export">Export JSON</button>' +
      '<button class="ghost" data-action="import">Import JSON</button></div>' +
      '<input id="import-file" type="file" accept="application/json,.json" hidden>' +
      '<p class="tiny">Keys in a quiz: 1–4 answer, S skip, F flag, arrows move.</p></section>';
  }

  function questCtx() {
    return {
      player: player(),
      players: state.players,
      bank: BANK,
      save: save,
      toast: toast,
      ping: function (kind) { audio.unlock(); audio.play(kind, state.settings.muted); },
      addXP: function (n) { player().xp += n; },
      enterPlay: function () { go("play"); },
      enterMap: function () { go("learn"); }
    };
  }

  function renderLearn() {
    app.innerHTML = header() + '<main class="wrap" id="quest-root"></main>';
    window.JAIO.quest.mountMap(document.getElementById("quest-root"), questCtx(), live && live.focus);
  }

  function renderPlay() {
    app.innerHTML = header({ quit: true, quitLabel: "Map" }) + '<main class="wrap" id="quest-root"></main>';
    window.JAIO.quest.mountPlay(document.getElementById("quest-root"), questCtx());
  }

  function renderLesson() {
    var m = moduleMeta(live.moduleId);
    var lesson = m.lesson;
    var sections = (lesson.sections || []).map(function (sec) {
      var ex = "";
      if (sec.example) {
        ex = '<div class="example"><h4>' + esc(sec.example.title) + "</h4>" + paras(sec.example.paragraphs || []) +
          (sec.example.steps ? "<ol>" + sec.example.steps.map(function (st) { return "<li>" + inline(st) + "</li>"; }).join("") + "</ol>" : "") +
          (sec.example.takeaway ? '<p class="take">' + inline(sec.example.takeaway) + "</p>" : "") + "</div>";
      }
      return '<section class="card section"><h3>' + esc(sec.heading) + "</h3>" + paras(sec.paragraphs) + ex + "</section>";
    }).join("");
    app.innerHTML = header() + '<main class="wrap lesson"><p class="tiny">' + esc(m.name) + "</p><h1>" + esc(lesson.title || m.name) + "</h1>" +
      '<p class="lede">' + esc(lesson.summary || "") + "</p>" + sections +
      '<div class="banner"><div><strong>5-question check</strong><div class="tiny">Instant explanations. A perfect set earns the Clean Sweep badge.</div></div>' +
      '<button class="primary" data-action="start-check" data-id="' + m.id + '">Start check</button></div></main>';
  }

  function renderPractice() {
    var mods = '<button class="chip' + (live.filterModule === "all" ? " on" : "") + '" data-action="set-mod" data-id="all">All</button>' +
      BANK.modules.map(function (m) {
        return '<button class="chip' + (live.filterModule === m.id ? " on" : "") + '" data-action="set-mod" data-id="' + m.id + '">' + esc(m.short) + "</button>";
      }).join("");
    var diffs = ["mixed", "bronze", "silver", "gold"].map(function (d) {
      return '<button class="chip' + (live.filterDiff === d ? " on" : "") + '" data-action="set-diff" data-id="' + d + '">' + d + "</button>";
    }).join("");
    var counts = [5, 10, 20].map(function (n) {
      return '<button class="chip' + (live.filterCount === n ? " on" : "") + '" data-action="set-count" data-count="' + n + '">' + n + "</button>";
    }).join("");
    var available = select.pool(BANK, live.filterModule, live.filterDiff).length;
    app.innerHTML = header() + '<main class="wrap lesson"><div class="hero"><h1>Practice</h1><p class="lede">Pick a module and a difficulty. You get the explanation as soon as you answer. Scoring uses the real weights, even on a short set.</p></div>' +
      '<section class="card"><h3>Module</h3><div class="chips">' + mods + "</div>" +
      "<h3>Difficulty</h3><div class=\"chips\">" + diffs + "</div>" +
      "<h3>Length</h3><div class=\"chips\">" + counts + "</div>" +
      '<p class="quiet">' + available + " questions in this pool. This round will use " + Math.min(live.filterCount, available) + ".</p>" +
      '<button class="primary" data-action="start-practice"' + (available ? "" : " disabled") + ">Start practice</button></section></main>";
  }

  function renderDaily() {
    var p = player();
    var today = localDate();
    var done = p.daily && p.daily[today];
    var qs = select.dailyQuestions(BANK, today);
    app.innerHTML = header() + '<main class="wrap lesson"><div class="hero"><h1>Daily challenge</h1><p class="lede">Five questions, the same set for every player on this laptop today. Finish them to keep a streak. Tomorrow\'s set is different.</p></div>' +
      '<section class="card"><p>Today is <strong>' + today + "</strong>. Streak: <strong>" + (p.streak.count || 0) + "</strong> day" + (p.streak.count === 1 ? "" : "s") + ".</p>" +
      "<ol>" + qs.map(function (q) { return "<li>" + esc(moduleMeta(q.module).short) + " · " + q.difficulty + "</li>"; }).join("") + "</ol>" +
      (done ? '<p class="quiet">You already finished today: ' + fmt(done.score) + " / " + fmt(done.max) + ". You can practice the set again, without extra streak credit.</p>" : "") +
      '<button class="primary" data-action="start-daily">' + (done ? "Practice again" : "Start today") + "</button></section></main>";
  }

  function renderMistakes() {
    var p = player();
    var due = dueMistakes(p);
    var upcoming = Object.keys(p.mistakes).filter(function (id) { return byId(id) && p.mistakes[id].due > localDate(); })
      .sort(function (a, b) { return p.mistakes[a].due < p.mistakes[b].due ? -1 : 1; }).slice(0, 6);
    var list = upcoming.map(function (id) {
      var q = byId(id);
      return "<li>" + esc(moduleMeta(q.module).short) + " · back on " + p.mistakes[id].due + "</li>";
    }).join("");
    app.innerHTML = header() + '<main class="wrap lesson"><div class="hero"><h1>Mistake review</h1><p class="lede">A miss enters the queue today. Each time you get it right, it waits longer: 1 day, then 2, 4, 8, 16, and 32. A miss resets the wait.</p></div>' +
      '<section class="card"><h3>' + due.length + " due now</h3>" +
      (due.length ? '<button class="primary" data-action="start-review">Review ' + Math.min(10, due.length) + "</button>" : '<p class="quiet">Nothing is due. Go make a brave attempt in Practice, or wait for the next review date.</p>') +
      (list ? "<h3>Coming up</h3><ul>" + list + "</ul>" : "") +
      "</section></main>";
  }

  function renderDuelSetup() {
    var opts = state.players.map(function (pl) {
      return '<option value="' + pl.id + '">' + esc(pl.emoji + " " + pl.name) + "</option>";
    }).join("");
    var p1 = live.p1 || state.players[0].id;
    var p2 = live.p2 || (state.players[1] ? state.players[1].id : state.players[0].id);
    app.innerHTML = header() + '<main class="wrap lesson"><div class="hero"><h1>Head-to-head duel</h1><p class="lede">Both of you answer the same 10 questions on this laptop. No one sees whether an answer was right until the end. Higher score wins. The faster total time breaks a tie.</p></div>' +
      '<section class="card"><div class="duel-grid"><label>First player<select id="duel-p1">' + opts + "</select></label>" +
      '<label>Second player<select id="duel-p2">' + opts + "</select></label></div>" +
      '<div class="chips" style="margin-top:12px">' +
        '<button class="chip' + (live.duelStyle !== "pass" ? " on" : "") + '" data-action="duel-style" data-id="alternate">Alternating turns</button>' +
        '<button class="chip' + (live.duelStyle === "pass" ? " on" : "") + '" data-action="duel-style" data-id="pass">Pass the laptop</button>' +
      "</div>" +
      '<p class="quiet">Alternating: you trade after every question. Pass the laptop: the first player finishes all 10, then the second player does the same set.</p>' +
      '<button class="primary" data-action="start-duel">Start duel</button></section></main>';
    var s1 = document.getElementById("duel-p1");
    var s2 = document.getElementById("duel-p2");
    if (s1) s1.value = p1;
    if (s2) s2.value = p2;
  }

  function showMockIntro() {
    openModal(
      "<h2>Mock exam</h2>" +
      "<p>40 questions, 60 minutes, maximum 300. Correct is 7.5, wrong is 0, blank is 1.5. The mix is spread across every module.</p>" +
      "<ul><li>Guess when your chance of being right is <strong>above 20%</strong>.</li>" +
      "<li>Four choices and no clue: a blind guess is 25%, expected <strong>1.875</strong> versus <strong>1.5</strong> for a blank. That edge is real and thin.</li>" +
      "<li>Eliminate one wrong choice and the chance is about 33%, expected <strong>2.5</strong>. That is when guessing clearly pays.</li>" +
      "<li>Keys: <kbd>1</kbd>–<kbd>4</kbd> choose, <kbd>S</kbd> blank, <kbd>F</kbd> flag, arrows move. You can change an answer until time runs out.</li></ul>" +
      '<div class="name-row"><button class="primary" data-action="start-mock">Start the clock</button><button class="ghost" data-action="close-modal">Not yet</button></div>'
    );
  }

  function openModal(html) {
    modal = html;
    paintModal();
  }
  function closeModal() {
    modal = null;
    paintModal();
  }
  function paintModal() {
    var host = document.getElementById("modal");
    if (!modal) { host.hidden = true; host.innerHTML = ""; return; }
    host.hidden = false;
    host.innerHTML = '<div class="modal-back" data-action="close-modal"><div class="modal" role="dialog">' + modal + "</div></div>";
  }

  function findPlayer(id) {
    for (var i = 0; i < state.players.length; i++) if (state.players[i].id === id) return state.players[i];
    return null;
  }

  function startQuiz(opts) {
    if (live && live.timer) clearInterval(live.timer);
    live = {
      screen: "quiz",
      mode: opts.mode,
      questions: opts.questions,
      feedback: opts.feedback,
      answers: opts.questions.map(function () { return { choice: null, blank: false, flagged: false, locked: false }; }),
      index: opts.index || 0,
      deadline: opts.deadline || null,
      startedAt: opts.startedAt || Date.now(),
      playerId: opts.playerId || player().id,
      awarded: {},
      reviewOnly: !!opts.reviewOnly,
      duel: opts.duel || null
    };
    render();
  }

  function renderQuiz() {
    var q = live.questions[live.index];
    var ans = live.answers[live.index];
    var meta = moduleMeta(q.module);
    var who = "";
    if (live.duel) {
      var dp = findPlayer(live.duel.who);
      who = '<div class="pill">' + esc(dp.emoji) + " " + esc(dp.name) + " · your turn</div>";
    }
    var code = q.code ? '<pre class="code">' + esc(q.code) + "</pre>" : "";
    var label = q.code ? '<div class="tiny">' + esc(q.codeLabel || "Python") + "</div>" : "";
    var choices = q.choices.map(function (c, i) {
      var cls = "choice";
      if (ans.locked) {
        if (i === q.answer) cls += " good";
        else if (ans.choice === i) cls += " bad";
      } else if (ans.choice === i && !ans.blank) cls += " selected";
      return '<button class="' + cls + '" data-action="choose" data-index="' + i + '"' + (ans.locked ? " disabled" : "") + '><span class="key">' + (i + 1) + "</span><span>" + inline(c) + "</span></button>";
    }).join("");
    var explain = "";
    if (ans.locked && live.feedback === "instant") {
      var head = ans.blank ? "Left blank." : (ans.choice === q.answer ? "Correct." : "Not this one.");
      explain = '<div class="explain"><strong>' + head + "</strong>" + q.explanations.map(function (ex, i) {
        var cls = i === q.answer ? "hit" : (ans.choice === i ? "miss" : "");
        return '<div class="' + cls + '"><b>' + (i + 1) + ".</b> " + inline(ex) + "</div>";
      }).join("") + '<button class="primary" data-action="next-q">' + (live.index + 1 === live.questions.length ? "See results" : "Next") + "</button></div>";
    }
    var side = quizSide();
    app.innerHTML = header({ quit: true }) +
      '<main class="wrap exam-layout"><section class="card"><div class="score-row">' + who +
        '<span class="pill">Question ' + (live.index + 1) + " of " + live.questions.length + "</span>" +
        '<span class="pill">' + esc(meta.short) + "</span>" +
        '<span class="pill diff-' + q.difficulty + '">' + q.difficulty + "</span>" +
        (ans.flagged ? '<span class="pill mid">flagged</span>' : "") +
        (ans.blank && !ans.locked ? '<span class="pill mid">blank</span>' : "") +
      "</div><div class=\"stem\">" + inline(q.stem) + "</div>" + label + code +
      '<div class="choices">' + choices + "</div>" + explain +
      '<div class="keys"><span class="tiny">Keys</span> <kbd>1</kbd><kbd>2</kbd><kbd>3</kbd><kbd>4</kbd> <span class="tiny">answer</span> <kbd>S</kbd> <span class="tiny">skip</span>' +
        (live.duel ? ' <kbd>Enter</kbd> <span class="tiny">hand off</span>' : live.feedback === "end" ? ' <kbd>F</kbd> <span class="tiny">flag</span> <kbd>←</kbd><kbd>→</kbd>' : ' <kbd>Enter</kbd> <span class="tiny">next</span>') +
      "</div></section>" + side + "</main>";
    armTimer();
  }

  function quizSide() {
    if (live.feedback === "instant" && !live.duel) {
      var done = live.answers.filter(function (a) { return a.locked; }).length;
      return '<aside class="card side-card"><h3>This set</h3><p class="timer">' + done + "/" + live.questions.length + '</p><p class="quiet">Answer with the number keys. A blank is allowed, and you will still see the explanation.</p></aside>';
    }
    if (live.duel) {
      var d = live.duel;
      var me = findPlayer(d.who);
      var ms = d.times[d.who] || 0;
      return '<aside class="card side-card"><h3>Race clock</h3><p class="timer" id="timer">0:00</p><p class="quiet">' + esc(me.name) + " total " + formatMs(ms) + "</p>" +
        '<p class="tiny">Time on this question starts when you press Ready. It stops when you answer or skip.</p></aside>';
    }
    var dots = live.questions.map(function (q, i) {
      var a = live.answers[i];
      var cls = "nav-dot";
      if (i === live.index) cls += " current";
      if (a.blank) cls += " blanked";
      else if (a.choice !== null) cls += " answered";
      if (a.flagged) cls += " flagged";
      return '<button class="' + cls + '" data-action="jump" data-index="' + i + '">' + (i + 1) + "</button>";
    }).join("");
    var answered = live.answers.filter(function (a) { return a.choice !== null && !a.blank; }).length;
    var blanks = live.answers.filter(function (a) { return a.blank; }).length;
    var flags = live.answers.filter(function (a) { return a.flagged; }).length;
    return '<aside class="card side-card"><p class="tiny">Time left</p><p class="timer" id="timer">60:00</p>' +
      '<p class="quiet">' + answered + " answered · " + blanks + " blank · " + flags + " flagged</p>" +
      '<div class="palette">' + dots + "</div>" +
      '<div class="name-row"><button class="ghost" data-action="submit-mock">Submit exam</button></div></aside>';
  }

  function formatMs(ms) {
    var s = Math.floor(ms / 1000);
    var m = Math.floor(s / 60);
    var r = s % 60;
    return m + ":" + (r < 10 ? "0" : "") + r;
  }

  function armTimer() {
    if (live.timer) clearInterval(live.timer);
    if (live.duel) {
      live.turnStarted = Date.now();
      live.timer = setInterval(paintRace, 200);
      paintRace();
      return;
    }
    if (!live.deadline) return;
    live.timer = setInterval(function () {
      var left = live.deadline - Date.now();
      if (left <= 0) {
        clearInterval(live.timer);
        finishQuiz(true);
        return;
      }
      paintClock(left);
    }, 200);
    paintClock(live.deadline - Date.now());
  }

  function paintClock(left) {
    var el = document.getElementById("timer");
    if (!el) return;
    var s = Math.ceil(left / 1000);
    var m = Math.floor(s / 60);
    var r = s % 60;
    el.textContent = m + ":" + (r < 10 ? "0" : "") + r;
    el.classList.toggle("warn", s <= 300);
    el.classList.toggle("danger", s <= 60);
  }

  function paintRace() {
    var el = document.getElementById("timer");
    if (!el || !live.duel || !live.turnStarted) return;
    el.textContent = formatMs(Date.now() - live.turnStarted);
  }

  function choose(index) {
    if (!live || live.screen !== "quiz") return;
    var ans = live.answers[live.index];
    if (ans.locked) return;
    ans.choice = index;
    ans.blank = false;
    if (live.feedback === "instant") lockCurrent();
    else {
      persistExam();
      renderQuiz();
    }
  }

  function skip() {
    if (!live || live.screen !== "quiz") return;
    var ans = live.answers[live.index];
    if (ans.locked) return;
    ans.choice = null;
    ans.blank = true;
    if (live.feedback === "instant") lockCurrent();
    else {
      persistExam();
      if (live.duel) advanceDuel();
      else renderQuiz();
    }
    audio.play("skip", state.settings.muted);
  }

  function lockCurrent() {
    var q = live.questions[live.index];
    var ans = live.answers[live.index];
    ans.locked = true;
    var status = ans.blank ? "blank" : (ans.choice === q.answer ? "correct" : "wrong");
    var p = findPlayer(live.playerId);
    var xp = 0;
    if (!live.reviewOnly && !live.awarded[live.index]) {
      xp = noteAnswer(p, q, status);
      live.awarded[live.index] = true;
    }
    audio.play(ans.blank ? "skip" : status === "correct" ? "correct" : "wrong", state.settings.muted);
    renderQuiz();
    var card = document.querySelector(".card");
    if (card && status === "wrong") card.classList.add("shake");
    if (xp > 1) toast("+" + xp + " XP");
  }

  function flag() {
    if (!live || live.feedback !== "end" || live.duel) return;
    live.answers[live.index].flagged = !live.answers[live.index].flagged;
    persistExam();
    renderQuiz();
  }

  function jump(index) {
    if (!live || live.feedback !== "end" || live.duel) return;
    if (index < 0 || index >= live.questions.length) return;
    live.index = index;
    persistExam();
    renderQuiz();
  }

  function nextQuestion() {
    if (!live) return;
    if (live.feedback === "instant") {
      var ans = live.answers[live.index];
      if (!ans.locked) return;
      if (live.index + 1 >= live.questions.length) finishQuiz(false);
      else { live.index += 1; renderQuiz(); }
      return;
    }
    jump(Math.min(live.questions.length - 1, live.index + 1));
  }

  function persistExam() {
    if (live.mode === "mock") {
      state.mocks[live.playerId] = {
        questionIds: live.questions.map(function (q) { return q.id; }),
        answers: live.answers,
        index: live.index,
        deadline: live.deadline,
        startedAt: live.startedAt
      };
      save();
    }
    if (live.mode === "duel" && live.duel) {
      state.duel = {
        questionIds: live.questions.map(function (q) { return q.id; }),
        p1: live.duel.p1,
        p2: live.duel.p2,
        style: live.duel.style,
        turns: live.duel.turns,
        turnIndex: live.duel.turnIndex,
        responses: live.duel.responses,
        times: live.duel.times,
        startedAt: live.duel.startedAt
      };
      save();
    }
  }

  function finishQuiz(fromTimer) {
    if (live.timer) clearInterval(live.timer);
    var p = findPlayer(live.playerId);
    var items = live.questions.map(function (q, i) {
      var a = live.answers[i];
      var status = scoring.statusOf(a && a.blank ? null : a && a.choice, a ? a.blank : true, q.answer);
      if (live.feedback === "end" && !live.duel) noteAnswer(p, q, status);
      return { status: status, module: q.module, id: q.id };
    });
    var result = scoring.tally(items);
    result.elapsed = Date.now() - live.startedAt;
    result.mode = live.mode;
    result.fromTimer = !!fromTimer;
    result.questionIds = live.questions.map(function (q) { return q.id; });
    result.details = live.questions.map(function (q, i) {
      var a = live.answers[i] || { choice: null, blank: true };
      return { id: q.id, choice: a.blank ? null : a.choice, blank: !!a.blank || a.choice === null };
    });

    if (live.mode === "mock") {
      delete state.mocks[p.id];
      if (p.bestMock == null || result.score > p.bestMock) p.bestMock = result.score;
      p.mockHistory.unshift({ date: localDate(), score: result.score, max: result.max, correct: result.correct, blank: result.blank, wrong: result.wrong });
      p.mockHistory = p.mockHistory.slice(0, 12);
      p.xp += Math.round(result.score / 15);
      if (result.score >= 240) giveBadge(p, "mock-240");
      if (result.blank >= 3 && result.score >= 180) giveBadge(p, "strategist");
      audio.play(result.score >= 240 ? "win" : "correct", state.settings.muted);
    }
    if (live.mode === "daily") {
      var today = localDate();
      var already = p.daily && p.daily[today];
      if (!already) {
        if (p.streak.lastDay === prevDate(today)) p.streak.count += 1;
        else if (p.streak.lastDay === today) p.streak.count = p.streak.count || 1;
        else p.streak.count = 1;
        p.streak.lastDay = today;
        var bonus = Math.min(40, 20 + 5 * (p.streak.count || 1));
        p.xp += bonus;
        p.daily = p.daily || {};
        p.daily[today] = { score: result.score, max: result.max, correct: result.correct, blank: result.blank, wrong: result.wrong };
        if (p.streak.count >= 7) giveBadge(p, "streak-7");
      }
    }
    if ((live.mode === "check" || live.mode === "practice" || live.mode === "daily" || live.mode === "review") &&
        result.correct === live.questions.length && live.questions.length >= 5) {
      giveBadge(p, "perfect-quiz");
    }
    save();
    live = { screen: "results", result: result, playerId: p.id };
    render();
    if (result.mode === "mock" && result.score >= 240) burst();
  }

  function burst() {
    var host = document.createElement("div");
    host.className = "burst";
    for (var i = 0; i < 14; i++) {
      var bit = document.createElement("i");
      bit.style.setProperty("--x", (Math.cos(i) * (40 + i * 6)) + "px");
      bit.style.setProperty("--y", (Math.sin(i) * -50 - 10) + "px");
      bit.style.background = i % 2 ? "var(--accent)" : "var(--copper)";
      host.appendChild(bit);
    }
    var hero = document.querySelector(".score-hero");
    if (hero) hero.appendChild(host);
  }

  function renderResults() {
    var result = live.result;
    var p = findPlayer(live.playerId) || player();
    var mods = Object.keys(result.byModule).map(function (id) {
      var b = result.byModule[id];
      var pct = b.possible ? Math.round((100 * b.points) / b.possible) : 0;
      return '<div class="mod-row"><span>' + esc(moduleMeta(id).short) + "</span><div class=\"mod-track\"><i style=\"width:" + pct + '%\"></i></div><span class="num">' +
        fmt(b.points) + " / " + fmt(b.possible) + "</span></div>";
    }).join("");
    var title = { mock: "Mock results", practice: "Practice results", check: "Check results", daily: "Daily results", review: "Review results" }[result.mode] || "Results";
    var blankValue = scoring.round1(result.blank * scoring.BLANK);
    app.innerHTML = header() + '<main class="wrap lesson"><section class="card"><p class="tiny">' + esc(p.emoji) + " " + esc(p.name) + "</p><h2>" + title + "</h2>" +
      '<div class="score-hero">' + fmt(result.score) + "<span> / " + fmt(result.max) + "</span></div>" +
      '<div class="score-row"><span class="pill ok">' + result.correct + " correct · " + fmt(result.correct * scoring.CORRECT) + '</span>' +
      '<span class="pill bad">' + result.wrong + " wrong · 0</span>" +
      '<span class="pill mid">' + result.blank + " blank · " + fmt(blankValue) + "</span></div>" +
      (result.fromTimer ? '<p class="quiet">Time ran out. Unanswered questions were scored as blanks, which is worth 1.5 each.</p>' : "") +
      '<p class="quiet">Each wrong answer scored 0. Leaving it blank would have kept 1.5. Blanks on this set are worth <strong>' + fmt(blankValue) + "</strong> points altogether.</p>" +
      "<h3>By module</h3><div class=\"bars\">" + mods + "</div>" +
      '<div class="name-row"><button class="primary" data-action="home">Home</button>' +
      '<button class="ghost" data-action="review-sheet">Review answers</button></div></section>' +
      reviewSheet(result) + "</main>";
  }

  function reviewSheet(result) {
    if (!live.showSheet) return "";
    var rows = result.details.map(function (d, i) {
      var q = byId(d.id);
      var status = scoring.statusOf(d.choice, d.blank, q.answer);
      var yours = d.blank || d.choice === null ? "blank" : q.choices[d.choice];
      return '<section class="card"><div class="tiny">Q' + (i + 1) + " · " + esc(moduleMeta(q.module).short) + " · " + status + "</div>" +
        "<p>" + inline(q.stem) + "</p>" + (q.code ? '<pre class="code">' + esc(q.code) + "</pre>" : "") +
        "<p>Your answer: " + inline(yours) + "</p><p>Correct: " + inline(q.choices[q.answer]) + "</p>" +
        '<div class="explain">' + q.explanations.map(function (ex, k) {
          return '<div class="' + (k === q.answer ? "hit" : "") + '">' + inline(ex) + "</div>";
        }).join("") + "</div></section>";
    }).join("");
    return rows;
  }

  function duelTurns(style, n, p1, p2) {
    var turns = [];
    if (style === "pass") {
      for (var i = 0; i < n; i++) turns.push({ qi: i, who: p1 });
      for (var j = 0; j < n; j++) turns.push({ qi: j, who: p2 });
    } else {
      for (var k = 0; k < n; k++) {
        turns.push({ qi: k, who: p1 });
        turns.push({ qi: k, who: p2 });
      }
    }
    return turns;
  }

  function emptyResponses(ids, n) {
    var responses = {};
    ids.forEach(function (id) {
      responses[id] = [];
      for (var i = 0; i < n; i++) responses[id].push({ choice: null, blank: false });
    });
    return responses;
  }

  function beginDuel(p1, p2, style) {
    var rng = select.mulberry32(select.hashString("duel-" + Date.now()));
    var questions = select.pickSpread(BANK, 10, rng);
    var duel = {
      p1: p1, p2: p2, style: style, who: p1,
      questions: questions,
      turns: duelTurns(style, questions.length, p1, p2),
      turnIndex: 0,
      responses: emptyResponses([p1, p2], questions.length),
      times: {},
      startedAt: Date.now()
    };
    duel.times[p1] = 0;
    duel.times[p2] = 0;
    state.duel = {
      questionIds: questions.map(function (q) { return q.id; }),
      p1: p1, p2: p2, style: style,
      turns: duel.turns, turnIndex: 0,
      responses: duel.responses, times: duel.times, startedAt: duel.startedAt
    };
    save();
    live = { screen: "handoff", duel: duel };
    render();
  }

  function resumeDuel() {
    var saved = state.duel;
    if (!saved) return go("home");
    var questions = saved.questionIds.map(byId).filter(Boolean);
    live = {
      screen: "handoff",
      duel: {
        p1: saved.p1, p2: saved.p2, style: saved.style,
        questions: questions,
        turns: saved.turns,
        turnIndex: saved.turnIndex,
        responses: saved.responses,
        times: saved.times,
        startedAt: saved.startedAt
      }
    };
    render();
  }

  function renderHandoff() {
    var d = live.duel;
    var turn = d.turns[d.turnIndex];
    if (!turn) { finishDuel(); return; }
    d.who = turn.who;
    var pl = findPlayer(turn.who);
    var qn = turn.qi + 1;
    app.innerHTML = header({ quit: true }) +
      '<main class="wrap handoff"><div class="card"><div class="big-emoji">' + esc(pl.emoji) + "</div>" +
      "<h1>Pass to " + esc(pl.name) + "</h1>" +
      "<p class=\"lede\">Question " + qn + " of " + d.questions.length + ". Look away until it is your turn. Answers stay hidden.</p>" +
      '<button class="primary" data-action="duel-ready">Ready</button></div></main>';
  }

  function duelReady() {
    var d = live.duel;
    var turn = d.turns[d.turnIndex];
    var prev = d.responses[turn.who][turn.qi];
    startQuiz({
      mode: "duel",
      questions: d.questions,
      feedback: "end",
      index: turn.qi,
      playerId: turn.who,
      duel: d,
      startedAt: d.startedAt
    });
    live.answers[turn.qi] = { choice: prev.choice, blank: prev.blank, flagged: false, locked: false };
    renderQuiz();
  }

  function advanceDuel() {
    var d = live.duel;
    var turn = d.turns[d.turnIndex];
    var ans = live.answers[turn.qi];
    var spent = live.turnStarted ? Date.now() - live.turnStarted : 0;
    d.times[turn.who] = (d.times[turn.who] || 0) + spent;
    d.responses[turn.who][turn.qi] = { choice: ans.blank ? null : ans.choice, blank: !!ans.blank || ans.choice === null };
    d.turnIndex += 1;
    persistExam();
    if (d.turnIndex >= d.turns.length) finishDuel();
    else {
      if (live.timer) clearInterval(live.timer);
      live = { screen: "handoff", duel: d };
      render();
    }
  }

  function finishDuel() {
    var d = live.duel;
    if (live.timer) clearInterval(live.timer);
    state.duel = null;
    function scorePlayer(id) {
      var items = d.questions.map(function (q, i) {
        var r = d.responses[id][i];
        var status = scoring.statusOf(r.choice, r.blank, q.answer);
        noteAnswer(findPlayer(id), q, status);
        return { status: status, module: q.module };
      });
      var tally = scoring.tally(items);
      tally.time = d.times[id] || 0;
      tally.player = findPlayer(id);
      return tally;
    }
    var a = scorePlayer(d.p1);
    var b = scorePlayer(d.p2);
    var winner = null;
    if (a.score > b.score || (a.score === b.score && a.time < b.time)) winner = a.player.id;
    else if (b.score > a.score || (a.score === b.score && b.time < a.time)) winner = b.player.id;
    if (winner) {
      var wp = findPlayer(winner);
      wp.duelWins += 1;
      wp.xp += 25;
      giveBadge(wp, "duel-win");
      var loser = findPlayer(winner === d.p1 ? d.p2 : d.p1);
      loser.xp += 10;
    } else {
      findPlayer(d.p1).xp += 15;
      findPlayer(d.p2).xp += 15;
    }
    audio.play("win", state.settings.muted);
    save();
    live = { screen: "duel-results", a: a, b: b, winner: winner, questions: d.questions, responses: d.responses };
    renderDuelResults();
  }

  function renderDuelResults() {
    function col(block) {
      var win = live.winner === block.player.id;
      return '<section class="card' + (win ? " winner" : "") + '"><div class="tiny">' + (win ? "Winner" : live.winner ? "Challenger" : "Tie") + "</div>" +
        "<h2>" + esc(block.player.emoji) + " " + esc(block.player.name) + "</h2>" +
        '<div class="score-hero">' + fmt(block.score) + "<span> / " + fmt(block.max) + "</span></div>" +
        "<p>" + block.correct + " correct · " + block.blank + " blank · " + block.wrong + " wrong</p>" +
        "<p>Time " + formatMs(block.time) + "</p></section>";
    }
    var lines = live.questions.map(function (q, i) {
      function mark(id) {
        var r = live.responses[id][i];
        var status = scoring.statusOf(r.choice, r.blank, q.answer);
        return status === "correct" ? "✓" : status === "blank" ? "–" : "✗";
      }
      return "<tr><td>" + (i + 1) + "</td><td>" + esc(moduleMeta(q.module).short) + "</td><td>" + mark(live.a.player.id) + "</td><td>" + mark(live.b.player.id) + "</td><td>" + esc(q.choices[q.answer]) + "</td></tr>";
    }).join("");
    app.innerHTML = header() + '<main class="wrap lesson"><div class="duel-grid">' + col(live.a) + col(live.b) + "</div>" +
      '<section class="card"><h3>Question by question</h3><table class="board"><thead><tr><th>#</th><th>Module</th><th>' + esc(live.a.player.name) + "</th><th>" +
      esc(live.b.player.name) + "</th><th>Correct answer</th></tr></thead><tbody>" + lines + "</tbody></table>" +
      '<button class="primary" data-action="home">Home</button></section></main>';
  }

  function resumeMock() {
    var p = player();
    var saved = state.mocks[p.id];
    if (!saved) return;
    var questions = saved.questionIds.map(byId).filter(Boolean);
    startQuiz({
      mode: "mock",
      questions: questions,
      feedback: "end",
      deadline: saved.deadline,
      startedAt: saved.startedAt,
      index: saved.index || 0,
      playerId: p.id
    });
    saved.answers.forEach(function (a, i) { if (live.answers[i]) live.answers[i] = a; });
    renderQuiz();
  }

  function onClick(e) {
    var t = e.target.closest("[data-action]");
    if (!t) return;
    if (t.dataset.action === "close-modal" && e.target !== t && !e.target.closest(".modal") ) {
      /* backdrop */
    }
    var action = t.dataset.action;
    audio.unlock();
    if (action === "home") { closeModal(); go("home"); return; }
    if (action === "theme") {
      state.settings.theme = state.settings.theme === "dark" ? "light" : "dark";
      save();
      document.documentElement.dataset.theme = state.settings.theme;
      var btn = document.querySelector('[data-action="theme"]');
      if (btn) btn.textContent = state.settings.theme === "dark" ? "☀" : "☾";
      return;
    }
    if (action === "mute") {
      state.settings.muted = !state.settings.muted;
      save();
      var mute = document.querySelector('[data-action="mute"]');
      if (mute) { mute.textContent = state.settings.muted ? "🔇" : "🔊"; mute.setAttribute("aria-pressed", state.settings.muted ? "true" : "false"); }
      return;
    }
    if (action === "help") {
      openModal("<h2>Keyboard</h2><ul><li><kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> <kbd>4</kbd> choose an answer</li><li><kbd>S</kbd> leave it blank</li><li><kbd>F</kbd> flag for review during a mock</li><li><kbd>←</kbd> <kbd>→</kbd> move between mock questions</li><li><kbd>Enter</kbd> next question after an explanation, or Ready on a handoff</li></ul><button class=\"primary\" data-action=\"close-modal\">Close</button>");
      return;
    }
    if (action === "close-modal") {
      if (t.classList.contains("modal-back") && e.target !== t) return;
      closeModal();
      return;
    }
    if (action === "switch") {
      state.settings.activePlayerId = t.dataset.id;
      save();
      renderHome();
      return;
    }
    if (action === "toggle-emoji") {
      emojiOpen = !emojiOpen;
      renderHome();
      return;
    }
    if (action === "emoji") {
      player().emoji = t.dataset.emoji;
      save();
      renderHome();
      return;
    }
    if (action === "rename") {
      var name = storeApi.sanitizeName(document.getElementById("rename").value);
      if (!name) return;
      player().name = name;
      save();
      renderHome();
      return;
    }
    if (action === "add-player") {
      if (state.players.length >= 8) return;
      var created = storeApi.makePlayer("Player " + (state.players.length + 1), EMOJIS[state.players.length % EMOJIS.length]);
      state.players.push(created);
      state.settings.activePlayerId = created.id;
      save();
      renderHome();
      return;
    }
    if (action === "delete-player") {
      if (state.players.length < 2) return;
      if (!window.confirm("Remove " + player().name + " and that player's saved progress from this browser?")) return;
      var id = player().id;
      state.players = state.players.filter(function (pl) { return pl.id !== id; });
      delete state.mocks[id];
      state.settings.activePlayerId = state.players[0].id;
      save();
      renderHome();
      return;
    }
    if (action === "export") { exportProgress(); return; }
    if (action === "import") { document.getElementById("import-file").click(); return; }
    if (action === "learn") { go("learn"); return; }
    if (action === "open-module") { go("learn", { focus: t.dataset.id }); return; }
    if (action === "quest") { window.JAIO.quest.handle(t, questCtx()); return; }
    if (action === "practice") { go("practice", { filterModule: "all", filterDiff: "mixed", filterCount: 10 }); return; }
    if (action === "set-mod") { live.filterModule = t.dataset.id; renderPractice(); return; }
    if (action === "set-diff") { live.filterDiff = t.dataset.id; renderPractice(); return; }
    if (action === "set-count") { live.filterCount = Number(t.dataset.count); renderPractice(); return; }
    if (action === "start-practice") {
      var qs = select.pickPractice(BANK, live.filterModule, live.filterDiff, live.filterCount, Math.random);
      startQuiz({ mode: "practice", questions: qs, feedback: "instant", playerId: player().id });
      return;
    }
    if (action === "start-check") {
      var pool = select.pickPractice(BANK, t.dataset.id, "mixed", 5, Math.random);
      startQuiz({ mode: "check", questions: pool, feedback: "instant", playerId: player().id });
      return;
    }
    if (action === "mock-intro") { showMockIntro(); return; }
    if (action === "start-mock") {
      closeModal();
      var exam = select.pickExam(BANK, Math.random);
      var now = Date.now();
      startQuiz({ mode: "mock", questions: exam, feedback: "end", deadline: now + 60 * 60 * 1000, startedAt: now, playerId: player().id });
      persistExam();
      return;
    }
    if (action === "resume-mock") { resumeMock(); return; }
    if (action === "choose") { choose(Number(t.dataset.index)); return; }
    if (action === "jump") { jump(Number(t.dataset.index)); return; }
    if (action === "next-q") { nextQuestion(); return; }
    if (action === "submit-mock") {
      if (window.confirm("Submit the mock now? Blank questions score 1.5 each.")) finishQuiz(false);
      return;
    }
    if (action === "review-sheet") { live.showSheet = !live.showSheet; renderResults(); return; }
    if (action === "duel") { go("duel", { duelStyle: "alternate" }); return; }
    if (action === "duel-style") {
      var sel1 = document.getElementById("duel-p1");
      var sel2 = document.getElementById("duel-p2");
      if (sel1) live.p1 = sel1.value;
      if (sel2) live.p2 = sel2.value;
      live.duelStyle = t.dataset.id;
      renderDuelSetup();
      return;
    }
    if (action === "start-duel") {
      var p1 = document.getElementById("duel-p1").value;
      var p2 = document.getElementById("duel-p2").value;
      if (p1 === p2) { toast("Pick two different players"); return; }
      beginDuel(p1, p2, live.duelStyle || "alternate");
      return;
    }
    if (action === "duel-ready") { duelReady(); return; }
    if (action === "resume-duel") { resumeDuel(); return; }
    if (action === "daily") { go("daily"); return; }
    if (action === "start-daily") {
      var today = localDate();
      var already = player().daily && player().daily[today];
      startQuiz({ mode: "daily", questions: select.dailyQuestions(BANK, today), feedback: "instant", playerId: player().id, reviewOnly: !!already });
      return;
    }
    if (action === "mistakes") { go("mistakes"); return; }
    if (action === "start-review") {
      var due = dueMistakes(player()).slice(0, 10);
      startQuiz({ mode: "review", questions: due, feedback: "instant", playerId: player().id });
      return;
    }
  }

  function onKey(e) {
    if (e.target && e.target.matches && e.target.matches("input, textarea, select")) {
      if (e.key === "Enter" && e.target.id === "rename") {
        e.preventDefault();
        var name = storeApi.sanitizeName(e.target.value);
        if (name) { player().name = name; save(); renderHome(); }
      }
      return;
    }
    var k = e.key.toLowerCase();
    if (k === "?" ) { onClick({ target: document.querySelector('[data-action="help"]') || document.body }); return; }
    if (!live) return;
    if ((live.screen === "play" || live.screen === "learn") && window.JAIO.quest.key(e, questCtx())) {
      e.preventDefault();
      return;
    }
    if (live.screen === "handoff" && e.key === "Enter") { duelReady(); e.preventDefault(); return; }
    if (live.screen !== "quiz") return;
    if (k >= "1" && k <= "4") { choose(Number(k) - 1); e.preventDefault(); }
    else if (k === "s") { skip(); e.preventDefault(); }
    else if (k === "f") { flag(); e.preventDefault(); }
    else if (e.key === "Enter") {
      if (live.feedback === "instant") nextQuestion();
      else if (live.duel) advanceDuel();
      else jump(Math.min(live.questions.length - 1, live.index + 1));
      e.preventDefault();
    } else if (e.key === "ArrowRight") { if (live.duel && live.feedback === "end") advanceDuel(); else jump(live.index + 1); e.preventDefault(); }
    else if (e.key === "ArrowLeft") { jump(live.index - 1); e.preventDefault(); }
  }

  function exportProgress() {
    var blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "jaio-progress-" + localDate() + ".json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    toast("Backup downloaded");
  }

  function importProgress(file) {
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var data = JSON.parse(String(reader.result));
        if (!data || data.version !== 1 || !Array.isArray(data.players) || !data.players.length) throw new Error("bad");
        data.players.forEach(function (pl) {
          pl.name = storeApi.sanitizeName(pl.name) || "Player";
          pl.emoji = EMOJIS.indexOf(pl.emoji) === -1 ? "🧪" : pl.emoji;
        });
        if (!window.confirm("Replace all progress on this browser with the backup?")) return;
        state = data;
        state.mocks = state.mocks || {};
        state.settings = state.settings || { theme: "dark", muted: false };
        save();
        go("home");
        toast("Backup restored");
      } catch (err) {
        toast("That file is not a Prep Quest backup");
      }
    };
    reader.readAsText(file);
  }

  document.addEventListener("click", onClick);
  document.addEventListener("keydown", onKey);
  document.addEventListener("change", function (e) {
    if (e.target && e.target.id === "import-file" && e.target.files && e.target.files[0]) {
      importProgress(e.target.files[0]);
      e.target.value = "";
    }
  });

  go("home");
})();
