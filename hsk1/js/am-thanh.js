/* ============================================================
   AM-THANH.JS — đọc câu tiếng Trung (Web Speech) + tiếng đúng/sai (Web Audio)
   ------------------------------------------------------------
   Không cần tệp mp3. Muốn dùng ghi âm thật: thay hàm docCau()
   bằng new Audio("am/<id>.mp3").play().
   ============================================================ */

window.AmThanh = (function () {
  let ctx = null;
  function boiCanh() {
    if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) ctx = new AC(); }
    if (ctx && ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  /* Tiếng "ting" ngắn: dung=true cao và sáng, false trầm và ngắn */
  function tieng(dung) {
    const c = boiCanh(); if (!c) return;
    const t0 = c.currentTime;
    const notes = dung ? [660, 880] : [220, 180];
    notes.forEach((f, i) => {
      const o = c.createOscillator(), g = c.createGain();
      o.type = dung ? "sine" : "triangle";
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t0 + i * 0.12);
      g.gain.exponentialRampToValueAtTime(0.25, t0 + i * 0.12 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + i * 0.12 + 0.22);
      o.connect(g).connect(c.destination);
      o.start(t0 + i * 0.12); o.stop(t0 + i * 0.12 + 0.25);
    });
  }

  /* Đọc câu bằng giọng máy tiếng Trung (nếu máy có) */
  function docCau(han) {
    if (!("speechSynthesis" in window)) return false;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(han);
      u.lang = "zh-CN";
      u.rate = 0.85;
      const giong = window.speechSynthesis.getVoices().find(v => /^zh([-_]CN)?/i.test(v.lang));
      if (giong) u.voice = giong;
      window.speechSynthesis.speak(u);
      return true;
    } catch (e) { return false; }
  }

  /* một số trình duyệt chỉ tải danh sách giọng sau sự kiện này */
  if ("speechSynthesis" in window) window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();

  return { tieng, docCau };
})();
