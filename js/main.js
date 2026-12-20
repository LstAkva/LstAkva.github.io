// Boburshox Xamraqulov — portfolio interactions (no dependencies)
(function () {
  'use strict';

  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Footer year ----------
  var year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  // ---------- Tashkent local time ----------
  var clock = $('#local-time');
  if (clock) {
    var tick = function () {
      try {
        clock.textContent = new Intl.DateTimeFormat('en-GB', {
          hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Tashkent'
        }).format(new Date());
      } catch (e) { clock.parentNode.removeChild(clock); }
    };
    tick();
    setInterval(tick, 15000);
  }

  // ---------- Header background after scrolling ----------
  var header = $('.site-header');
  var onScroll = function () { header.classList.toggle('scrolled', window.scrollY > 20); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---------- Active nav link + reveal on scroll ----------
  if ('IntersectionObserver' in window) {
    var links = $$('.nav a');
    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (a) {
          var on = a.getAttribute('href') === '#' + entry.target.id;
          a.classList.toggle('active', on);
          if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach(function (s) { navObserver.observe(s); });

    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    $$('.reveal').forEach(function (el, i) {
      el.style.transitionDelay = (i % 4) * 70 + 'ms';
      revealObserver.observe(el);
    });
  } else {
    $$('.reveal').forEach(function (el) { el.classList.add('in'); });
  }

  // ---------- 3D cube: auto-spin + drag to rotate ----------
  var scene = $('#scene');
  var cube = $('#cube');
  if (scene && cube) {
    var rx = -22, ry = 35, vx = 0, vy = reduceMotion ? 0 : 0.18;
    var dragging = false, lastX = 0, lastY = 0, idle = 0.18;
    var render = function () {
      cube.style.transform = 'rotateX(' + rx + 'deg) rotateY(' + ry + 'deg)';
    };
    var loop = function () {
      if (!dragging) {
        ry += vy; rx += vx;
        vy += ((reduceMotion ? 0 : idle) - vy) * 0.02; // ease back to idle spin
        vx *= 0.95;
        rx += (-22 - rx) * 0.01;                         // settle tilt
        render();
      }
      requestAnimationFrame(loop);
    };
    scene.addEventListener('pointerdown', function (e) {
      dragging = true; lastX = e.clientX; lastY = e.clientY;
      scene.classList.add('dragging');
      scene.setPointerCapture(e.pointerId);
    });
    scene.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var dx = e.clientX - lastX, dy = e.clientY - lastY;
      lastX = e.clientX; lastY = e.clientY;
      ry += dx * 0.5; rx -= dy * 0.5;
      rx = Math.max(-80, Math.min(80, rx));
      vy = dx * 0.5; vx = -dy * 0.2;
      render();
    });
    var end = function () { dragging = false; scene.classList.remove('dragging'); };
    scene.addEventListener('pointerup', end);
    scene.addEventListener('pointercancel', end);
    render();
    requestAnimationFrame(loop);
  }

  // ---------- Gallery filters ----------
  var filters = $$('.filter');
  var tiles = $$('#gallery li');
  filters.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var f = btn.getAttribute('data-filter');
      filters.forEach(function (b) {
        var on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      tiles.forEach(function (li) {
        var show = f === 'all' || li.getAttribute('data-cat') === f;
        li.classList.toggle('hide', !show);
        li.classList.remove('pop');
        if (show && !reduceMotion) { void li.offsetWidth; li.classList.add('pop'); }
      });
    });
  });

  // ---------- Lightbox ----------
  var dialog = $('#lightbox');
  if (dialog && typeof dialog.showModal === 'function') {
    var img = $('#lb-img'), caption = $('#lb-caption'), count = $('#lb-count');
    var list = [], index = 0, opener = null;

    var visible = function () {
      return tiles.filter(function (li) { return !li.classList.contains('hide'); })
                  .map(function (li) { return $('a', li); });
    };
    var show = function (i) {
      index = (i + list.length) % list.length;
      var a = list[index];
      img.src = a.getAttribute('href');
      img.alt = $('img', a).alt;
      caption.textContent = a.getAttribute('data-title') || '';
      count.textContent = (index + 1) + ' / ' + list.length;
      [index + 1, index - 1].forEach(function (n) {
        new Image().src = list[(n + list.length) % list.length].getAttribute('href');
      });
    };

    $$('#gallery a').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        opener = a;
        list = visible();
        show(list.indexOf(a));
        dialog.showModal();
        document.body.style.overflow = 'hidden';
      });
    });
    dialog.addEventListener('close', function () {
      document.body.style.overflow = '';
      img.removeAttribute('src');
      if (opener) opener.focus();
    });
    $('.lb-close', dialog).addEventListener('click', function () { dialog.close(); });
    $('.lb-prev', dialog).addEventListener('click', function () { show(index - 1); });
    $('.lb-next', dialog).addEventListener('click', function () { show(index + 1); });
    dialog.addEventListener('click', function (e) {
      if (e.target === dialog || e.target.tagName === 'FIGURE') dialog.close();
    });
    dialog.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); show(index + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); show(index - 1); }
    });
    var startX = null;
    dialog.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; }, { passive: true });
    dialog.addEventListener('touchend', function (e) {
      if (startX === null) return;
      var dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1));
      startX = null;
    });
  }

  // ---------- Latest GitHub repositories (falls back to the static list) ----------
  var ghList = $('#gh-list');
  if (ghList && window.fetch) {
    fetch('https://api.github.com/users/LstAkva/repos?sort=pushed&per_page=10')
      .then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
      .then(function (repos) {
        repos = repos.filter(function (r) { return !r.fork && !r.archived; }).slice(0, 4);
        if (!repos.length) return;
        var month = new Intl.DateTimeFormat('en-GB', { month: 'short', year: 'numeric' });
        ghList.textContent = '';
        repos.forEach(function (r) {
          var li = document.createElement('li');
          var a = document.createElement('a');
          a.href = r.html_url; a.target = '_blank'; a.rel = 'noopener';
          var b = document.createElement('b'); b.textContent = r.name;
          var span = document.createElement('span');
          span.textContent = (r.language ? r.language + ' · ' : '') + month.format(new Date(r.pushed_at));
          a.appendChild(b); a.appendChild(span); li.appendChild(a); ghList.appendChild(li);
        });
      })
      .catch(function () { /* keep the static list */ });
  }

  // ---------- Copy email ----------
  $$('.copy-btn').forEach(function (btn) {
    var label = $('span', btn);
    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-copy');
      var done = function (msg) {
        label.textContent = msg;
        setTimeout(function () { label.textContent = 'Copy'; }, 1800);
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(function () { done('Copied!'); }, function () { done('Press Ctrl+C'); });
      } else {
        done('Press Ctrl+C');
      }
    });
  });

  // ---------- Contact form (opens the visitor's email app) ----------
  var form = $('#contact-form');
  if (form) {
    var status = $('.form-status', form);
    var setStatus = function (msg, kind) {
      status.textContent = msg;
      status.className = 'form-status' + (kind ? ' ' + kind : '');
    };
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var firstBad = null;
      $$('input, textarea', form).forEach(function (f) {
        f.value = f.value.trim();
        var ok = f.checkValidity();
        f.setAttribute('aria-invalid', ok ? 'false' : 'true');
        if (!ok && !firstBad) firstBad = f;
      });
      if (firstBad) {
        setStatus(firstBad.type === 'email' && firstBad.value
          ? 'Please check your email address.'
          : 'Please fill in every field.', 'error');
        firstBad.focus();
        return;
      }
      var name = form.elements.name.value;
      var body = form.elements.message.value + '\n\n— ' + name + ' (' + form.elements.email.value + ')';
      window.location.href = 'mailto:' + form.getAttribute('data-email') +
        '?subject=' + encodeURIComponent('Project enquiry from ' + name) +
        '&body=' + encodeURIComponent(body);
      setStatus('Opening your email app… rahmat!', 'ok');
    });
    form.addEventListener('input', function (e) {
      if (e.target.getAttribute('aria-invalid') === 'true' && e.target.checkValidity()) {
        e.target.setAttribute('aria-invalid', 'false');
        setStatus('');
      }
    });
  }
})();
