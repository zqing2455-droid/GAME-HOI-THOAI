/* AM-THANH.JS — đọc câu tiếng Trung (Web Speech) + tiếng đúng/sai (Web Audio). Không cần mp3. */
window.AmThanh = (function () {
  let ctx = null;
  function boiCanh() {
    if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) ctx = new AC(); }
    if (ctx && ctx.state === "suspended") ctx.resume();
    return ctx;
  }
  function tieng(dung) {
    const c = boiCanh(); if (!c) return;
    const t0 = c.currentTime, notes = dung ? [660, 880] : [220, 180];
    notes.forEach((f, i) => {
      const o = c.createOscillator(), g = c.createGain();
      o.type = dung ? "sine" : "triangle"; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t0 + i * 0.12);
      g.gain.exponentialRampToValueAtTime(0.25, t0 + i * 0.12 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + i * 0.12 + 0.22);
      o.connect(g).connect(c.destination); o.start(t0 + i * 0.12); o.stop(t0 + i * 0.12 + 0.25);
    });
  }
  function xu() {
    const c = boiCanh(); if (!c) return;
    const t0 = c.currentTime;
    [523, 659, 784, 1047].forEach((f, i) => {
      const o = c.createOscillator(), g = c.createGain(); o.type = "sine"; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t0 + i * .09); g.gain.exponentialRampToValueAtTime(0.2, t0 + i * .09 + .02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + i * .09 + .3);
      o.connect(g).connect(c.destination); o.start(t0 + i * .09); o.stop(t0 + i * .09 + .32);
    });
  }
  function docCau(han) {
    if (!("speechSynthesis" in window)) return false;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(han); u.lang = "zh-CN"; u.rate = 0.85;
      const giong = window.speechSynthesis.getVoices().find(v => /^zh([-_]CN)?/i.test(v.lang));
      if (giong) u.voice = giong;
      window.speechSynthesis.speak(u); return true;
    } catch (e) { return false; }
  }
  if ("speechSynthesis" in window) window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();
  return { tieng, xu, docCau };
})();
