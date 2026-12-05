/* All progress lives in localStorage. Export writes a JSON backup. */
(function (root) {
  var KEY = "jaio.prep.v1";

  function uid() {
    return "p_" + Math.random().toString(36).slice(2, 10);
  }

  function blankStats() {
    return { answered: 0, correct: 0, goldCorrect: 0, byModule: {}, byTag: {} };
  }

  function makePlayer(name, emoji) {
    return {
      id: uid(),
      name: name,
      emoji: emoji,
      createdAt: Date.now(),
      xp: 0,
      badges: [],
      stats: blankStats(),
      mistakes: {},
      streak: { count: 0, lastDay: null },
      bestMock: null,
      mockHistory: [],
      daily: {},
      duelWins: 0,
      seen: {}
    };
  }

  function blank() {
    var a = makePlayer("Player 1", "🧪");
    var b = makePlayer("Player 2", "🦊");
    return {
      version: 1,
      settings: { theme: "dark", muted: false, activePlayerId: a.id },
      players: [a, b],
      mocks: {},
      duel: null
    };
  }

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return blank();
      var data = JSON.parse(raw);
      if (!data || data.version !== 1 || !Array.isArray(data.players) || !data.players.length) return blank();
      data.settings = data.settings || {};
      if (!data.settings.theme) data.settings.theme = "dark";
      if (!data.settings.activePlayerId) data.settings.activePlayerId = data.players[0].id;
      data.mocks = data.mocks || {};
      data.duel = data.duel || null;
      data.players.forEach(function (pl) {
        pl.stats = pl.stats || { answered: 0, correct: 0, goldCorrect: 0, byModule: {}, byTag: {} };
        pl.stats.byModule = pl.stats.byModule || {};
        pl.stats.byTag = pl.stats.byTag || {};
        pl.mistakes = pl.mistakes || {};
        pl.streak = pl.streak || { count: 0, lastDay: null };
        pl.badges = pl.badges || [];
        pl.seen = pl.seen || {};
        pl.daily = pl.daily || {};
        pl.mockHistory = pl.mockHistory || [];
        pl.xp = pl.xp || 0;
        pl.duelWins = pl.duelWins || 0;
        pl.quest = pl.quest || { lessons: {}, bosses: {}, parts: [] };
        pl.quest.lessons = pl.quest.lessons || {};
        pl.quest.bosses = pl.quest.bosses || {};
        pl.quest.parts = pl.quest.parts || [];
      });
      return data;
    } catch (err) {
      return blank();
    }
  }

  function save(state) {
    localStorage.setItem(KEY, JSON.stringify(state));
  }

  function active(state) {
    var id = state.settings.activePlayerId;
    for (var i = 0; i < state.players.length; i++) {
      if (state.players[i].id === id) return state.players[i];
    }
    state.settings.activePlayerId = state.players[0].id;
    return state.players[0];
  }

  function sanitizeName(name) {
    var clean = String(name || "").replace(/[<>&]/g, "").trim();
    if (!clean) return "";
    return clean.slice(0, 18);
  }

  var api = {
    KEY: KEY,
    load: load,
    save: save,
    active: active,
    makePlayer: makePlayer,
    blank: blank,
    sanitizeName: sanitizeName
  };

  root.JAIO = root.JAIO || {};
  root.JAIO.store = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
