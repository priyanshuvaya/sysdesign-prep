/**
 * Mobile chapter navigation for study guides: opens/closes fixed sidebar drawer.
 * Expects #guide-nav-toggle, #guide-nav-backdrop, #guide-aside (sidebar with .nb buttons).
 */
(function () {
  function closeNav() {
    document.body.classList.remove('guide-nav-open');
    var t = document.getElementById('guide-nav-toggle');
    var bd = document.getElementById('guide-nav-backdrop');
    if (t) {
      t.setAttribute('aria-expanded', 'false');
    }
    if (bd) {
      bd.setAttribute('aria-hidden', 'true');
    }
  }

  function openNav() {
    document.body.classList.add('guide-nav-open');
    var t = document.getElementById('guide-nav-toggle');
    var bd = document.getElementById('guide-nav-backdrop');
    if (t) {
      t.setAttribute('aria-expanded', 'true');
    }
    if (bd) {
      bd.setAttribute('aria-hidden', 'false');
    }
  }

  function init() {
    var toggle = document.getElementById('guide-nav-toggle');
    var backdrop = document.getElementById('guide-nav-backdrop');
    var aside = document.getElementById('guide-aside');
    if (!toggle || !aside) return;

    toggle.addEventListener('click', function (e) {
      e.preventDefault();
      if (document.body.classList.contains('guide-nav-open')) {
        closeNav();
      } else {
        openNav();
      }
    });

    if (backdrop) {
      backdrop.addEventListener('click', closeNav);
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeNav();
    });

    aside.addEventListener('click', function (e) {
      if (e.target.closest('.nb')) closeNav();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
