/* Innosup Co., Ltd. — site behaviour: language switch (KR/EN), theme switch, mobile nav. */
(function () {
  'use strict';

  var I18N = window.INNOSUP_I18N || { ko: {}, en: {} };
  var LANG_KEY = 'innosup.lang';
  var THEME_KEY = 'innosup.theme';
  var root = document.documentElement;
  var lang = 'ko';

  function store(key, value) {
    try { localStorage.setItem(key, value); } catch (e) { /* storage may be blocked */ }
  }
  function read(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }
  function has(dict, key) {
    return Object.prototype.hasOwnProperty.call(dict, key);
  }

  /* ---------- Language ---------- */
  function initialLang() {
    try {
      var q = new URLSearchParams(location.search).get('lang');
      if (q === 'en' || q === 'ko') return q;
    } catch (e) { /* ignore */ }
    var saved = read(LANG_KEY);
    if (saved === 'en' || saved === 'ko') return saved;
    return 'ko';
  }

  function syncDynamicLabels() {
    var dict = I18N[lang] || {};
    var themeBtn = document.getElementById('theme-toggle');
    if (themeBtn) {
      themeBtn.setAttribute('aria-label',
        dict[root.dataset.theme === 'dark' ? 'theme.to_light' : 'theme.to_dark'] || '');
    }
    var navBtn = document.getElementById('nav-toggle');
    if (navBtn) {
      navBtn.setAttribute('aria-label',
        dict[navBtn.getAttribute('aria-expanded') === 'true' ? 'nav.menu_close' : 'nav.menu_open'] || '');
    }
  }

  function applyLang(next) {
    lang = (next === 'en') ? 'en' : 'ko';
    var dict = I18N[lang] || {};
    root.lang = lang;

    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var key = el.getAttribute('data-i18n');
      if (has(dict, key)) el.textContent = dict[key];
    });
    document.querySelectorAll('[data-i18n-html]').forEach(function (el) {
      var key = el.getAttribute('data-i18n-html');
      if (has(dict, key)) el.innerHTML = dict[key];
    });
    document.querySelectorAll('[data-i18n-attr]').forEach(function (el) {
      el.getAttribute('data-i18n-attr').split(';').forEach(function (pair) {
        var parts = pair.split(':');
        var attr = parts[0] && parts[0].trim();
        var key = parts[1] && parts[1].trim();
        if (attr && key && has(dict, key)) el.setAttribute(attr, dict[key]);
      });
    });

    document.querySelectorAll('.lang-switch button').forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-lang') === lang ? 'true' : 'false');
    });

    syncDynamicLabels();
  }

  /* ---------- Theme ---------- */
  function applyTheme(theme, persist) {
    root.dataset.theme = (theme === 'dark') ? 'dark' : 'light';
    if (persist) store(THEME_KEY, root.dataset.theme);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', root.dataset.theme === 'dark' ? '#06120e' : '#f5faf7');
    syncDynamicLabels();
  }

  function initThemeToggle() {
    var btn = document.getElementById('theme-toggle');
    if (!btn) return;
    btn.addEventListener('click', function () {
      applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark', true);
    });
  }

  /* ---------- Mobile navigation ---------- */
  function initNav() {
    var toggle = document.getElementById('nav-toggle');
    var nav = document.getElementById('site-nav');
    if (!toggle || !nav) return;

    function setOpen(open) {
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      nav.classList.toggle('open', open);
      syncDynamicLabels();
    }

    toggle.addEventListener('click', function (e) {
      e.stopPropagation();
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('a')) setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        toggle.focus();
      }
    });
    document.addEventListener('click', function (e) {
      if (toggle.getAttribute('aria-expanded') !== 'true') return;
      if (!nav.contains(e.target) && !toggle.contains(e.target)) setOpen(false);
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 900 && toggle.getAttribute('aria-expanded') === 'true') setOpen(false);
    });
  }

  /* ---------- Language switch ---------- */
  function initLangSwitch() {
    document.querySelectorAll('.lang-switch button').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var next = btn.getAttribute('data-lang') === 'en' ? 'en' : 'ko';
        store(LANG_KEY, next);
        applyLang(next);
        try {
          var url = new URL(location.href);
          if (next === 'en') url.searchParams.set('lang', 'en');
          else url.searchParams.delete('lang');
          history.replaceState(null, '', url.pathname + url.search + url.hash);
        } catch (e) { /* ignore */ }
      });
    });
  }

  /* ---------- Boot ---------- */
  applyTheme(root.dataset.theme, false);
  initThemeToggle();
  initNav();
  initLangSwitch();
  applyLang(initialLang());
})();
