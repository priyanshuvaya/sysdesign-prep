/**
 * User progress for SysDesign (localStorage — same origin only).
 * Key: sysdesign-user-progress
 * Shape: { [problemId]: { done?, lastSection?, lastIndex?, sectionCount?, updatedAt? } }
 * sectionCount = ids.length from the guide (source of truth for progress %).
 */
(function () {
  var KEY = 'sysdesign-user-progress';

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return {};
      var o = JSON.parse(raw);
      return typeof o === 'object' && o !== null ? o : {};
    } catch (e) {
      return {};
    }
  }

  function save(data) {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch (e) {
      /* quota / private mode */
    }
  }

  function get(problemId) {
    var all = load();
    var p = all[problemId];
    if (!p || typeof p !== 'object') return { done: false, sectionCount: 0 };
    return {
      done: !!p.done,
      lastSection: p.lastSection || null,
      lastIndex: typeof p.lastIndex === 'number' ? p.lastIndex : -1,
      sectionCount: typeof p.sectionCount === 'number' && p.sectionCount > 0 ? p.sectionCount : 0,
      updatedAt: p.updatedAt || 0,
    };
  }

  /** Toggle or set "I've finished this problem" (user-controlled). */
  function setDone(problemId, done) {
    var all = load();
    var cur = all[problemId] || {};
    cur.done = !!done;
    cur.updatedAt = Date.now();
    all[problemId] = cur;
    save(all);
  }

  /**
   * Call from each problem page's go(id) after switching sections.
   * @param problemId — e.g. 'news-feed'
   * @param sectionId — current section id
   * @param ids — optional ordered IDS array; if provided, lastIndex is computed for progress %
   */
  function setLastSection(problemId, sectionId, ids) {
    var all = load();
    var cur = all[problemId] || {};
    cur.lastSection = sectionId;
    cur.updatedAt = Date.now();
    if (Array.isArray(ids) && ids.length) {
      var i = ids.indexOf(sectionId);
      cur.lastIndex = i >= 0 ? i : (typeof cur.lastIndex === 'number' ? cur.lastIndex : -1);
      cur.sectionCount = ids.length;
    }
    all[problemId] = cur;
    save(all);
  }

  function countDone(problemList) {
    var all = load();
    var n = 0;
    (problemList || []).forEach(function (p) {
      if (all[p.id] && all[p.id].done) n++;
    });
    return n;
  }

  window.SysDesignProgress = {
    KEY: KEY,
    load: load,
    get: get,
    setDone: setDone,
    setLastSection: setLastSection,
    countDone: countDone,
  };
})();
