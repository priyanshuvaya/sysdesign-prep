// ─── SHARED AUDIO PLAYER ENGINE ────────────────────────────
// Include this file in every problem page.
// Usage: each section needs:
//   - a player with id="player-{id}"
//   - play button with id="pi-{id}" (svg inside)
//   - status text id="ps-{id}"
//   - progress fill id="pf-{id}"
//   - time label id="tl-{id}"
//   - speed button id="sb-{id}"
// And a global SCRIPTS object mapping id → text string (assign window.SCRIPTS = SCRIPTS
// if you use const SCRIPTS — const does not create window.SCRIPTS).
// IDS are passed to AudioPlayer.init(ids); do not rely on window.IDS.
// ────────────────────────────────────────────────────────────

(function() {
  const state = {}, spd = {}, tmr = {}, utt = {};
  /** Section ids from AudioPlayer.init — avoids relying on window.IDS (const IDS is not on window). */
  let registeredSectionIds = [];

  function init(ids) {
    registeredSectionIds = Array.isArray(ids) ? ids.slice() : [];
    ids.forEach(id => { state[id] = 'stopped'; spd[id] = 1; });
  }

  /** Narration text for a section; only strings (walkthrough uses per-step audio, not the main player). */
  function getScriptText(id) {
    const raw = typeof window !== 'undefined' && window.SCRIPTS ? window.SCRIPTS[id] : undefined;
    return typeof raw === 'string' ? raw : '';
  }

  function wc(id) { return getScriptText(id).split(/\s+/).filter(Boolean).length; }
  function dur(id) { return Math.round(wc(id) / 140 * 60 / spd[id]); }

  function setStatus(id, t) {
    const e = document.getElementById('ps-' + id); if (e) e.textContent = t;
  }

  function setIcon(id, playing) {
    const e = document.getElementById('pi-' + id); if (!e) return;
    e.innerHTML = playing
      ? '<rect x="3" y="2" width="4" height="12"/><rect x="9" y="2" width="4" height="12"/>'
      : '<polygon points="4,2 14,8 4,14"/>';
  }

  function tick(id, e0) {
    clearInterval(tmr[id]);
    let e = e0 || 0;
    const tot = dur(id);
    tmr[id] = setInterval(() => {
      e++;
      const pf = document.getElementById('pf-' + id);
      if (pf) pf.style.width = Math.min(100, e / tot * 100) + '%';
      const tl = document.getElementById('tl-' + id);
      if (tl) { const m = Math.floor(e / 60), s = e % 60; tl.textContent = m + ':' + (s < 10 ? '0' : '') + s; }
      if (e >= tot) clearInterval(tmr[id]);
    }, 1000);
  }

  function stopTmr(id) { clearInterval(tmr[id]); }

  function togglePlay(id) {
    if (!('speechSynthesis' in window)) { setStatus(id, 'Audio not supported in this browser'); return; }
    if (state[id] === 'playing') {
      speechSynthesis.pause(); state[id] = 'paused';
      setIcon(id, false); setStatus(id, 'Paused'); stopTmr(id);
    } else if (state[id] === 'paused') {
      speechSynthesis.resume(); state[id] = 'playing';
      setIcon(id, true); setStatus(id, 'Playing...'); tick(id);
    } else {
      startSpeech(id);
    }
  }

  function startSpeech(id) {
    speechSynthesis.cancel();
    registeredSectionIds.forEach(s => {
      if (s !== id && state[s] !== 'stopped') {
        state[s] = 'stopped'; setIcon(s, false);
        setStatus(s, 'Press play to listen'); stopTmr(s);
      }
    });
    const u = new SpeechSynthesisUtterance(getScriptText(id));
    u.rate = spd[id]; u.pitch = 1; u.volume = 1;
    const vs = speechSynthesis.getVoices();
    const v = vs.find(v => v.lang === 'en-US' && v.name.includes('Google'))
            || vs.find(v => v.lang === 'en-US')
            || vs.find(v => v.lang.startsWith('en'));
    if (v) u.voice = v;
    u.onstart = () => { state[id] = 'playing'; setIcon(id, true); setStatus(id, 'Playing...'); tick(id); };
    u.onend   = () => {
      state[id] = 'stopped'; setIcon(id, false); setStatus(id, 'Finished'); stopTmr(id);
      const pf = document.getElementById('pf-' + id); if (pf) pf.style.width = '100%';
    };
    u.onerror = ev => { if (ev.error === 'interrupted') return; state[id] = 'stopped'; setIcon(id, false); stopTmr(id); };
    utt[id] = u; speechSynthesis.speak(u);
  }

  function stopAudio(id) {
    speechSynthesis.cancel(); state[id] = 'stopped';
    setIcon(id, false); setStatus(id, 'Press play to listen'); stopTmr(id);
    const pf = document.getElementById('pf-' + id); if (pf) pf.style.width = '0%';
    const tl = document.getElementById('tl-' + id); if (tl) tl.textContent = '0:00';
  }

  function cycleSpeed(id) {
    const opts = [0.8, 1, 1.25, 1.5, 2];
    const i = opts.indexOf(spd[id]);
    spd[id] = opts[(i + 1) % opts.length];
    const btn = document.getElementById('sb-' + id);
    if (btn) { btn.textContent = spd[id] + '\u00d7'; btn.classList.toggle('on', spd[id] !== 1); }
    if (state[id] === 'playing') { speechSynthesis.cancel(); startSpeech(id); }
  }

  function seek(e, id) {
    const rect = e.currentTarget.getBoundingClientRect();
    const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const tot = dur(id), tgt = Math.floor(pct * tot);
    const words = getScriptText(id).split(/\s+/);
    const wi = Math.floor(pct * words.length);
    const partial = words.slice(wi).join(' ');
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(partial);
    u.rate = spd[id]; u.pitch = 1; u.volume = 1;
    const vs = speechSynthesis.getVoices();
    const v = vs.find(v => v.lang === 'en-US') || vs.find(v => v.lang.startsWith('en'));
    if (v) u.voice = v;
    u.onstart = () => { state[id] = 'playing'; setIcon(id, true); setStatus(id, 'Playing...'); tick(id, tgt); };
    u.onend   = () => { state[id] = 'stopped'; setIcon(id, false); setStatus(id, 'Finished'); stopTmr(id); };
    u.onerror = ev => { if (ev.error === 'interrupted') return; state[id] = 'stopped'; setIcon(id, false); stopTmr(id); };
    utt[id] = u; speechSynthesis.speak(u);
    const pf = document.getElementById('pf-' + id); if (pf) pf.style.width = (pct * 100) + '%';
  }

  // expose globally
  window.AudioPlayer = { init, togglePlay, stopAudio, cycleSpeed, seek, startSpeech };
  window.togglePlay  = togglePlay;
  window.stopAudio   = stopAudio;
  window.cycleSpeed  = cycleSpeed;
  window.seek        = seek;

  speechSynthesis.onvoiceschanged = () => {};
})();
