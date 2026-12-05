/* Story quest. Rook learns one small skill at a time. Progress is per player. */
(function (root) {
  var REGIONS = root.JAIO_LESSONS;

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function ensure(player) {
    player.quest = player.quest || { lessons: {}, bosses: {}, parts: [] };
    player.quest.lessons = player.quest.lessons || {};
    player.quest.bosses = player.quest.bosses || {};
    player.quest.parts = player.quest.parts || [];
    return player.quest;
  }

  function dot(a, b) {
    var s = 0;
    for (var i = 0; i < a.length; i++) s += a[i] * b[i];
    return s;
  }
  function mean(xs) {
    var s = 0;
    for (var i = 0; i < xs.length; i++) s += xs[i];
    return s / xs.length;
  }
  function popvar(xs) {
    var m = mean(xs);
    var s = 0;
    for (var i = 0; i < xs.length; i++) s += (xs[i] - m) * (xs[i] - m);
    return s / xs.length;
  }
  function shapeOf(a, b) {
    if (a[1] !== b[0]) return "no";
    return a[0] + "×" + b[1];
  }
  function convOut(n, k, p, s) {
    return Math.floor((n + 2 * p - k) / s) + 1;
  }
  function softmax(xs) {
    var m = Math.max.apply(null, xs);
    var ex = xs.map(function (x) { return Math.exp(x - m); });
    var z = ex.reduce(function (a, b) { return a + b; }, 0);
    return ex.map(function (e) { return e / z; });
  }
  function showVec(v) {
    return "[" + v.join(", ") + "]";
  }
  function evalCalc(calc) {
    if (calc.op === "dot") return String(dot(calc.a, calc.b));
    if (calc.op === "mean") return String(mean(calc.values));
    if (calc.op === "popvar") return String(popvar(calc.values));
    if (calc.op === "sum") {
      var s = 0;
      calc.values.forEach(function (n) { s += n; });
      return String(s);
    }
    if (calc.op === "odds") {
      var o = 0;
      calc.values.forEach(function (n) { if (n % 2) o += n; });
      return String(o);
    }
    if (calc.op === "add") return showVec(calc.a.map(function (n, i) { return n + calc.b[i]; }));
    if (calc.op === "shape") return shapeOf(calc.a, calc.b);
    if (calc.op === "conv") return String(convOut(calc.n, calc.k, calc.p, calc.s));
    if (calc.op === "mul") {
      var pa = calc.a.split("/").map(Number);
      var pb = calc.b.split("/").map(Number);
      return (pa[0] * pb[0]) + "/" + (pa[1] * pb[1]);
    }
    throw new Error("unknown calc " + calc.op);
  }

  function regionById(id) {
    for (var i = 0; i < REGIONS.length; i++) if (REGIONS[i].id === id) return REGIONS[i];
    return null;
  }
  function findLesson(id) {
    for (var r = 0; r < REGIONS.length; r++) {
      var lessons = REGIONS[r].lessons;
      for (var i = 0; i < lessons.length; i++) if (lessons[i].id === id) return { region: REGIONS[r], lesson: lessons[i], index: i };
    }
    return null;
  }
  function cleared(player, id) {
    var row = ensure(player).lessons[id];
    return !!(row && row.cleared);
  }
  function bossCleared(player, regionId) {
    var row = ensure(player).bosses[regionId];
    return !!(row && row.cleared);
  }
  function regionOpen(player, region) {
    var idx = REGIONS.indexOf(region);
    if (idx <= 0) return true;
    return bossCleared(player, REGIONS[idx - 1].id);
  }
  function lessonOpen(player, lesson) {
    var found = findLesson(lesson.id);
    if (!found || !regionOpen(player, found.region)) return false;
    if (found.index === 0) return true;
    return cleared(player, found.region.lessons[found.index - 1].id);
  }
  function bossOpen(player, region) {
    if (!regionOpen(player, region)) return false;
    for (var i = 0; i < region.lessons.length; i++) if (!cleared(player, region.lessons[i].id)) return false;
    return true;
  }
  function starsOf(player, id) {
    var row = ensure(player).lessons[id];
    return row && row.stars ? row.stars : 0;
  }
  function starText(n) {
    return "★★★".slice(0, n) + "☆☆☆".slice(n);
  }

  var session = null;

  function hash(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }
  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(list, random) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(random() * (i + 1));
      var tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }

  function pickBoss(region, bank, player) {
    var q = ensure(player);
    var tries = (q.bosses[region.id] && q.bosses[region.id].tries) || 0;
    var random = rng(hash(player.id + ":" + region.id + ":" + tries));
    var pool = bank.questions.filter(function (item) { return item.module === region.module; });
    var bronze = shuffle(pool.filter(function (item) { return item.difficulty === "bronze"; }), random);
    var silver = shuffle(pool.filter(function (item) { return item.difficulty === "silver"; }), random);
    var picked = bronze.slice(0, 4).concat(silver.slice(0, 1));
    if (picked.length < 5) picked = shuffle(pool, random).slice(0, 5);
    return picked;
  }

  function robotSVG(parts) {
    var has = {};
    parts.forEach(function (p) { has[p] = true; });
    function on(id) { return has[id] ? "" : ' style="opacity:.12"'; }
    return (
      '<svg class="rook" viewBox="0 0 160 200" aria-label="Rook the scout drone">' +
        '<g' + on("antenna") + '><line x1="80" y1="38" x2="80" y2="14" stroke="#3ecfc4" stroke-width="3"/><circle cx="80" cy="12" r="5" fill="#e0a36a"/></g>' +
        '<g' + on("sail") + '><path d="M96 46 L132 70 L96 78 Z" fill="#8ee0b5"/></g>' +
        '<g' + on("wings") + '><path d="M28 78 L4 66 L28 96 Z" fill="#9fd4ff"/><path d="M132 78 L156 66 L132 96 Z" fill="#9fd4ff"/></g>' +
        '<rect x="48" y="36" width="64" height="48" rx="14" fill="#243044" stroke="#3ecfc4" stroke-width="2"/>' +
        '<g' + on("eye") + '><circle cx="68" cy="58" r="7" fill="#f4efe4"/><circle cx="92" cy="58" r="7" fill="#f4efe4"/><circle cx="68" cy="58" r="3" fill="#1b2430"/><circle cx="92" cy="58" r="3" fill="#1b2430"/></g>' +
        '<rect x="40" y="90" width="80" height="62" rx="12" fill="#1b2430" stroke="#8d867a" stroke-width="2"/>' +
        '<g' + on("screen") + '><rect x="52" y="100" width="36" height="24" rx="4" fill="#143633" stroke="#3ecfc4"/><text x="70" y="116" text-anchor="middle" fill="#8ee0b5" font-size="10">x</text></g>' +
        '<g' + on("arm") + '><rect x="120" y="104" width="28" height="8" rx="3" fill="#e0a36a"/><circle cx="150" cy="108" r="6" fill="#f4efe4"/></g>' +
        '<g' + on("treads") + '><rect x="36" y="156" width="88" height="16" rx="6" fill="#3a4454"/></g>' +
        '<g' + on("wheels") + '><circle cx="52" cy="168" r="12" fill="#c4844a"/><circle cx="108" cy="168" r="12" fill="#c4844a"/></g>' +
        '<g' + on("engine") + '><rect x="58" y="150" width="44" height="10" rx="3" fill="#e0a36a"/></g>' +
      "</svg>"
    );
  }

  function pips(parts) {
    if (!parts.length) return '<p class="quiet">No parts yet.</p>';
    return '<div class="pips" aria-label="' + parts.length + ' parts">' + parts.map(function () { return "<i></i>"; }).join("") + "</div>";
  }

  function abilityList(player) {
    var q = ensure(player);
    var names = [];
    REGIONS.forEach(function (region) {
      region.lessons.forEach(function (lesson) {
        if (q.parts.indexOf(lesson.part) !== -1) names.push(lesson.skill);
      });
      if (q.parts.indexOf(region.reward) !== -1) names.push(region.rewardLine.split(".")[0]);
    });
    if (!names.length) return "<p class=\"quiet\">No skills yet. The crate is still a crate.</p>";
    return "<ul class=\"skills\">" + names.map(function (n) { return "<li>" + esc(n) + "</li>"; }).join("") + "</ul>";
  }

  function mountMap(host, ctx, focus) {
    session = null;
    var me = ctx.player;
    ensure(me);
    var islands = REGIONS.map(function (region) {
      var open = regionOpen(me, region);
      var lessons = region.lessons.map(function (lesson) {
        var available = open && lessonOpen(me, lesson);
        var stars = starsOf(me, lesson.id);
        var cls = "stop" + (available ? "" : " locked") + (cleared(me, lesson.id) ? " done" : "");
        return '<button class="' + cls + '" data-action="quest" data-q="lesson" data-id="' + lesson.id + '"' + (available ? "" : " disabled") + ">" +
          "<strong>" + esc(lesson.title) + "</strong><span>" + (stars ? starText(stars) : (available ? "Ready" : "Locked")) + "</span></button>";
      }).join("");
      var bossAvail = bossOpen(me, region);
      var bossDone = bossCleared(me, region);
      return '<section class="island' + (open ? "" : " locked") + '" id="region-' + region.id + '">' +
        "<p class=\"kicker\">" + (open ? "Open shore" : "Locked") + "</p>" +
        "<h2>" + esc(region.name) + "</h2>" +
        "<p>" + esc(open ? region.gate : "Beat the previous shore's exam. Rook will not skip a coast.") + "</p>" +
        '<div class="stops">' + lessons + "</div>" +
        '<button class="primary boss-btn" data-action="quest" data-q="boss" data-id="' + region.id + '"' + (bossAvail ? "" : " disabled") + ">" +
          (bossAvail ? (bossDone ? "Exam cleared · replay" : esc(region.bossTitle)) : "Exam locked until every skill") + "</button></section>";
    }).join("");
    var rivals = ctx.players.map(function (p) {
      ensure(p);
      var skills = 0;
      var starSum = 0;
      REGIONS.forEach(function (region) {
        region.lessons.forEach(function (lesson) {
          if (cleared(p, lesson.id)) skills += 1;
          starSum += starsOf(p, lesson.id);
        });
      });
      var bosses = REGIONS.filter(function (region) { return bossCleared(p, region.id); }).length;
      return "<li" + (p.id === me.id ? ' class="me"' : "") + "><span>" + esc(p.emoji) + " " + esc(p.name) +
        "</span><b>" + skills + " skills · " + starSum + " stars · " + bosses + " shores</b></li>";
    }).join("");
    host.innerHTML =
      '<div class="quest-layout">' +
        '<div><p class="kicker">Quest</p><h1>Teach Rook to fly.</h1>' +
        '<p class="lede">One idea at a time. He will not move on until the skill actually works. Your brother has a Rook of his own.</p>' +
        islands + "</div>" +
        '<aside class="card companion"><h2>Your Rook</h2>' + robotSVG(ensure(me).parts) +
        pips(ensure(me).parts) +
        abilityList(me) + '<h3>On this laptop</h3><ul class="rivals">' + rivals + "</ul></aside></div>";
    if (focus) {
      var el = document.getElementById("region-" + focus);
      if (el) el.scrollIntoView({ block: "start" });
    }
  }

  function currentLesson() {
    return session && session.lesson ? findLesson(session.lesson) : null;
  }

  function beginLesson(id, ctx) {
    var found = findLesson(id);
    if (!found || !lessonOpen(ctx.player, found.lesson)) {
      ctx.toast("Finish the previous skill first.");
      return;
    }
    session = {
      kind: "lesson", lesson: id, phase: "hook", playIndex: 0, checkIndex: 0,
      misses: 0, slow: false, solved: true, checkShown: 0, attempted: {}
    };
    ctx.enterPlay();
  }

  function beginBoss(id, ctx) {
    var region = regionById(id);
    if (!region || !bossOpen(ctx.player, region)) {
      ctx.toast("Clear every skill on this shore first.");
      return;
    }
    session = {
      kind: "boss", regionId: id,
      questions: pickBoss(region, ctx.bank, ctx.player),
      index: 0, correct: 0, locked: false
    };
    ctx.enterPlay();
  }

  function grantLesson(ctx) {
    var found = currentLesson();
    var lesson = found.lesson;
    var stars = 1;
    if (session.misses === 0 && !session.slow) stars = 3;
    else if (session.misses <= 1) stars = 2;
    var q = ensure(ctx.player);
    var prev = q.lessons[lesson.id] || { stars: 0, xpGranted: 0, cleared: false };
    var best = Math.max(prev.stars || 0, stars);
    var grant = 12 + 6 * best;
    var delta = Math.max(0, grant - (prev.xpGranted || 0));
    q.lessons[lesson.id] = { cleared: true, stars: best, xpGranted: (prev.xpGranted || 0) + delta };
    if (q.parts.indexOf(lesson.part) === -1) q.parts.push(lesson.part);
    if (delta) ctx.addXP(delta);
    ctx.save();
    session.stars = best;
    session.delta = delta;
    ctx.ping(stars === 3 ? "win" : "correct");
  }

  function mountPlay(host, ctx) {
    if (!session) { mountMap(host, ctx); return; }
    if (session.kind === "boss") { mountBoss(host, ctx); return; }
    var found = currentLesson();
    var lesson = found.lesson;
    var region = found.region;
    var body = "";
    var nextLabel = "Continue";
    var enabled = !!session.solved;
    if (session.phase === "hook") {
      body = lesson.hook.map(function (line) { return "<p class=\"hook\">" + esc(line) + "</p>"; }).join("") + picture(lesson.picture);
      enabled = true;
      nextLabel = "I'll try it";
    } else if (session.phase === "play") {
      body = '<p class="do">' + esc(lesson.plays[session.playIndex].say) + "</p>" + '<div id="quest-widget"></div><p id="quest-note" class="quiet"></p>';
      enabled = !!session.solved;
    } else if (session.phase === "check") {
      var check = lesson.checks[session.checkIndex];
      body = '<p class="kicker">Check ' + (session.checkIndex + 1) + " of " + lesson.checks.length + "</p>" +
        "<p class=\"hook\">" + esc(check.q) + "</p>" +
        '<div class="choices">' + check.choices.map(function (choice, i) {
          return '<button class="choice" data-action="quest" data-q="check" data-choice="' + i + '"><span class="key">' + (i + 1) + "</span><span>" + esc(choice) + "</span></button>";
        }).join("") + "</div><p id=\"quest-note\" class=\"quiet\"></p>";
      enabled = !!session.solved;
      if (!session.checkShown) session.checkShown = Date.now();
      nextLabel = session.checkIndex + 1 === lesson.checks.length ? "Show Rook" : "Next check";
    } else if (session.phase === "scene") {
      body = robotSVG(ensure(ctx.player).parts) +
        "<p class=\"hook\">" + esc(lesson.scene) + "</p>" +
        '<p class="stars">' + starText(session.stars || 1) + "</p>" +
        (session.delta ? '<p class="quiet">+' + session.delta + " XP</p>" : "<p class=\"quiet\">Skill already logged.</p>");
      enabled = true;
      nextLabel = "Back to the map";
    }
    host.innerHTML =
      '<article class="play-card card">' +
        '<p class="kicker">' + esc(region.name) + " · " + (found.index + 1) + " / " + region.lessons.length + "</p>" +
        "<h1>" + esc(lesson.title) + "</h1>" + body +
        '<button class="primary" id="quest-next" data-action="quest" data-q="next"' + (enabled ? "" : " disabled hidden") + ">" + nextLabel + "</button>" +
      "</article>";
    if (session.phase === "play") mountWidget(document.getElementById("quest-widget"), lesson.plays[session.playIndex], ctx);
  }

  function picture(kind) {
    if (kind !== "lights") return "";
    return '<div class="lamp-row demo"><span class="lamp on">ears 1</span><span class="lamp">collar 0</span><span class="lamp on">indoors 1</span></div><p class="vector-readout">[1, 0, 1]</p>';
  }

  function enableNext() {
    session.solved = true;
    var btn = document.getElementById("quest-next");
    if (btn) { btn.disabled = false; btn.hidden = false; }
  }
  function disableNext() {
    session.solved = false;
    var btn = document.getElementById("quest-next");
    if (btn) { btn.disabled = true; btn.hidden = true; }
  }
  function note(text, bad) {
    var el = document.getElementById("quest-note");
    if (!el) return;
    el.textContent = text;
    el.className = bad ? "quiet bad-note" : "quiet";
  }

  function mountWidget(host, spec, ctx) {
    session.solved = false;
    if (spec.type === "lamps") mountLamps(host, spec);
    else if (spec.type === "grid") mountGrid(host, spec, ctx);
    else if (spec.type === "sliders") mountSliders(host, spec);
    else if (spec.type === "pairs") mountPairs(host, spec, ctx);
    else if (spec.type === "shapes") mountShapes(host, spec, ctx);
    else if (spec.type === "spread") mountSpread(host, spec, ctx);
    else if (spec.type === "coin") mountCoin(host, spec);
    else if (spec.type === "marbles") mountMarbles(host, spec, ctx);
    else if (spec.type === "mail") mountMail(host, spec, ctx);
    else if (spec.type === "trace") mountTrace(host, spec, ctx);
    else if (spec.type === "assign") mountAssign(host, spec);
    else if (spec.type === "branch") mountBranch(host, spec, ctx);
    else if (spec.type === "cell") mountCell(host, spec, ctx);
    else if (spec.type === "alias") mountAlias(host, spec, ctx);
    else if (spec.type === "dict") mountDict(host, spec, ctx);
    else if (spec.type === "regress") mountRegress(host, spec);
    else if (spec.type === "knn") mountKnn(host, spec, ctx);
    else if (spec.type === "tree") mountTree(host, spec, ctx);
    else if (spec.type === "pick") mountPick(host, spec, ctx);
    else if (spec.type === "kmeans") mountKMeans(host, spec, ctx);
    else if (spec.type === "perc") mountPerc(host, spec);
    else if (spec.type === "conv") mountConv(host, spec);
    else if (spec.type === "attend") mountAttend(host, spec, ctx);
    else if (spec.type === "mlp") mountMlp(host, spec, ctx);
    else if (spec.type === "paths") mountPaths(host, spec, ctx);
  }

  function choiceButtons(items, qname) {
    return '<div class="choices">' + items.map(function (item, i) {
      var text = typeof item === "string" ? item : item.text;
      var ok = typeof item === "string" ? "" : (item.ok ? ' data-ok="1"' : "");
      return '<button class="choice" data-action="quest" data-q="' + qname + '" data-choice="' + i + '"' + ok + '><span class="key">' + (i + 1) + "</span><span>" + esc(text) + "</span></button>";
    }).join("") + "</div>";
  }

  function mountLamps(host, spec) {
    var state = spec.target.map(function () { return 0; });
    function paint() {
      var match = state.every(function (v, i) { return v === spec.target[i]; });
      host.innerHTML = '<div class="lamp-row">' + spec.labels.map(function (label, i) {
        return '<button class="lamp' + (state[i] ? " on" : "") + '" data-action="quest" data-q="lamp" data-i="' + i + '">' + esc(label) + " " + state[i] + "</button>";
      }).join("") + "</div>" + '<p class="vector-readout">[' + state.join(", ") + "]</p>";
      if (match) enableNext();
    }
    host._lamp = { state: state, paint: paint, spec: spec };
    paint();
  }

  function mountGrid(host, spec, ctx) {
    var cells = "";
    for (var y = 4; y >= 0; y--) {
      for (var x = 0; x <= 4; x++) {
        var mark = x === 0 && y === 0 ? "★" : "";
        cells += '<button class="grid-cell" data-action="quest" data-q="grid" data-x="' + x + '" data-y="' + y + '">' + mark + "</button>";
      }
    }
    host.innerHTML = '<p class="quiet">The star is the start. Count squares to the right, then up.</p><div class="grid5">' + cells + "</div>";
    host._grid = spec;
    host._ctx = ctx;
  }

  function mountSliders(host, spec) {
    function readout(v) {
      if (spec.mode === "mean") return "Marker at " + v + ". Mean is " + mean(spec.values) + ".";
      if (spec.mode === "sigmoid") {
        var p = 1 / (1 + Math.exp(-v));
        return "Score " + v + " → chance " + p.toFixed(2);
      }
      if (spec.mode === "relu") return "Input " + v + " → ReLU " + (v > 0 ? v : 0);
      if (spec.mode === "pca") return "Aim " + v + "°. Spread kept is highest near 0°.";
      if (spec.mode === "temp") {
        var probs = softmax([3 / v, 1 / v, 0]);
        return "home " + Math.round(probs[0] * 100) + "% · crate " + Math.round(probs[1] * 100) + "% · potato " + Math.round(probs[2] * 100) + "%";
      }
      return String(v);
    }
    function met(v) {
      if (spec.mode === "mean") return v === mean(spec.values);
      if (spec.mode === "sigmoid") return v === 0;
      if (spec.mode === "relu") return v <= 0;
      if (spec.mode === "pca") return Math.abs(v) <= 15;
      if (spec.mode === "temp") return softmax([3 / v, 1 / v, 0])[0] >= 0.75;
      return false;
    }
    host.innerHTML = '<input id="quest-slider" type="range" min="' + spec.min + '" max="' + spec.max + '" step="' + spec.step + '" value="' + spec.start + '">' +
      '<p id="quest-read" class="vector-readout"></p>';
    var slider = host.querySelector("#quest-slider");
    var read = host.querySelector("#quest-read");
    function sync() {
      var v = Number(slider.value);
      read.textContent = readout(v);
      if (met(v)) enableNext();
      else disableNext();
    }
    slider.addEventListener("input", sync);
    sync();
  }

  function mountPairs(host, spec, ctx) {
    var tapped = spec.a.map(function () { return false; });
    function paint() {
      var bits = spec.a.map(function (n, i) {
        var label = n + "×" + spec.b[i] + (tapped[i] ? " = " + (n * spec.b[i]) : "");
        return '<button class="lamp' + (tapped[i] ? " on" : "") + '" data-action="quest" data-q="slot" data-i="' + i + '">' + label + "</button>";
      }).join("");
      var done = tapped.every(Boolean);
      var total = dot(spec.a, spec.b);
      var answers = "";
      if (done) {
        var opts = [String(total)];
        [total + 1, total - 1, total + 3, 0].forEach(function (n) {
          if (opts.indexOf(String(n)) === -1) opts.push(String(n));
        });
        opts = opts.slice(0, 3);
        answers = "<p>Add the products.</p>" + choiceButtons(opts.map(function (text) {
          return { text: text, ok: text === String(total) };
        }), "sum");
      }
      host.innerHTML = '<div class="lamp-row">' + bits + "</div>" + answers;
    }
    host._pairs = { tapped: tapped, paint: paint };
    host._ctx = ctx;
    paint();
  }

  function mountShapes(host, spec, ctx) {
    host._shapes = { spec: spec, round: 0 };
    host._ctx = ctx;
    paintShapes(host);
  }
  function paintShapes(host) {
    var spec = host._shapes.spec;
    var round = spec.rounds[host._shapes.round];
    host.innerHTML = "<p>A is " + round.a[0] + "×" + round.a[1] + " and B is " + round.b[0] + "×" + round.b[1] + ".</p>" +
      choiceButtons(round.choices.map(function (text, i) { return { text: text, ok: i === round.answer }; }), "shape");
  }

  function mountSpread(host, spec, ctx) {
    host._ctx = ctx;
    host.innerHTML = spec.rows.map(function (row) {
      var dots = row.dots.map(function (n) { return '<i style="left:' + (n / 8 * 100) + '%"></i>'; }).join("");
      return '<button class="spread-row" data-action="quest" data-q="spread" data-id="' + row.id + '"><b>' + row.id + '</b><span class="dotline">' + dots + "</span></button>";
    }).join("");
    host._spread = spec;
  }

  function mountCoin(host, spec) {
    host._coin = { flips: 0, heads: 0, need: spec.need };
    paintCoin(host);
  }
  function paintCoin(host) {
    var c = host._coin;
    host.innerHTML = '<button class="coin" data-action="quest" data-q="flip">' + (c.last || "Flip") + "</button>" +
      "<p>" + c.flips + " flips · " + c.heads + " heads</p>";
    if (c.flips >= c.need) enableNext();
  }

  function mountMarbles(host, spec, ctx) {
    host._ctx = ctx;
    host._marbles = spec;
    var balls = "";
    for (var i = 0; i < spec.red; i++) balls += '<button class="ball red" data-action="quest" data-q="marble" data-color="red">R</button>';
    for (var j = 0; j < spec.blue; j++) balls += '<button class="ball blue" data-action="quest" data-q="marble" data-color="blue">B</button>';
    host.innerHTML = '<div class="balls">' + balls + "</div>";
  }

  function mountMail(host, spec, ctx) {
    host._ctx = ctx;
    var letters = [];
    letters.push({ bad: true, flagged: true });
    for (var i = 0; i < spec.goodFlagged; i++) letters.push({ bad: false, flagged: true });
    for (var j = 0; j < spec.plain; j++) letters.push({ bad: false, flagged: false });
    host._mail = { letters: letters, opened: 0 };
    paintMail(host);
  }
  function paintMail(host) {
    var html = host._mail.letters.map(function (letter, i) {
      var cls = "letter" + (letter.flagged ? " flagged" : "") + (letter.opened ? " open" : "");
      return '<button class="' + cls + '" data-action="quest" data-q="mail" data-i="' + i + '">' + (letter.opened ? (letter.bad ? "bad" : "ok") : (letter.flagged ? "!" : "")) + "</button>";
    }).join("");
    host.innerHTML = '<div class="letters">' + html + "</div>";
  }

  function mountTrace(host, spec, ctx) {
    host._trace = { spec: spec, frame: 0, asked: false };
    host._ctx = ctx;
    paintTrace(host);
  }
  function paintTrace(host) {
    var t = host._trace;
    var frame = t.spec.frames[t.frame];
    var code = t.spec.code.map(function (line, i) {
      return '<div class="' + (i === frame.line ? "trace-line on" : "trace-line") + '">' + esc(line) + "</div>";
    }).join("");
    var rows = frame.vars.map(function (pair) { return "<tr><td>" + esc(pair[0]) + "</td><td>" + esc(pair[1]) + "</td></tr>"; }).join("");
    var controls = "";
    if (t.frame < t.spec.frames.length - 1) {
      controls = '<button class="primary" data-action="quest" data-q="tracestep">Next line</button>';
    } else {
      controls = "<p>" + esc(t.spec.ask) + "</p>" + choiceButtons(t.spec.choices.map(function (text, i) {
        return { text: text, ok: i === t.spec.answer };
      }), "tracepick");
    }
    host.innerHTML = '<div class="trace">' + code + "</div>" +
      '<table class="vars"><tbody>' + rows + "</tbody></table>" +
      "<p>" + esc(frame.note) + "</p>" + controls;
  }

  function mountAssign(host, spec) {
    host._assign = { spec: spec, step: 0 };
    paintAssign(host);
  }
  function paintAssign(host) {
    var a = host._assign;
    var value = a.step === 0 ? "empty" : a.spec.steps[a.step - 1].value;
    var button = "";
    if (a.step < a.spec.steps.length) {
      button = '<button class="primary" data-action="quest" data-q="assign">' + esc(a.spec.steps[a.step].label) + "</button>";
    }
    host.innerHTML = '<p class="box-name">' + esc(a.spec.name) + '</p><p class="vector-readout">' + esc(value) + "</p>" + button;
    if (a.step >= a.spec.steps.length) enableNext();
  }

  function mountBranch(host, spec, ctx) {
    host._ctx = ctx;
    host._branch = spec;
    host.innerHTML = "<p>x = " + spec.x + "</p>" + spec.arms.map(function (arm) {
      return '<button class="choice" data-action="quest" data-q="arm" data-id="' + arm.id + '"><span>' + esc(arm.test) + " → " + esc(arm.label) + "</span></button>";
    }).join("");
  }

  function mountCell(host, spec, ctx) {
    host._ctx = ctx;
    host._cell = spec;
    var html = spec.rows.map(function (row, r) {
      return '<div class="cell-row">' + row.map(function (n, c) {
        return '<button class="grid-cell" data-action="quest" data-q="cell" data-r="' + r + '" data-c="' + c + '">' + n + "</button>";
      }).join("") + "</div>";
    }).join("");
    host.innerHTML = html;
  }

  function mountAlias(host, spec, ctx) {
    host._ctx = ctx;
    host._alias = { appended: false };
    paintAlias(host);
  }
  function paintAlias(host) {
    var a = host._alias.appended ? "[1, 2, 3]" : "[1, 2]";
    var ask = "";
    if (host._alias.appended) {
      ask = choiceButtons([
        { text: "a is also [1, 2, 3]. Same list.", ok: true },
        { text: "a is still [1, 2]. b was a copy.", ok: false }
      ], "aliaspick");
    } else {
      ask = '<button class="primary" data-action="quest" data-q="append">Append 3 through b</button>';
    }
    host.innerHTML = "<p>a = [1, 2]</p><p>b = a</p><p class=\"vector-readout\">a is " + a + "</p>" + ask;
  }

  function mountDict(host, spec, ctx) {
    host._ctx = ctx;
    host._dict = { spec: spec, i: 0, counts: {} };
    paintDict(host);
  }
  function paintDict(host) {
    var d = host._dict;
    var rows = Object.keys(d.counts).map(function (key) {
      return "<tr><td>" + esc(key) + "</td><td>" + d.counts[key] + "</td></tr>";
    }).join("");
    var control = "";
    if (d.i < d.spec.words.length) {
      control = '<button class="primary" data-action="quest" data-q="dictstep">See “' + esc(d.spec.words[d.i]) + "”</button>";
    } else {
      control = "<p>counts['" + esc(d.spec.askKey) + "'] is…</p>" + choiceButtons(["0", "1", "2"].map(function (text) {
        return { text: text, ok: text === d.spec.answer };
      }), "dictpick");
    }
    host.innerHTML = '<table class="vars"><tbody>' + (rows || "<tr><td>empty</td><td></td></tr>") + "</tbody></table>" + control;
  }

  function mountRegress(host, spec) {
    host._reg = { spec: spec, m: 0, b: 0 };
    paintRegress(host);
    var ms = host.querySelector("#slope");
    var bs = host.querySelector("#intercept");
    function sync() {
      host._reg.m = Number(ms.value);
      host._reg.b = Number(bs.value);
      paintRegress(host, true);
    }
    ms.addEventListener("input", sync);
    bs.addEventListener("input", sync);
  }
  function paintRegress(host, keep) {
    var spec = host._reg.spec;
    var m = host._reg.m;
    var b = host._reg.b;
    var err = 0;
    spec.points.forEach(function (p) { err += Math.abs(p[1] - (m * p[0] + b)); });
    var dots = spec.points.map(function (p) {
      var x = 30 + p[0] * 50;
      var y = 180 - p[1] * 35;
      return '<circle cx="' + x + '" cy="' + y + '" r="6" fill="#e0a36a"/>';
    }).join("");
    var x1 = 30;
    var x2 = 30 + 4 * 50;
    var y1 = 180 - (m * 0 + b) * 35;
    var y2 = 180 - (m * 4 + b) * 35;
    var svg = '<svg viewBox="0 0 280 200" class="plot">' + dots +
      '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="#3ecfc4" stroke-width="3"/>' + "</svg>";
    var controls = keep ? "" : '<label>Slope <input id="slope" type="range" min="0" max="3" step="1" value="0"></label>' +
      '<label>Intercept <input id="intercept" type="range" min="0" max="3" step="1" value="0"></label>';
    if (!keep) host.innerHTML = svg + controls + '<p id="err"></p>';
    else host.querySelector("svg").outerHTML = svg;
    var errEl = host.querySelector("#err");
    if (errEl) errEl.textContent = "Total miss: " + err;
    if (err === 0) enableNext();
  }

  function mountKnn(host, spec, ctx) {
    host._ctx = ctx;
    host._knn = spec;
    var dots = spec.points.map(function (p, i) {
      var x = 40 + p.x * 40;
      var y = 160 - p.y * 30;
      return '<button class="knn-dot" style="left:' + x + 'px;top:' + y + 'px" data-action="quest" data-q="knn" data-i="' + i + '">' + esc(p.label[0]) + "</button>";
    }).join("");
    host.innerHTML = '<div class="knn-plot">' + dots + '<i class="knn-new" style="left:40px;top:160px"></i></div><p class="quiet">The hollow dot is the new photo at (0, 0).</p>';
  }

  function mountTree(host, spec, ctx) {
    host._ctx = ctx;
    host._tree = spec;
    host.innerHTML = '<p class="quiet">Metal cans are recycled even if dirty. Plastic is recycled only if clean.</p>' +
      '<button class="choice" data-action="quest" data-q="split" data-id="metal"><span>First question: is it metal?</span></button>' +
      '<button class="choice" data-action="quest" data-q="split" data-id="dirty"><span>First question: is it dirty?</span></button>';
  }

  function mountPick(host, spec, ctx) {
    host._ctx = ctx;
    host.innerHTML = choiceButtons(spec.choices, "pick");
  }

  function mountKMeans(host, spec, ctx) {
    host._ctx = ctx;
    host._km = { stepped: false };
    paintKM(host);
  }
  function paintKM(host) {
    var stepped = host._km.stepped;
    var left = stepped ? 70 : 40;
    var right = 220;
    var y0 = stepped ? 90 : 120;
    host.innerHTML =
      '<svg viewBox="0 0 280 160" class="plot">' +
        '<circle cx="40" cy="120" r="6" fill="#f4efe4"/><circle cx="40" cy="60" r="6" fill="#f4efe4"/>' +
        '<circle cx="220" cy="120" r="6" fill="#f4efe4"/><circle cx="220" cy="60" r="6" fill="#f4efe4"/>' +
        '<rect x="' + (left - 8) + '" y="' + (y0 - 8) + '" width="16" height="16" fill="#3ecfc4"/>' +
        '<rect x="' + (right - 8) + '" y="' + (stepped ? 82 : 112) + '" width="16" height="16" fill="#e0a36a"/>' +
      "</svg>" +
      (stepped
        ? choiceButtons([
          { text: "(0, 1)", ok: true },
          { text: "(0, 0)", ok: false },
          { text: "(5, 1)", ok: false }
        ], "km")
        : '<button class="primary" data-action="quest" data-q="kmstep">Step</button>');
  }

  function mountPerc(host, spec) {
    host.innerHTML =
      '<label>Weight on input 1 <input id="w1" type="range" min="-2" max="2" step="1" value="-1"></label>' +
      '<label>Weight on input 2 <input id="w2" type="range" min="-2" max="2" step="1" value="-1"></label>' +
      '<label>Bias <input id="bias" type="range" min="-2" max="2" step="1" value="-1"></label>' +
      '<p id="lamp-state" class="vector-readout"></p>';
    function sync() {
      var sum = Number(host.querySelector("#w1").value) + Number(host.querySelector("#w2").value) + Number(host.querySelector("#bias").value);
      var on = sum > 0;
      host.querySelector("#lamp-state").textContent = "Sum " + sum + (on ? " · lamp ON" : " · lamp off");
      if (on) enableNext();
      else disableNext();
    }
    ["#w1", "#w2", "#bias"].forEach(function (sel) { host.querySelector(sel).addEventListener("input", sync); });
    sync();
  }

  function mountConv(host, spec) {
    host._conv = { pos: 0, goal: spec.outSide };
    paintConv(host);
  }
  function paintConv(host) {
    var pos = host._conv.pos;
    var cells = "";
    for (var r = 0; r < 4; r++) {
      for (var c = 0; c < 4; c++) {
        var inside = r < 3 && c >= pos && c < pos + 3;
        cells += '<i class="' + (inside ? "on" : "") + '"></i>';
      }
    }
    host.innerHTML = '<div class="conv">' + cells + "</div><p>Window position " + (pos + 1) + " of " + host._conv.goal + " in this row.</p>" +
      (pos + 1 >= host._conv.goal
        ? '<p>You counted ' + host._conv.goal + " spots.</p>"
        : '<button class="primary" data-action="quest" data-q="slide">Slide right</button>');
    if (pos + 1 >= host._conv.goal) enableNext();
  }

  function mountAttend(host, spec, ctx) {
    host._ctx = ctx;
    host._attend = spec;
    host.innerHTML = spec.words.map(function (word, i) {
      var h = Math.round(spec.weights[i] * 80);
      return '<button class="word" data-action="quest" data-q="word" data-i="' + i + '"><b>' + esc(word) + '</b><i style="height:' + h + 'px"></i></button>';
    }).join("");
  }

  function mountMlp(host, spec, ctx) {
    host._ctx = ctx;
    host._mlp = { stage: 0, answers: [2, 0, 8] };
    paintMlp(host);
  }
  function paintMlp(host) {
    var stage = host._mlp.stage;
    var prompts = [
      "h1 = ReLU(2×3 − 4). What is h1?",
      "h2 = ReLU(−3 + 1). What is h2?",
      "Output = 4×h1 + 5×h2. h1 is 2 and h2 is 0. What is the output?"
    ];
    var options = [["2", "6", "−2"], ["0", "−2", "1"], ["8", "10", "2"]];
    host.innerHTML = "<p>" + prompts[stage] + "</p>" + choiceButtons(options[stage].map(function (text, i) {
      return { text: text, ok: text === String(host._mlp.answers[stage]) };
    }), "mlp");
  }

  function mountPaths(host, spec, ctx) {
    host._ctx = ctx;
    host._paths = spec;
    host.innerHTML = spec.options.map(function (opt, i) {
      return '<button class="choice" data-action="quest" data-q="path" data-i="' + i + '"><span>' + esc(opt.text) + "</span></button>";
    }).join("");
  }

  function wrong(button, message, ctx) {
    if (button) button.classList.add("shake");
    note(message, true);
    ctx.ping("wrong");
  }
  function right(message, ctx) {
    note(message, false);
    ctx.ping("correct");
    enableNext();
  }

  function handle(target, ctx) {
    var q = target.dataset.q;
    if (q === "lesson") { beginLesson(target.dataset.id, ctx); return; }
    if (q === "boss") { beginBoss(target.dataset.id, ctx); return; }
    if (!session) return;
    if (q === "next") { advance(ctx); return; }
    if (q === "lamp") {
      var box = target.closest("#quest-widget")._lamp;
      var i = Number(target.dataset.i);
      box.state[i] = box.state[i] ? 0 : 1;
      box.paint();
      return;
    }
    if (q === "grid") {
      var spec = target.closest("#quest-widget")._grid;
      var x = Number(target.dataset.x);
      var y = Number(target.dataset.y);
      if (x === spec.target[0] && y === spec.target[1]) right("That's the landing square.", ctx);
      else wrong(target, "Count from the star. Right first, then up.", ctx);
      return;
    }
    if (q === "slot") {
      var pairs = target.closest("#quest-widget")._pairs;
      pairs.tapped[Number(target.dataset.i)] = true;
      pairs.paint();
      return;
    }
    if (q === "sum" || q === "shape" || q === "tracepick" || q === "aliaspick" || q === "dictpick" || q === "km" || q === "mlp" || q === "pick") {
      var widgetHost = target.closest("#quest-widget");
      var why = "Not that one.";
      if (q === "tracepick") why = widgetHost._trace.spec.whys[Number(target.dataset.choice)];
      if (q === "km") why = target.dataset.ok === "1" ? "Left flag owns (0, 0) and (0, 2). The mean is (0, 1)." : "Average only the dots that joined that flag.";
      if (q === "mlp") why = target.dataset.ok === "1" ? "That matches the arithmetic." : "Run the sum, then ReLU. Negatives become 0.";
      if (q === "aliaspick") why = target.dataset.ok === "1" ? "b and a are one list." : "b = a did not copy. The append hit a too.";
      if (q === "dictpick") why = target.dataset.ok === "1" ? "dog was seen once." : "Read the row for that word, not the number of steps.";
      if (q === "sum") why = target.dataset.ok === "1" ? "Those products add to this." : "Add the products you just revealed. Don't multiply the lists as wholes.";
      if (q === "shape") why = target.dataset.ok === "1" ? "Inner edges match, or they don't." : "Compare A's width with B's height. The answer uses the outer edges.";
      if (q === "pick") why = target.dataset.ok === "1" ? "That's the one that holds up." : "Look at what the picture actually did, not the story that sounds clever.";
      if (target.dataset.ok === "1") {
        if (q === "shape") {
          widgetHost._shapes.round += 1;
          if (widgetHost._shapes.round < widgetHost._shapes.spec.rounds.length) { paintShapes(widgetHost); note("Next pair.", false); return; }
        }
        if (q === "mlp") {
          widgetHost._mlp.stage += 1;
          if (widgetHost._mlp.stage < 3) { paintMlp(widgetHost); return; }
        }
        right(why, ctx);
      } else wrong(target, why, ctx);
      return;
    }
    if (q === "spread") {
      var sp = target.closest("#quest-widget")._spread;
      if (target.dataset.id === sp.answer) right("Those dots sit farther from the middle.", ctx);
      else wrong(target, "That row is a pile on one number.", ctx);
      return;
    }
    if (q === "flip") {
      var coin = target.closest("#quest-widget")._coin;
      coin.flips += 1;
      var heads = Math.random() < 0.5;
      if (heads) coin.heads += 1;
      coin.last = heads ? "Heads" : "Tails";
      paintCoin(target.closest("#quest-widget"));
      return;
    }
    if (q === "marble") {
      if (target.dataset.color !== "red") { wrong(target, "Tap a red one. Rook keeps a red.", ctx); return; }
      var hostM = target.closest("#quest-widget");
      hostM.innerHTML = "<p>2 red and 2 blue are left. Chance the next is red?</p>" + choiceButtons([
        { text: "1/2", ok: true }, { text: "3/5", ok: false }, { text: "2/3", ok: false }
      ], "sum");
      return;
    }
    if (q === "mail") {
      var mailHost = target.closest("#quest-widget");
      var letter = mailHost._mail.letters[Number(target.dataset.i)];
      if (!letter.flagged) { wrong(target, "That one was not flagged.", ctx); return; }
      if (!letter.opened) { letter.opened = true; mailHost._mail.opened += 1; }
      paintMail(mailHost);
      var flagged = mailHost._mail.letters.filter(function (item) { return item.flagged; });
      if (flagged.every(function (item) { return item.opened; })) {
        mailHost.innerHTML += "<p>How many of those flagged letters were ordinary?</p>" + choiceButtons([
          { text: "2", ok: true }, { text: "1", ok: false }, { text: "3", ok: false }
        ], "sum");
      }
      return;
    }
    if (q === "tracestep") {
      var traceHost = target.closest("#quest-widget");
      traceHost._trace.frame += 1;
      paintTrace(traceHost);
      return;
    }
    if (q === "assign") {
      var assignHost = target.closest("#quest-widget");
      assignHost._assign.step += 1;
      paintAssign(assignHost);
      return;
    }
    if (q === "arm") {
      var br = target.closest("#quest-widget")._branch;
      if (target.dataset.id === br.answer) right("7 fails the first test and passes the second.", ctx);
      else wrong(target, "Check the tests from the top. The first true one wins.", ctx);
      return;
    }
    if (q === "cell") {
      var cell = target.closest("#quest-widget")._cell;
      if (Number(target.dataset.r) === cell.pick[0] && Number(target.dataset.c) === cell.pick[1]) right("Row 1, slot 2. That number is 6.", ctx);
      else wrong(target, "Count rows and slots from 0.", ctx);
      return;
    }
    if (q === "append") {
      var aliasHost = target.closest("#quest-widget");
      aliasHost._alias.appended = true;
      paintAlias(aliasHost);
      return;
    }
    if (q === "dictstep") {
      var dictHost = target.closest("#quest-widget");
      var word = dictHost._dict.spec.words[dictHost._dict.i];
      dictHost._dict.counts[word] = (dictHost._dict.counts[word] || 0) + 1;
      dictHost._dict.i += 1;
      paintDict(dictHost);
      return;
    }
    if (q === "knn") {
      var knn = target.closest("#quest-widget")._knn;
      if (Number(target.dataset.i) === knn.nearest) right("Distance 1. The others are farther. k = 1 votes " + knn.points[knn.nearest].label + ".", ctx);
      else wrong(target, "Count the steps from (0, 0). Closer means fewer steps.", ctx);
      return;
    }
    if (q === "split") {
      if (target.dataset.id === "metal") right("The metal group is pure: all recycled. Dirty still mixes plastic.", ctx);
      else wrong(target, "Dirty vs clean leaves metal on both sides. The groups stay mixed.", ctx);
      return;
    }
    if (q === "kmstep") {
      var kmHost = target.closest("#quest-widget");
      kmHost._km.stepped = true;
      paintKM(kmHost);
      return;
    }
    if (q === "slide") {
      var convHost = target.closest("#quest-widget");
      convHost._conv.pos += 1;
      paintConv(convHost);
      return;
    }
    if (q === "word") {
      var att = target.closest("#quest-widget")._attend;
      if (Number(target.dataset.i) === att.best) right("Highest bar. That word gets the most weight.", ctx);
      else wrong(target, "Look at the bar heights. Taller means more weight.", ctx);
      return;
    }
    if (q === "path") {
      var paths = target.closest("#quest-widget")._paths;
      var opt = paths.options[Number(target.dataset.i)];
      if (opt.ok) right(opt.note, ctx);
      else wrong(target, opt.note, ctx);
      return;
    }
    if (q === "check") answerCheck(Number(target.dataset.choice), target, ctx);
    if (q === "boss-pick") answerBoss(Number(target.dataset.choice), target, ctx);
  }

  function answerCheck(index, button, ctx) {
    var lesson = currentLesson().lesson;
    var check = lesson.checks[session.checkIndex];
    var ok = index === check.answer;
    if (!session.attempted[session.checkIndex]) {
      session.attempted[session.checkIndex] = true;
      if (!ok) session.misses += 1;
      if (Date.now() - session.checkShown > 25000) session.slow = true;
    }
    if (ok) {
      note(check.whys[index], false);
      ctx.ping("correct");
      enableNext();
    } else {
      wrong(button, check.whys[index], ctx);
    }
  }

  function answerBoss(index, button, ctx) {
    if (session.locked) return;
    var question = session.questions[session.index];
    var ok = index === question.answer;
    session.locked = true;
    if (ok) session.correct += 1;
    note(question.explanations[index], !ok);
    ctx.ping(ok ? "correct" : "wrong");
    button.classList.add(ok ? "good" : "bad");
    enableNext();
  }

  function advance(ctx) {
    if (session.kind === "boss") { advanceBoss(ctx); return; }
    var lesson = currentLesson().lesson;
    if (session.phase === "hook") {
      session.phase = "play";
      session.playIndex = 0;
      session.solved = false;
    } else if (session.phase === "play") {
      if (!session.solved) return;
      if (session.playIndex + 1 < lesson.plays.length) {
        session.playIndex += 1;
        session.solved = false;
      } else {
        session.phase = "check";
        session.checkIndex = 0;
        session.solved = false;
        session.checkShown = Date.now();
      }
    } else if (session.phase === "check") {
      if (!session.solved) return;
      if (session.checkIndex + 1 < lesson.checks.length) {
        session.checkIndex += 1;
        session.solved = false;
        session.checkShown = Date.now();
      } else {
        grantLesson(ctx);
        session.phase = "scene";
        session.solved = true;
      }
    } else if (session.phase === "scene") {
      ctx.enterMap();
      return;
    }
    ctx.enterPlay();
  }

  function mountBoss(host, ctx) {
    var region = regionById(session.regionId);
    if (session.phase === "done") {
      var passed = session.correct >= region.bossNeed;
      host.innerHTML = '<article class="play-card card"><h1>' + (passed ? "Shore cleared" : "Not yet") + "</h1>" +
        "<p class=\"hook\">" + session.correct + " / " + session.questions.length + ". Rook needs " + region.bossNeed + ".</p>" +
        (passed ? "<p>" + esc(region.rewardLine) + "</p>" + robotSVG(ensure(ctx.player).parts) : "<p>The exam stays shut. Replay it. The questions will change.</p>") +
        '<button class="primary" data-action="quest" data-q="next">Back to the map</button></article>';
      return;
    }
    var question = session.questions[session.index];
    host.innerHTML = '<article class="play-card card"><p class="kicker">' + esc(region.bossTitle) + " · " + (session.index + 1) + " / " + session.questions.length + "</p>" +
      "<h1>Boss check</h1><p class=\"hook\">" + esc(question.stem) + "</p>" +
      (question.code ? "<pre class=\"code\">" + esc(question.code) + "</pre>" : "") +
      '<div class="choices">' + question.choices.map(function (choice, i) {
        return '<button class="choice" data-action="quest" data-q="boss-pick" data-choice="' + i + '"><span class="key">' + (i + 1) + "</span><span>" + esc(choice) + "</span></button>";
      }).join("") + "</div><p id=\"quest-note\" class=\"quiet\"></p>" +
      '<button class="primary" id="quest-next" data-action="quest" data-q="next" disabled hidden>' +
        (session.index + 1 === session.questions.length ? "See the score" : "Next") + "</button></article>";
  }

  function advanceBoss(ctx) {
    var region = regionById(session.regionId);
    if (session.phase === "done") { ctx.enterMap(); return; }
    if (!session.locked) return;
    if (session.index + 1 < session.questions.length) {
      session.index += 1;
      session.locked = false;
      ctx.enterPlay();
      return;
    }
    var passed = session.correct >= region.bossNeed;
    var q = ensure(ctx.player);
    var prev = q.bosses[region.id] || { tries: 0, cleared: false, xpGranted: 0 };
    prev.tries = (prev.tries || 0) + 1;
    if (passed) {
      prev.cleared = true;
      if (q.parts.indexOf(region.reward) === -1) q.parts.push(region.reward);
      var grant = session.correct === session.questions.length ? 50 : 35;
      var delta = Math.max(0, grant - (prev.xpGranted || 0));
      prev.xpGranted = (prev.xpGranted || 0) + delta;
      if (delta) ctx.addXP(delta);
      ctx.ping("win");
    } else ctx.ping("wrong");
    q.bosses[region.id] = prev;
    ctx.save();
    session.phase = "done";
    ctx.enterPlay();
  }

  function key(e, ctx) {
    if (!session) return false;
    if (e.key >= "1" && e.key <= "4") {
      var btn = document.querySelector('#quest-root [data-choice="' + (Number(e.key) - 1) + '"]');
      if (btn && !btn.disabled) { btn.click(); return true; }
    }
    if (e.key === "Enter") {
      var next = document.getElementById("quest-next");
      if (next && !next.disabled) { next.click(); return true; }
    }
    return false;
  }

  function verify() {
    if (!REGIONS || REGIONS.length !== 6) throw new Error("need 6 regions");
    var counts = { math: 10, coding: 10, supervised: 6, unsupervised: 6, deep: 6, ethics: 6 };
    var ids = {};
    REGIONS.forEach(function (region) {
      if (region.lessons.length < (counts[region.id] || 5)) throw new Error(region.id + " short");
      if (region.lessons.length !== counts[region.id]) throw new Error(region.id + " count");
      region.lessons.forEach(function (lesson) {
        if (ids[lesson.id]) throw new Error("dup " + lesson.id);
        ids[lesson.id] = true;
        if (!lesson.hook || lesson.hook.length < 1 || lesson.hook.length > 3) throw new Error(lesson.id + " hook");
        lesson.hook.forEach(function (line) {
          if (line.length > 180) throw new Error(lesson.id + " hook long");
        });
        if (!lesson.plays || !lesson.plays.length) throw new Error(lesson.id + " play");
        if (!lesson.checks || lesson.checks.length < 2 || lesson.checks.length > 3) throw new Error(lesson.id + " checks");
        lesson.checks.forEach(function (check, n) {
          if (check.choices.length < 3 || check.whys.length !== check.choices.length) throw new Error(lesson.id + " why " + n);
          if (check.answer < 0 || check.answer >= check.choices.length) throw new Error(lesson.id + " answer");
          if (check.calc) {
            var got = evalCalc(check.calc);
            if (got !== check.choices[check.answer]) throw new Error(lesson.id + " calc " + got + " vs " + check.choices[check.answer]);
          }
        });
        lesson.plays.forEach(function (play) {
          if (play.type === "trace") {
            play.frames.forEach(function (frame) {
              if (frame.line < 0 || frame.line >= play.code.length) throw new Error(lesson.id + " frame");
            });
            if (play.whys.length !== play.choices.length) throw new Error(lesson.id + " trace why");
          }
          if (play.type === "shapes") {
            play.rounds.forEach(function (round) {
              if (shapeOf(round.a, round.b) !== round.choices[round.answer] && !(shapeOf(round.a, round.b) === "no" && round.choices[round.answer] === "no")) {
                if (shapeOf(round.a, round.b) !== round.choices[round.answer]) throw new Error(lesson.id + " shape " + shapeOf(round.a, round.b));
              }
            });
          }
          if (play.type === "pairs") {
            var total = dot(play.a, play.b);
            if (typeof total !== "number") throw new Error(lesson.id + " pairs");
          }
        });
        if (!lesson.scene || lesson.scene.length > 220) throw new Error(lesson.id + " scene");
      });
    });
    if (Math.abs(softmax([0, 0])[0] - 0.5) > 1e-9) throw new Error("softmax");
    if (convOut(28, 5, 0, 1) !== 24) throw new Error("conv");
    if (dot([2, -1, 4], [1, 2, 0]) !== 0) throw new Error("dot");
    return Object.keys(ids).length;
  }

  root.JAIO = root.JAIO || {};
  root.JAIO.quest = {
    mountMap: mountMap,
    mountPlay: mountPlay,
    handle: handle,
    key: key,
    verify: verify,
    regions: REGIONS
  };
  if (typeof module !== "undefined" && module.exports) module.exports = root.JAIO.quest;
})(typeof globalThis !== "undefined" ? globalThis : this);
