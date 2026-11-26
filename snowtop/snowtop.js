/* Snowtop product page: config, language switch, falling snow.
   Loaded in <head> (after config.js) so the language is set before first paint. */
(function () {
  var cfg = window.APP_CONFIG || {};
  var root = document.documentElement;
  var STORAGE_KEY = 'snowtop-lang';

  // ---- Language: saved choice > browser language > English ----
  function storedLang() {
    try { return localStorage.getItem(STORAGE_KEY); } catch (e) { return null; }
  }
  function detectLang() {
    var saved = storedLang();
    if (saved === 'de' || saved === 'en') return saved;
    var langs = navigator.languages || [navigator.language || 'en'];
    return String(langs[0] || 'en').toLowerCase().indexOf('de') === 0 ? 'de' : 'en';
  }
  function setLang(lang, persist) {
    root.setAttribute('data-lang', lang);
    root.setAttribute('lang', lang);
    if (persist) { try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) {} }
    var tpl = root.getAttribute('data-title-' + lang);
    if (tpl) document.title = tpl.replace('{name}', cfg.name || 'Snowtop');
    document.querySelectorAll('[data-price]').forEach(function (el) {
      if (cfg.price && cfg.price[lang]) el.textContent = cfg.price[lang];
    });
  }
  setLang(detectLang(), false);

  // ---- State classes (set before paint) ----
  if (cfg.appStoreUrl) root.classList.add('has-store');
  if (cfg.supportEmail) root.classList.add('has-support');

  document.addEventListener('DOMContentLoaded', function () {
    var lang = root.getAttribute('data-lang');
    setLang(lang, false);

    // Name everywhere
    if (cfg.name) {
      document.querySelectorAll('[data-name]').forEach(function (el) { el.textContent = cfg.name; });
    }

    // App Store buttons
    document.querySelectorAll('[data-appstore]').forEach(function (a) {
      if (cfg.appStoreUrl) {
        a.href = cfg.appStoreUrl;
        a.target = '_blank';
        a.rel = 'noopener';
      }
    });

    // Support contact
    document.querySelectorAll('[data-support-link]').forEach(function (a) {
      if (!cfg.supportEmail) return;
      a.href = 'mailto:' + cfg.supportEmail;
      a.textContent = cfg.supportEmail;
    });

    // Hero video (optional)
    var media = document.getElementById('heroMedia');
    if (media && cfg.heroVideo) {
      var v = document.createElement('video');
      v.src = cfg.heroVideo;
      if (cfg.heroPoster) v.poster = cfg.heroPoster;
      v.autoplay = true; v.muted = true; v.loop = true; v.playsInline = true;
      v.setAttribute('playsinline', '');
      v.className = 'hero-video';
      media.innerHTML = '';
      media.appendChild(v);
      media.classList.add('has-video');
    }

    // Language toggle
    document.querySelectorAll('[data-lang-toggle]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        setLang(root.getAttribute('data-lang') === 'de' ? 'en' : 'de', true);
      });
    });

    setupShorts();
    startSnow();
  });

  // ---- Vertical clips row ----
  function setupShorts() {
    var track = document.getElementById('shortsTrack');
    if (!track) return;
    var clips = Array.isArray(cfg.shorts) ? cfg.shorts.filter(function (c) { return c && c.src; }) : [];
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (clips.length) {
      track.innerHTML = '';
      clips.forEach(function (c) {
        var card = document.createElement('div');
        card.className = 'short';
        var v = document.createElement('video');
        v.src = c.src;
        if (c.poster) v.poster = c.poster;
        v.muted = true; v.loop = true; v.playsInline = true;
        v.setAttribute('playsinline', ''); v.setAttribute('muted', '');
        v.preload = 'metadata';
        card.appendChild(v);
        if (c.caption && (c.caption.de || c.caption.en)) {
          var cap = document.createElement('span');
          cap.className = 'short-cap';
          ['de', 'en'].forEach(function (l) {
            var s = document.createElement('span');
            s.lang = l;
            s.textContent = c.caption[l] || c.caption.en || c.caption.de;
            cap.appendChild(s);
          });
          card.appendChild(cap);
        }
        var snd = document.createElement('button');
        snd.type = 'button';
        snd.className = 'short-sound';
        snd.setAttribute('aria-label', 'Ton an/aus / Sound on/off');
        card.appendChild(snd);
        card.addEventListener('click', function () {
          if (v.paused) { v.play().catch(function () {}); return; }
          v.muted = !v.muted;
          card.classList.toggle('is-unmuted', !v.muted);
          if (!v.muted) track.querySelectorAll('video').forEach(function (o) {
            if (o !== v) { o.muted = true; o.closest('.short').classList.remove('is-unmuted'); }
          });
        });
        track.appendChild(card);
      });

      // Play only while visible (saves battery & data on phones)
      if (!reduce && 'IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (entries) {
          entries.forEach(function (e) {
            var v = e.target.querySelector('video');
            if (e.isIntersecting) v.play().catch(function () {}); else v.pause();
          });
        }, { threshold: 0.6 });
        track.querySelectorAll('.short').forEach(function (s) { io.observe(s); });
      }
    }

    function step(dir) {
      var card = track.querySelector('.short');
      var w = card ? card.getBoundingClientRect().width + 16 : 280;
      track.scrollBy({ left: dir * w * 2, behavior: reduce ? 'auto' : 'smooth' });
    }
    document.querySelectorAll('[data-shorts-prev]').forEach(function (b) { b.addEventListener('click', function () { step(-1); }); });
    document.querySelectorAll('[data-shorts-next]').forEach(function (b) { b.addEventListener('click', function () { step(1); }); });
  }

  // ---- Falling snow (canvas, pointer-events: none) ----
  function startSnow() {
    var canvas = document.getElementById('snowfall');
    if (!canvas || !canvas.getContext) return;
    var motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    var ctx = canvas.getContext('2d');
    var flakes = [], w = 0, h = 0, dpr = 1, raf = 0, last = 0;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var target = Math.round(Math.min(90, Math.max(28, (w * h) / 16000)));
      while (flakes.length < target) flakes.push(makeFlake(true));
      flakes.length = target;
    }
    function makeFlake(anywhere) {
      var r = Math.random() * 2.2 + 1.1;
      return {
        x: Math.random() * w,
        y: anywhere ? Math.random() * h : -6,
        r: r,
        vy: 14 + r * 12 + Math.random() * 10,   // px per second
        sway: Math.random() * Math.PI * 2,
        swaySpeed: 0.4 + Math.random() * 0.8,
        a: 0.45 + Math.random() * 0.4
      };
    }
    function frame(t) {
      var dt = Math.min((t - (last || t)) / 1000, 0.05);
      last = t;
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.sway += f.swaySpeed * dt;
        f.y += f.vy * dt;
        f.x += Math.sin(f.sway) * 12 * dt;
        if (f.y > h + 6) { flakes[i] = makeFlake(false); continue; }
        ctx.beginPath();
        ctx.fillStyle = 'rgba(128,160,212,' + f.a + ')';
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = requestAnimationFrame(frame);
    }
    function run() {
      cancelAnimationFrame(raf);
      if (motion.matches || document.hidden) { ctx.clearRect(0, 0, w, h); return; }
      last = 0;
      raf = requestAnimationFrame(frame);
    }
    resize();
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', run);
    if (motion.addEventListener) motion.addEventListener('change', run);
    run();
  }
})();
