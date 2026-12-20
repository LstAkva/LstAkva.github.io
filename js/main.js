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

  // ---------- Hero console: type or tap commands ----------
  var con = $('#console');
  if (con) {
    var out = $('#console-out');
    var form = $('#console-form');
    var input = $('#console-input');
    var chipBox = $('#console-chips');
    var history = [], hIndex = 0, quiz = null, quizScore = 0, quizCount = 0;

    var scrollOut = function () { out.scrollTop = out.scrollHeight; };
    // print(parts, cls): parts is a string or an array of strings / {text, cls} / {link, href} / {go, text}
    var print = function (parts, cls) {
      var p = document.createElement('p');
      if (cls) p.className = cls;
      (Array.isArray(parts) ? parts : [parts]).forEach(function (part) {
        if (typeof part === 'string') { p.appendChild(document.createTextNode(part)); return; }
        var el;
        if (part.href) {
          el = document.createElement('a'); el.href = part.href; el.textContent = part.text;
          if (/^https?:/.test(part.href)) { el.target = '_blank'; el.rel = 'noopener'; }
        } else if (part.go) {
          el = document.createElement('button'); el.type = 'button'; el.textContent = part.text;
          el.addEventListener('click', function () { var t = $(part.go); if (t) t.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' }); });
        } else {
          el = document.createElement('span'); el.className = part.cls || ''; el.textContent = part.text;
        }
        p.appendChild(el);
      });
      out.appendChild(p);
      scrollOut();
    };
    var gap = function () { print(' '); };

    var setChips = function (list) {
      chipBox.textContent = '';
      list.forEach(function (c) {
        var b = document.createElement('button');
        b.type = 'button'; b.textContent = c.label || c; if (c.alt) b.className = 'alt';
        b.addEventListener('click', function () { run(c.cmd || c.label || c); });
        chipBox.appendChild(b);
      });
    };
    var mainChips = ['whoami', 'projects', 'skills', 'quiz', 'contact', 'help'];

    // Tiny safe calculator: numbers, + - * / % ** and brackets (no eval)
    var calc = function (src) {
      var t = src.match(/\d*\.?\d+|\*\*|[-+*/%()]/g), i = 0;
      if (!t || t.join('') !== src.replace(/\s+/g, '')) throw 0;
      var peek = function () { return t[i]; }, next = function () { return t[i++]; };
      var atom = function () {
        var x = next();
        if (x === '(') { var v = expr(); if (next() !== ')') throw 0; return v; }
        if (x === '-') return -factor();
        if (x === '+') return factor();
        if (x === undefined || isNaN(x)) throw 0;
        return parseFloat(x);
      };
      var factor = function () { var b = atom(); if (peek() === '**') { next(); return Math.pow(b, factor()); } return b; };
      var term = function () {
        var v = factor();
        while (peek() === '*' || peek() === '/' || peek() === '%') {
          var o = next(), r = factor();
          v = o === '*' ? v * r : o === '/' ? v / r : v % r;
        }
        return v;
      };
      var expr = function () {
        var v = term();
        while (peek() === '+' || peek() === '-') { var o = next(); v = o === '+' ? v + term() : v - term(); }
        return v;
      };
      var res = expr();
      if (i !== t.length) throw 0;
      return res;
    };

    var QUIZ = [
      { q: 'Price goes up, yet people buy almost the same amount. Demand is…', a: ['elastic', 'inelastic', 'unit elastic'], c: 1, why: 'Inelastic: quantity barely reacts to price (think bread or petrol).' },
      { q: 'Opportunity cost is…', a: ['the price on the tag', 'the value of the next best alternative', 'money already spent'], c: 1, why: 'It is what you give up by choosing this option over the next best one.' },
      { q: "In Python, what does len('salom') return?", a: ['4', '5', '6'], c: 1, why: "s-a-l-o-m: five characters." },
      { q: 'GDP measures…', a: ['the market value of final goods and services produced', 'how much the government owes', 'the money supply'], c: 0, why: 'GDP = the value of final goods and services produced in a period.' },
      { q: 'Who sets the policy interest rate in Uzbekistan?', a: ['Ministry of Finance', 'Central Bank of Uzbekistan', 'Tashkent Stock Exchange'], c: 1, why: 'The Central Bank of Uzbekistan sets the policy rate.' },
      { q: "Python: what is 7 // 2 ?", a: ['3', '3.5', '4'], c: 0, why: '// is floor division, so 7 // 2 = 3.' }
    ];
    var askQuiz = function () {
      var pool = QUIZ.filter(function (x) { return x !== quiz; });
      quiz = pool[Math.floor(Math.random() * pool.length)];
      print([{ text: 'Q: ', cls: 'hl' }, quiz.q]);
      quiz.a.forEach(function (ans, k) { print('  ' + 'abc'[k] + ') ' + ans, 'muted'); });
      setChips([{ label: 'a' }, { label: 'b' }, { label: 'c' }, { label: 'stop', alt: true }]);
    };

    var COMMANDS = {
      help: function () {
        print('Commands:', 'muted');
        [['whoami', 'who is this guy'], ['projects', 'what I am building'], ['skills', 'what I work with'],
         ['langs', 'languages I speak'], ['quiz', 'a quick Zakovat-style question'], ['contact', 'how to reach me'],
         ['time', 'my local time'], ['clear', 'clean the screen']].forEach(function (r) {
          print([{ text: (r[0] + '          ').slice(0, 10), cls: 'hl' }, r[1]]);
        });
        print('Maths works too, e.g. 2 ** 10', 'muted');
      },
      whoami: function () {
        print([{ text: 'Boburshox Xamraqulov', cls: 'hl' }]);
        print('Economics student at Central Asian University, Tashkent.');
        print('I build web apps in Python and like turning data into something useful.');
      },
      projects: function () {
        print([{ text: '● ', cls: 'ok' }, 'ZakoWhat: quiz platform in FastAPI + PostgreSQL ', { text: '(in progress)', cls: 'muted' }]);
        print([{ text: '● ', cls: 'ok' }, 'Educational Roblox game: 100 players']);
        print([{ text: '● ', cls: 'ok' }, 'Book: “Negotiating with Yourself”']);
        print([{ go: '#projects', text: '→ open projects' }]);
      },
      zakowhat: function () {
        print('ZakoWhat turns Zakovat-style quiz packs into playable, versioned quizzes.');
        print([{ text: 'Python · FastAPI · PostgreSQL · SQLAlchemy · Alembic', cls: 'muted' }]);
        print([{ href: 'https://github.com/LstAkva/PROJECT-Z', text: '→ view the code on GitHub' }]);
      },
      skills: function () {
        print([{ text: 'skills', cls: 'hl' }, ' = {']);
        print("    'code':   ['Python', 'FastAPI', 'PostgreSQL', 'HTML/CSS/JS'],");
        print("    'econ':   ['Economics', 'Finance', 'Data'],");
        print("    'design': ['Photoshop', 'Canva', 'Blender (earlier)'],");
        print("    'people': ['Debate', 'Public speaking', 'Events'],");
        print('}');
      },
      langs: function () {
        print([{ text: 'uz', cls: 'hl' }, '  Uzbek     native      ', { text: 'Salom', cls: 'muted' }]);
        print([{ text: 'en', cls: 'hl' }, '  English   C1–C2       ', { text: 'Hello', cls: 'muted' }]);
        print([{ text: 'ru', cls: 'hl' }, '  Russian   fluent      ', { text: 'Привет', cls: 'muted' }]);
        print([{ text: 'ja', cls: 'hl' }, '  Japanese  beginner    ', { text: 'こんにちは', cls: 'muted' }]);
      },
      contact: function () {
        print([{ text: 'email    ', cls: 'muted' }, { href: 'mailto:exfert.contact@gmail.com', text: 'exfert.contact@gmail.com' }]);
        print([{ text: 'telegram ', cls: 'muted' }, { href: 'https://t.me/exfer1', text: '@exfer1' }]);
        print([{ go: '#contact', text: '→ jump to contact' }]);
      },
      time: function () {
        var t;
        try { t = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', weekday: 'long', timeZone: 'Asia/Tashkent' }).format(new Date()); }
        catch (e) { t = 'unknown'; }
        print('It is ' + t + ' in Tashkent.');
      },
      quiz: function () { quizScore = 0; quizCount = 0; askQuiz(); },
      clear: function () { out.textContent = ''; },
      hello: function () { print('Salom! 👋 Type help to look around.'); },
      'sudo hire boburshox': function () {
        print([{ text: '[sudo] ', cls: 'muted' }, { text: 'permission granted ✓', cls: 'ok' }]);
        print([{ go: '#contact', text: '→ let’s talk' }]);
      }
    };
    COMMANDS.hi = COMMANDS.salom = COMMANDS.hello;
    COMMANDS.ls = COMMANDS.help;
    COMMANDS.cls = COMMANDS.clear;

    var run = function (raw) {
      var cmd = String(raw).trim();
      if (!cmd) return;
      var key = cmd.toLowerCase().replace(/\s+/g, ' ').replace(/\(\)$/, '');
      history.push(cmd); hIndex = history.length;
      print(cmd, 'cmd');

      if (quiz) {
        var k = { a: 0, b: 1, c: 2 }[key];
        if (k === undefined && key !== 'stop' && key !== 'skip') {
          var idx = quiz.a.map(function (s) { return s.toLowerCase(); }).indexOf(key);
          if (idx > -1) k = idx;
        }
        if (k !== undefined) {
          quizCount++;
          if (k === quiz.c) { quizScore++; print([{ text: '✓ Correct! ', cls: 'ok' }, quiz.why]); }
          else print([{ text: '✗ Not quite. ', cls: 'err' }, quiz.why]);
          print('Score: ' + quizScore + '/' + quizCount, 'muted');
          gap(); askQuiz(); return;
        }
        if (key === 'skip') { gap(); askQuiz(); return; }
        quiz = null; setChips(mainChips);
        if (key === 'stop') { print('Quiz over. Final score: ' + quizScore + '/' + quizCount, 'muted'); return; }
      }

      if (COMMANDS[key]) { COMMANDS[key](); return; }
      var pm = cmd.match(/^print\((['"])(.*)\1\)$/);
      if (pm) { print(pm[2]); return; }
      if (/^[\d\s.+\-*/%()]+$/.test(cmd) && /\d/.test(cmd)) {
        try {
          var v = calc(cmd);
          if (!isFinite(v)) print('ZeroDivisionError: division by zero', 'err');
          else print(String(Math.round(v * 1e10) / 1e10));
        } catch (e) { print('SyntaxError: invalid syntax', 'err'); }
        return;
      }
      if (key === 'import this') { print('Beautiful is better than ugly. Simple is better than complex.', 'muted'); return; }
      print([{ text: "NameError: name '" + cmd.slice(0, 30) + "' is not defined. ", cls: 'err' }, 'Try ', { text: 'help', cls: 'hl' }]);
    };

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = input.value; input.value = '';
      run(v);
    });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowUp' && hIndex > 0) { hIndex--; input.value = history[hIndex]; e.preventDefault(); }
      else if (e.key === 'ArrowDown') {
        if (hIndex < history.length - 1) { hIndex++; input.value = history[hIndex]; } else { hIndex = history.length; input.value = ''; }
        e.preventDefault();
      }
    });
    out.addEventListener('click', function (e) { if (e.target === out) input.focus({ preventScroll: true }); });

    // Intro: type "whoami" by itself, then hand over to the visitor
    setChips(mainChips);
    print('Python 3 · portfolio edition. Type help for commands.', 'muted');
    if (reduceMotion) { run('whoami'); }
    else {
      var demo = 'whoami', line = document.createElement('p'), caret = document.createElement('span'), ci = 0;
      line.className = 'cmd'; caret.className = 'caret';
      line.appendChild(caret);
      setTimeout(function () {
        out.appendChild(line);
        var typer = setInterval(function () {
          line.insertBefore(document.createTextNode(demo[ci]), caret); ci++;
          if (ci === demo.length) {
            clearInterval(typer);
            setTimeout(function () { out.removeChild(line); run(demo); history = []; hIndex = 0; }, 350);
          }
        }, 110);
      }, 900);
    }

    // Gentle 3D tilt that follows the pointer (mouse only)
    var hv = con.parentNode;
    if (!reduceMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      hv.addEventListener('pointermove', function (e) {
        var r = con.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        con.classList.add('tilting');
        con.style.setProperty('--ry', (x * 10).toFixed(2) + 'deg');
        con.style.setProperty('--rx', (-y * 8).toFixed(2) + 'deg');
      });
      hv.addEventListener('pointerleave', function () {
        con.classList.remove('tilting');
        con.style.setProperty('--rx', '0deg'); con.style.setProperty('--ry', '0deg');
      });
    }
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
