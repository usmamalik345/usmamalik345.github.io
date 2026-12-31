/* Shared navigation for osamamalik.me: mobile menu on every page, Services dropdown,
   back links on inner pages, and a Services list at the end of each page. */
(function () {
  var d = document;
  var path = location.pathname.replace(/index\.html$/, '');

  var SERVICES = [
    ['/hire/', 'AI agent engineer', 'The main hire page: what I build, proof and time zones.'],
    ['/hire/ai-agent-development-services/', 'AI agent development services', 'Custom AI agents for business, from support agents to voice, with evals and guards.'],
    ['/hire/multi-agent-system-developer/', 'Multi agent system developer', 'Router, narrow agents and a guard, tested as one graph.'],
    ['/hire/mcp-server-developer/', 'MCP server developer', 'Safe tool access for AI agents, with policy and audit.'],
    ['/hire/langgraph-developer/', 'LangGraph developer', 'Agents with LangGraph and LangChain, with guards and evals.'],
    ['/hire/voice-ai-developer/', 'Voice AI developer', 'Voice agents on Pipecat and LiveKit.'],
    ['/hire/rag-developer/', 'RAG developer', 'Retrieval over your own data, with cited answers.'],
    ['/hire/full-stack-developer/', 'Full stack developer', 'Python, Node.js, Angular, React and AWS.']
  ];
  var MENU = [
    ['/', 'Home'],
    ['/#work', 'Work'],
    ['/projects/', 'Projects'],
    ['/blog/', 'Blog'],
    ['/hire/', 'Services'],
    ['/open-source.html', 'Open source'],
    ['/about/', 'About'],
    ['/#contact', 'Contact']
  ];
  var CHEV = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
  var BURGER = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
  var CLOSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';

  function el(html) { var t = d.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function isCurrent(href) { return href === path || (href !== '/' && href === path + '/'); }

  function serviceItems(cls) {
    return SERVICES.map(function (s) {
      return '<li><a href="' + s[0] + '"' + (isCurrent(s[0]) ? ' aria-current="page"' : '') + '>' + esc(s[1]) + (cls ? '<small>' + esc(s[2]) + '</small>' : '') + '</a></li>';
    }).join('');
  }

  /* ---------- Services dropdown on a "Services" nav link ---------- */
  var dropSeq = 0;
  function addDropdown(link, inDrawer) {
    if (!link || link.parentNode.classList.contains('nv-svc')) return null;
    var id = 'nv-svc-' + (++dropSeq);
    var wrap = d.createElement('span');
    wrap.className = inDrawer ? 'nv-svc nv-svc-row' : 'nv-svc';
    link.parentNode.insertBefore(wrap, link);
    wrap.appendChild(link);
    var btn = el('<button type="button" class="nv-svc-toggle" aria-expanded="false" aria-controls="' + id + '" aria-label="Show services">' + CHEV + '</button>');
    wrap.appendChild(btn);
    var panel;
    if (inDrawer) {
      panel = el('<ul class="nv-sub" id="' + id + '" hidden>' + serviceItems(false) + '</ul>');
      wrap.parentNode.insertBefore(panel, wrap.nextSibling);
    } else {
      panel = el('<div class="nv-drop" id="' + id + '" hidden><ul>' + serviceItems(true) + '</ul><div class="nv-drop-all"><a href="/hire/#services">All services and regions</a></div></div>');
      wrap.appendChild(panel);
    }
    function set(open) {
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      panel.hidden = !open;
    }
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = btn.getAttribute('aria-expanded') !== 'true';
      closeAllDrops();
      set(open);
    });
    wrap.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { set(false); btn.focus(); e.stopPropagation(); }
    });
    panel.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { set(false); btn.focus(); e.stopPropagation(); }
    });
    return { btn: btn, panel: panel, set: set, wrap: wrap };
  }
  var drops = [];
  function closeAllDrops() { drops.forEach(function (x) { if (x) x.set(false); }); }
  d.addEventListener('click', function (e) {
    drops.forEach(function (x) {
      if (!x) return;
      if (!x.wrap.contains(e.target) && !x.panel.contains(e.target)) x.set(false);
    });
  });
  d.addEventListener('focusin', function (e) {
    drops.forEach(function (x) {
      if (!x || x.panel.hidden) return;
      if (!x.wrap.contains(e.target) && !x.panel.contains(e.target)) x.set(false);
    });
  });

  /* ---------- Mobile drawer ---------- */
  function buildDrawer(header, nav, anchorBtn) {
    var btn = el('<button type="button" class="nv-btn" id="nv-menu-btn" aria-label="Open menu" aria-expanded="false" aria-controls="nv-drawer">' + BURGER + '</button>');
    var tools = d.createElement('div');
    tools.className = 'nv-tools';
    var theme = header.querySelector('#theme-btn');
    if (theme) { theme.parentNode.insertBefore(tools, theme); tools.appendChild(theme); }
    else if (anchorBtn) { anchorBtn.parentNode.insertBefore(tools, anchorBtn); }
    else { (nav ? nav.parentNode : header.firstElementChild || header).appendChild(tools); }
    tools.appendChild(btn);

    var backdrop = el('<div class="nv-backdrop" hidden></div>');
    var items = MENU.map(function (m) {
      var cur = isCurrent(m[0]) ? ' aria-current="page"' : '';
      return '<li><a href="' + m[0] + '"' + cur + '>' + m[1] + '</a></li>';
    }).join('');
    var drawer = el('<nav class="nv-drawer" id="nv-drawer" aria-label="Site menu"><div class="nv-drawer-head"><span>Menu</span><button type="button" class="nv-btn nv-close" aria-label="Close menu">' + CLOSE + '</button></div><ul>' + items + '</ul><a class="nv-mail" href="mailto:usmamalik344@gmail.com">Email me</a></nav>');
    d.body.appendChild(backdrop);
    d.body.appendChild(drawer);
    if (nav) nav.classList.add('nv-hide');

    var svcLink = drawer.querySelector('a[href="/hire/"]');
    var li = svcLink.parentNode;
    var sub = addDropdown(svcLink, true);
    if (sub) drops.push(sub);

    var lastFocus = null;
    function focusables() { return Array.prototype.filter.call(drawer.querySelectorAll('a, button'), function (x) { return !x.closest('[hidden]') && x.getClientRects().length > 0; }); }
    function setMenu(open) {
      drawer.classList.toggle('is-open', open);
      backdrop.classList.toggle('is-open', open);
      backdrop.hidden = !open;
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      d.body.classList.toggle('nv-open', open);
      if (open) { lastFocus = d.activeElement; var c = drawer.querySelector('.nv-close'); if (c) c.focus(); }
      else if (lastFocus && lastFocus.focus) { lastFocus.focus(); }
    }
    btn.addEventListener('click', function () { setMenu(!drawer.classList.contains('is-open')); });
    drawer.querySelector('.nv-close').addEventListener('click', function () { setMenu(false); });
    backdrop.addEventListener('click', function () { setMenu(false); });
    drawer.addEventListener('click', function (e) { var a = e.target.closest('a'); if (a) setMenu(false); });
    d.addEventListener('keydown', function (e) {
      if (!drawer.classList.contains('is-open')) return;
      if (e.key === 'Escape') { setMenu(false); return; }
      if (e.key === 'Tab') {
        var f = focusables(); if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && d.activeElement === first) { last.focus(); e.preventDefault(); }
        else if (!e.shiftKey && d.activeElement === last) { first.focus(); e.preventDefault(); }
      }
    });
    var mq = window.matchMedia('(min-width:1080px)');
    var onChange = function () { if (mq.matches && drawer.classList.contains('is-open')) setMenu(false); };
    if (mq.addEventListener) mq.addEventListener('change', onChange); else if (mq.addListener) mq.addListener(onChange);
  }

  /* ---------- Back link ---------- */
  function backTarget() {
    if (path === '/' || path === '/404.html') return null;
    if (/^\/blog\/.+\.html$/.test(path)) return ['/blog/', 'Back to Blog'];
    if (/^\/projects\/.+/.test(path) && path !== '/projects/') return ['/projects/', 'Back to Projects'];
    if (/^\/hire\/.+/.test(path) && path !== '/hire/') return ['/hire/', 'Back to Services'];
    if (path === '/portfolio-agent/case-study.html') return null; // already has its own back link
    return ['/', 'Back to Home'];
  }
  function addBack() {
    var t = backTarget();
    var main = d.querySelector('main');
    if (!t || !main || d.querySelector('.nv-back')) return;
    var p = el('<p class="nv-back"><a href="' + t[0] + '"><span aria-hidden="true">&larr;</span> ' + t[1] + '</a></p>');
    var crumbs = main.querySelector('.crumbs');
    if (crumbs) {
      var holder = crumbs.parentNode;
      holder.insertBefore(p, crumbs);
    } else {
      var wrap = main.querySelector('.wrap') || main;
      wrap.insertBefore(p, wrap.firstChild);
    }
  }

  /* ---------- Services at the end of the page ---------- */
  function addServices() {
    var footer = d.querySelector('footer');
    if (!footer || d.querySelector('.nv-services')) return;
    var cards = SERVICES.map(function (s) {
      return '<a href="' + s[0] + '"' + (isCurrent(s[0]) ? ' aria-current="page"' : '') + '><b>' + esc(s[1]) + '</b><span>' + esc(s[2]) + '</span></a>';
    }).join('');
    var sec = el('<section class="nv-services" aria-label="Services"><div class="nv-in"><details><summary><span class="nv-sum-l"><span>Services</span><span class="nv-hint">See what I can build for you</span></span><svg class="nv-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></summary><div class="nv-grid">' + cards + '</div><div class="nv-cta"><a class="nv-primary" href="mailto:usmamalik344@gmail.com">Email me for a quote</a><a href="/hire/">All services</a><a href="/projects/">See projects</a></div></details></div></section>');
    footer.parentNode.insertBefore(sec, footer);
  }

  function init() {
    var header = d.querySelector('header');
    if (!header) return;
    var homeDrawer = d.getElementById('drawer');
    if (homeDrawer) {
      // Homepage: it has its own menu. Only add the Services toggles.
      d.body.classList.add('nv-home');
      var desk = header.querySelector('nav.desk a[href="/hire/"]');
      drops.push(addDropdown(desk, false));
      var mob = homeDrawer.querySelector('a[href="/hire/"]');
      if (mob) {
        var li = d.createElement('div');
        mob.parentNode.insertBefore(li, mob);
        li.appendChild(mob);
        drops.push(addDropdown(mob, true));
      }
    } else {
      var nav = header.querySelector('nav');
      buildDrawer(header, nav);
      var deskSvc = nav && nav.querySelector('a[href="/hire/"]');
      if (deskSvc) drops.push(addDropdown(deskSvc, false));
      addBack();
    }
    addServices();
  }

  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', init);
  else init();
})();
