/* Short tones from the Web Audio API. No audio files, so the app stays offline. */
(function (root) {
  var ctx = null;

  function context() {
    var AC = root.AudioContext || root.webkitAudioContext;
    if (!AC) return null;
    if (!ctx) ctx = new AC();
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  function tone(freq, when, dur, type, gain) {
    var audio = context();
    if (!audio) return;
    var osc = audio.createOscillator();
    var amp = audio.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, when);
    amp.gain.setValueAtTime(0.0001, when);
    amp.gain.exponentialRampToValueAtTime(gain || 0.05, when + 0.02);
    amp.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    osc.connect(amp);
    amp.connect(audio.destination);
    osc.start(when);
    osc.stop(when + dur + 0.02);
  }

  function play(kind, muted) {
    if (muted) return;
    var audio = context();
    if (!audio) return;
    var t = audio.currentTime;
    if (kind === "correct") {
      tone(523.25, t, 0.09, "sine", 0.04);
      tone(659.25, t + 0.08, 0.12, "sine", 0.04);
    } else if (kind === "wrong") {
      tone(196, t, 0.12, "triangle", 0.03);
      tone(155, t + 0.07, 0.14, "triangle", 0.025);
    } else if (kind === "skip") {
      tone(392, t, 0.07, "sine", 0.025);
    } else if (kind === "badge") {
      tone(523.25, t, 0.1, "sine", 0.04);
      tone(659.25, t + 0.09, 0.1, "sine", 0.04);
      tone(783.99, t + 0.18, 0.16, "sine", 0.045);
    } else if (kind === "win") {
      tone(392, t, 0.1, "sine", 0.04);
      tone(523.25, t + 0.1, 0.1, "sine", 0.04);
      tone(659.25, t + 0.2, 0.18, "sine", 0.05);
    }
  }

  function unlock() {
    context();
  }

  var api = { play: play, unlock: unlock };
  root.JAIO = root.JAIO || {};
  root.JAIO.audio = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
