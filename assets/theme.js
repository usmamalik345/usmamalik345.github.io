(function () {
  var root = document.documentElement;
  var key = 'om-theme';
  var media = window.matchMedia ? window.matchMedia('(prefers-color-scheme: light)') : null;
  var unsaved = false;
  var current;

  function stored() {
    var t = null;
    try {
      t = localStorage.getItem(key);
    } catch (e) {
      if (unsaved) return current;
    }
    if (unsaved && current) return current;
    if (t === 'light' || t === 'dark') return t;
    return media && media.matches ? 'light' : 'dark';
  }

  function meta(name, value) {
    var m = document.querySelector('meta[name="' + name + '"]');
    if (!m) {
      m = document.createElement('meta');
      m.setAttribute('name', name);
      document.head.appendChild(m);
    }
    m.setAttribute('content', value);
  }

  function label() {
    var b = document.getElementById('theme-btn');
    if (b) b.setAttribute('aria-label', current === 'light' ? 'Switch to dark theme' : 'Switch to light theme');
  }

  function apply(t) {
    current = t;
    root.setAttribute('data-theme', t);
    root.style.colorScheme = t;
    meta('theme-color', t === 'light' ? '#f6f7f9' : '#0b0d12');
    meta('color-scheme', t);
    label();
  }

  function sync() { apply(stored()); }
  sync();

  function bind() {
    label();
    var b = document.getElementById('theme-btn');
    if (!b) return;
    b.addEventListener('click', function () {
      var next = current === 'light' ? 'dark' : 'light';
      apply(next);
      try {
        localStorage.setItem(key, next);
        unsaved = false;
      } catch (e) {
        unsaved = true;
      }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bind);
  else bind();

  window.addEventListener('storage', function (e) {
    if (e.key === key || e.key === null) {
      unsaved = false;
      if (e.key === key && (e.newValue === 'light' || e.newValue === 'dark')) apply(e.newValue);
      else sync();
    }
  });
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) sync();
  });
  function systemChanged() { sync(); }
  if (media) {
    if (media.addEventListener) media.addEventListener('change', systemChanged);
    else if (media.addListener) media.addListener(systemChanged);
  }
})();
