(function () {
  'use strict';
  var icons = {
    play: '<path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="none"/>',
    pause: '<path d="M8 5h3v14H8zM15 5h3v14h-3z" fill="currentColor" stroke="none"/>',
    replay: '<path d="M4 10a8 8 0 1 1 1.5 7M4 4v6h6"/>',
    sound: '<path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15 8a6 6 0 0 1 0 8M18 5a10 10 0 0 1 0 14"/>',
    muted: '<path d="M11 5 6 9H3v6h3l5 4z"/><path d="m16 9 5 6m0-6-5 6"/>',
    full: '<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/>',
    exit: '<path d="M3 8h5V3m8 0v5h5M8 21v-5H3m18 0h-5v5"/>'
  };
  function svg(name, cls) {
    return '<svg' + (cls ? ' class="' + cls + '"' : '') + ' viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + icons[name] + '</svg>';
  }
  function fmt(t) {
    t = Math.max(0, Math.floor(Number.isFinite(t) ? t : 0));
    return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0');
  }
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html !== undefined) e.innerHTML = html;
    return e;
  }
  function button(cls, label) {
    var b = el('button', cls);
    b.type = 'button';
    b.setAttribute('aria-label', label);
    return b;
  }

  function init(root) {
    if (root.dataset.ready) return;
    var v = root.querySelector('video');
    var stage = root.querySelector('.omv-stage');
    if (!v || !stage || !v.canPlayType || !v.canPlayType('video/mp4')) return;
    root.dataset.ready = 'true';

    var name = root.dataset.name || 'Demo';
    var knownDuration = Number(root.dataset.duration) || 0;
    var started = false, timer = 0, dragging = false, keyboard = false, pending = null;
    var pointerType = 'mouse';
    v.controls = false;
    v.playsInline = true;
    v.setAttribute('playsinline', '');
    v.setAttribute('webkit-playsinline', '');
    v.removeAttribute('tabindex');

    stage.setAttribute('role', 'group');
    stage.setAttribute('aria-label', name + ' demo player');

    var cover = button('omv-cover', 'Play ' + name + ' demo');
    var coverLabel = el('span', 'omv-cover-label');
    var big = el('span', 'omv-big', svg('play', 'omv-play-icon'));
    coverLabel.textContent = 'Watch demo';
    var info = el('span', 'omv-cover-info');
    info.textContent = 'Captioned · No sound';
    var durationBadge = el('span', 'omv-duration');
    durationBadge.textContent = fmt(Math.round(knownDuration));
    cover.append(big, coverLabel, info, durationBadge);

    var controls = el('div', 'omv-controls');
    controls.hidden = true;
    var toggle = button('omv-control omv-toggle', 'Play ' + name + ' demo');
    var seek = el('input', 'omv-seek');
    seek.type = 'range';
    seek.min = '0';
    seek.max = String(knownDuration || 100);
    seek.step = '0.1';
    seek.value = '0';
    seek.setAttribute('aria-label', 'Seek in ' + name + ' demo');
    var time = el('span', 'omv-time');
    var mute = button('omv-control omv-mute', 'Mute video');
    var full = button('omv-control omv-full', 'Enter fullscreen');
    controls.append(toggle, seek, time, mute, full);
    stage.append(cover, controls);

    var chapters = Array.prototype.slice.call(root.querySelectorAll('.omv-chapters button'));
    var chapterList = root.querySelector('.omv-chapters');
    if (chapterList) chapterList.hidden = false;

    function duration() {
      return Number.isFinite(v.duration) && v.duration > 0 ? v.duration : knownDuration;
    }
    function fullscreenElement() {
      return document.fullscreenElement || document.webkitFullscreenElement || null;
    }
    function canFullscreen() {
      return !!((stage.requestFullscreen || stage.webkitRequestFullscreen) && document.fullscreenEnabled !== false) ||
        typeof v.webkitEnterFullscreen === 'function';
    }
    if (!canFullscreen()) full.hidden = true;

    function show() {
      stage.classList.remove('is-idle');
      clearTimeout(timer);
      if (!v.paused && !v.ended && !dragging) {
        timer = setTimeout(hide, 2500);
      }
    }
    function hide() {
      if (v.paused || v.ended || dragging) return;
      var focused = controls.contains(document.activeElement);
      if (focused && keyboard) return;
      if (!keyboard && window.matchMedia && window.matchMedia('(hover: hover)').matches && controls.matches(':hover')) {
        timer = setTimeout(hide, 2500);
        return;
      }
      stage.classList.add('is-idle');
    }

    function update() {
      var d = duration();
      var t = pending !== null ? pending : (v.currentTime || 0);
      seek.max = String(d || 100);
      if (!dragging) seek.value = String(t);
      var display = dragging ? Number(seek.value) : t;
      seek.style.setProperty('--omv-progress', (d ? Math.min(100, display / d * 100) : 0) + '%');
      seek.setAttribute('aria-valuetext', fmt(display) + ' of ' + fmt(Math.round(d)));
      time.textContent = fmt(display) + ' / ' + fmt(Math.round(d));
      var active = -1;
      if (started) {
        chapters.forEach(function (c, i) {
          if (t + 0.15 >= Number(c.dataset.time)) active = i;
        });
        if (v.ended) active = -1;
      }
      chapters.forEach(function (c, i) {
        if (i === active) c.setAttribute('aria-current', 'true');
        else c.removeAttribute('aria-current');
      });
    }

    function sync() {
      var playing = !v.paused && !v.ended;
      if (!v.paused || started) {
        controls.hidden = false;
      }
      cover.hidden = started && !v.ended;
      if (v.ended) {
        big.innerHTML = svg('replay');
        coverLabel.textContent = 'Watch again';
        cover.setAttribute('aria-label', 'Replay ' + name + ' demo');
        cover.classList.add('is-ended');
        durationBadge.hidden = true;
        info.hidden = true;
      } else {
        big.innerHTML = svg('play', 'omv-play-icon');
        coverLabel.textContent = 'Watch demo';
        cover.setAttribute('aria-label', 'Play ' + name + ' demo');
        cover.classList.remove('is-ended');
        durationBadge.hidden = false;
        info.hidden = false;
      }
      toggle.innerHTML = svg(playing ? 'pause' : (v.ended ? 'replay' : 'play'));
      var label = (playing ? 'Pause ' : (v.ended ? 'Replay ' : 'Play ')) + name + ' demo';
      toggle.setAttribute('aria-label', label);
      toggle.title = label;
      var muted = v.muted || v.volume === 0;
      mute.innerHTML = svg(muted ? 'muted' : 'sound');
      mute.setAttribute('aria-label', muted ? 'Unmute video' : 'Mute video');
      mute.title = (muted ? 'Unmute video' : 'Mute video') + ' (this demo has no sound)';
      show();
      update();
    }

    function error(e) {
      if (e && e.name === 'AbortError') return;
      var source = v.querySelector('source');
      var box = stage.querySelector('.omv-error');
      if (!box) {
        box = el('div', 'omv-error');
        box.setAttribute('role', 'alert');
        box.appendChild(document.createTextNode('Unable to play this video. '));
        var a = el('a');
        a.href = source ? source.src : v.currentSrc;
        a.textContent = 'Open the MP4';
        box.appendChild(a);
        stage.appendChild(box);
      }
      show();
    }
    function clearError() {
      var box = stage.querySelector('.omv-error');
      if (box) box.remove();
    }

    function play(seekRestart) {
      clearError();
      var seekingRestart = seekRestart === true;
      if (v.ended && pending === null && !seekingRestart) v.currentTime = 0;
      var focusWasOnCover = document.activeElement === cover;
      started = true;
      cover.hidden = true;
      controls.hidden = false;
      document.querySelectorAll('.omv video').forEach(function (other) {
        if (other !== v && !other.paused) other.pause();
      });
      if (focusWasOnCover) toggle.focus({ preventScroll: true });
      var p;
      try { p = v.play(); } catch (e) { error(e); }
      if (p && typeof p.catch === 'function') p.catch(error);
      show();
    }
    function togglePlay() {
      if (v.paused || v.ended) play();
      else v.pause();
    }
    function go(t) {
      t = Math.max(0, Math.min(duration(), t));
      if (v.readyState >= 1) {
        v.currentTime = t;
        pending = null;
      } else {
        pending = t;
      }
      update();
    }
    function toggleMute() {
      if (v.volume === 0) { v.volume = 1; v.muted = false; }
      else v.muted = !v.muted;
    }
    function nativeFullscreen() {
      if (typeof v.webkitEnterFullscreen === 'function') {
        try { v.webkitEnterFullscreen(); } catch (e) { show(); }
      } else show();
    }
    function toggleFullscreen() {
      if (fullscreenElement() === stage) {
        var exit = document.exitFullscreen || document.webkitExitFullscreen;
        if (exit) {
          try {
            var result = exit.call(document);
            if (result && result.catch) result.catch(function () { show(); });
          } catch (e) { show(); }
        }
        return;
      }
      var request = stage.requestFullscreen || stage.webkitRequestFullscreen;
      if (request && document.fullscreenEnabled !== false) {
        try {
          var p = request.call(stage);
          if (p && p.catch) p.catch(nativeFullscreen);
        } catch (e) { nativeFullscreen(); }
      } else nativeFullscreen();
    }
    function fullscreenSync() {
      var on = fullscreenElement() === stage;
      full.innerHTML = svg(on ? 'exit' : 'full');
      full.setAttribute('aria-label', on ? 'Exit fullscreen' : 'Enter fullscreen');
      full.title = on ? 'Exit fullscreen' : 'Enter fullscreen';
      show();
    }

    cover.addEventListener('click', play);
    toggle.addEventListener('click', togglePlay);
    mute.addEventListener('click', function () { toggleMute(); show(); });
    full.addEventListener('click', toggleFullscreen);

    v.addEventListener('pointerdown', function (e) { pointerType = e.pointerType || 'mouse'; });
    v.addEventListener('click', function () {
      if (!started) { play(); return; }
      if (pointerType === 'touch' || pointerType === 'pen') {
        if (stage.classList.contains('is-idle') || v.paused) show();
        else {
          clearTimeout(timer);
          stage.classList.add('is-idle');
        }
      } else togglePlay();
    });

    seek.addEventListener('input', function () {
      dragging = true;
      clearTimeout(timer);
      stage.classList.remove('is-idle');
      go(Number(seek.value));
      update();
    });
    function endDrag() {
      if (!dragging) return;
      dragging = false;
      update();
      show();
    }
    seek.addEventListener('change', endDrag);
    seek.addEventListener('pointerup', endDrag);
    seek.addEventListener('pointercancel', endDrag);
    seek.addEventListener('keyup', endDrag);

    chapters.forEach(function (c) {
      c.addEventListener('click', function () {
        var t = Number(c.dataset.time);
        play(true);
        go(t);
        update();
      });
    });

    v.addEventListener('loadedmetadata', function () {
      if (pending !== null) {
        v.currentTime = pending;
        pending = null;
      }
      update();
    });

    root.addEventListener('keydown', function (e) {
      keyboard = true;
      if (e.altKey || e.ctrlKey || e.metaKey || !stage.contains(e.target)) {
        if (e.key === 'Tab') show();
        return;
      }
      var key = e.key.toLowerCase();
      var target = e.target;
      show();
      if (!started) return;
      if (key === 'tab') return;
      if (target === seek && ['arrowleft','arrowright','arrowup','arrowdown','home','end','pageup','pagedown'].indexOf(key) !== -1) return;
      if (key === ' ' || key === 'enter') {
        if (target.tagName === 'BUTTON' || target.tagName === 'A' || target === seek) return;
        e.preventDefault();
        togglePlay();
      } else if (key === 'k') {
        e.preventDefault(); togglePlay();
      } else if (key === 'arrowleft' || key === 'arrowright') {
        e.preventDefault();
        go((v.currentTime || 0) + (key === 'arrowright' ? 5 : -5));
      } else if (key === 'm') {
        e.preventDefault(); toggleMute(); show();
      } else if (key === 'f' && canFullscreen()) {
        e.preventDefault(); toggleFullscreen();
      }
    });
    root.addEventListener('pointerdown', function () { keyboard = false; });
    stage.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'touch') show();
    });
    stage.addEventListener('pointerleave', function (e) {
      if (e.pointerType === 'mouse' && !v.paused && !dragging) {
        clearTimeout(timer);
        timer = setTimeout(hide, 700);
      }
    });
    stage.addEventListener('focusin', function () {
      // The following key event marks keyboard navigation; also reveal for programmatic focus.
      show();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Tab') keyboard = true;
    }, true);

    ['play','playing','pause','loadedmetadata','durationchange'].forEach(function (ev) {
      v.addEventListener(ev, function () {
        if (ev === 'play') started = true;
        sync();
      });
    });
    v.addEventListener('ended', function () {
      var hadFocus = stage.contains(document.activeElement);
      sync();
      if (hadFocus) cover.focus({ preventScroll: true });
    });
    v.addEventListener('volumechange', sync);
    ['timeupdate','seeked','durationchange'].forEach(function (ev) { v.addEventListener(ev, update); });
    v.addEventListener('waiting', show);
    v.addEventListener('playing', clearError);
    var source = v.querySelector('source');
    v.addEventListener('error', function () { error(); });
    if (source) source.addEventListener('error', function () { error(); });

    document.addEventListener('fullscreenchange', fullscreenSync);
    document.addEventListener('webkitfullscreenchange', fullscreenSync);
    v.addEventListener('webkitbeginfullscreen', function () { v.controls = true; });
    v.addEventListener('webkitendfullscreen', function () { v.controls = false; show(); });

    fullscreenSync();
    sync();
  }

  function start() {
    document.querySelectorAll('.omv').forEach(init);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
