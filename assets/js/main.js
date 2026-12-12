/* د. أحمد فايد — منصة الأحياء | نموذج تجريبي — interactions */
(function () {
  'use strict';

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* header ------------------------------------------------------------- */
  var header = document.querySelector('.site-header');
  if (header) {
    var onScroll = function () {
      header.classList.toggle('is-stuck', window.scrollY > 8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* mobile nav --------------------------------------------------------- */
  var burger = document.getElementById('burger');
  var mnav = document.getElementById('mobileNav');
  var mclose = document.getElementById('mobileClose');
  function openNav(open) {
    if (!mnav) return;
    mnav.classList.toggle('is-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
    if (burger) burger.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  if (burger) burger.addEventListener('click', function () { openNav(true); });
  if (mclose) mclose.addEventListener('click', function () { openNav(false); });
  if (mnav) mnav.addEventListener('click', function (e) { if (e.target === mnav) openNav(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') openNav(false); });

  /* reveal ------------------------------------------------------------- */
  var revealables = document.querySelectorAll('.reveal,.reveal-zoom');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revealables.forEach(function (el) { io.observe(el); });
  } else {
    revealables.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* counters ----------------------------------------------------------- */
  function animateCount(el) {
    var target = parseFloat(el.getAttribute('data-count'));
    var dec = parseInt(el.getAttribute('data-dec') || '0', 10);
    var dur = 1100, t0 = null;
    function step(ts) {
      if (!t0) t0 = ts;
      var p = Math.min(1, (ts - t0) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (target * eased).toFixed(dec);
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = target.toFixed(dec);
    }
    if (reduce) { el.textContent = target.toFixed(dec); return; }
    requestAnimationFrame(step);
  }
  var counters = document.querySelectorAll('[data-count]');
  if (counters.length) {
    if ('IntersectionObserver' in window) {
      var cio = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { animateCount(en.target); cio.unobserve(en.target); }
        });
      }, { threshold: 0.4 });
      counters.forEach(function (el) { cio.observe(el); });
    } else {
      counters.forEach(animateCount);
    }
  }

  /* typewriter --------------------------------------------------------- */
  var tw = document.getElementById('tw');
  if (tw) {
    var words = [];
    try { words = JSON.parse(tw.getAttribute('data-words') || '[]'); } catch (e) { words = []; }
    if (!words.length) words = ['خلية'];
    var wi = 0, ci = 0, deleting = false;
    var tick = function () {
      var w = words[wi % words.length];
      if (!deleting) {
        ci++;
        tw.textContent = w.slice(0, ci);
        if (ci >= w.length) { deleting = true; return setTimeout(tick, 1600); }
        return setTimeout(tick, 95);
      }
      ci--;
      tw.textContent = w.slice(0, Math.max(0, ci));
      if (ci <= 0) { deleting = false; wi++; return setTimeout(tick, 260); }
      setTimeout(tick, 45);
    };
    if (reduce) tw.textContent = words[0];
    else setTimeout(tick, 500);
  }

  /* hero parallax ------------------------------------------------------ */
  var visual = document.querySelector('[data-parallax]');
  if (visual && !reduce && window.matchMedia('(min-width: 1081px)').matches) {
    var depthEls = visual.querySelectorAll('[data-depth]');
    visual.addEventListener('mousemove', function (e) {
      var r = visual.getBoundingClientRect();
      var dx = (e.clientX - r.left - r.width / 2) / r.width;
      var dy = (e.clientY - r.top - r.height / 2) / r.height;
      depthEls.forEach(function (el) {
        var d = parseFloat(el.getAttribute('data-depth') || '8');
        el.style.transform = 'translate3d(' + (dx * d) + 'px,' + (dy * d) + 'px,0)';
      });
    });
    visual.addEventListener('mouseleave', function () {
      depthEls.forEach(function (el) { el.style.transform = ''; });
    });
  }

  /* plan 60 cells ------------------------------------------------------ */
  var planGrid = document.getElementById('planGrid');
  if (planGrid) {
    for (var i = 0; i < 60; i++) {
      var c = document.createElement('i');
      c.className = 'plan__cell';
      planGrid.appendChild(c);
    }
    var cells = planGrid.querySelectorAll('.plan__cell');
    var limit = parseInt(planGrid.getAttribute('data-fill') || '60', 10);
    var fill = function () {
      cells.forEach(function (c, idx) {
        if (idx >= limit) return;
        setTimeout(function () { c.classList.add('is-on'); }, reduce ? 0 : idx * 18);
      });
    };
    if ('IntersectionObserver' in window) {
      var pio = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) { fill(); pio.disconnect(); } });
      }, { threshold: 0.35 });
      pio.observe(planGrid);
    } else { fill(); }
    setTimeout(fill, 1600);
  }

  /* toast -------------------------------------------------------------- */
  var toastEl = document.querySelector('.toast');
  var toastTimer = null;
  window.showToast = function (msg) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast';
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-on'); }, 3200);
  };

  /* courses filter ----------------------------------------------------- */
  var grid = document.getElementById('courseGrid');
  if (grid) {
    var chips = document.querySelectorAll('[data-filter]');
    var input = document.getElementById('courseSearch');
    var countEl = document.getElementById('resultsCount');
    var emptyEl = document.getElementById('emptyState');
    var cards = Array.prototype.slice.call(grid.querySelectorAll('.course-card'));
    var activeFilter = 'all';

    function apply() {
      var q = (input && input.value || '').trim().toLowerCase();
      var shown = 0;
      cards.forEach(function (card) {
        var groups = (card.getAttribute('data-group') || '').split(' ');
        var hay = (card.getAttribute('data-search') || card.textContent || '').toLowerCase();
        var okGroup = activeFilter === 'all' || groups.indexOf(activeFilter) > -1;
        var okQ = !q || hay.indexOf(q) > -1;
        var show = okGroup && okQ;
        card.style.display = show ? '' : 'none';
        if (show) shown++;
      });
      if (countEl) countEl.textContent = 'النتايج: ' + shown + ' حصة';
      if (emptyEl) emptyEl.classList.toggle('is-on', shown === 0);
    }
    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        chips.forEach(function (c) { c.classList.remove('is-active'); });
        chip.classList.add('is-active');
        activeFilter = chip.getAttribute('data-filter');
        apply();
      });
    });
    if (input) input.addEventListener('input', apply);
    // honour ?grade= from the home page
    var qp = new URLSearchParams(location.search).get('grade');
    if (qp) {
      var match = document.querySelector('[data-filter="' + qp + '"]');
      if (match) { match.click(); }
    } else { apply(); }
  }

  /* course detail ------------------------------------------------------ */
  var detail = document.getElementById('courseDetail');
  if (detail && window.COURSES) {
    var id = new URLSearchParams(location.search).get('id');
    var course = window.COURSES.filter(function (c) { return c.id === id; })[0] || window.COURSES[0];
    var set = function (sel, val) {
      var el = document.querySelector(sel);
      if (el) el.innerHTML = val;
    };
    document.title = course.title + ' — د. أحمد فايد | الأحياء';
    set('[data-c="title"]', course.title);
    set('[data-c="desc"]', course.desc);
    set('[data-c="grade"]', course.grade);
    set('[data-c="topic"]', course.topic);
    set('[data-c="views"]', course.views + ' مشاهدة');
    set('[data-c="kicker"]', course.grade + '<span class="dot"></span>' + course.topic);
    set('[data-c="body"]', course.long);
    set('[data-c="chapters"]', course.chapters.map(function (ch, i) {
      return '<li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg><span><b>' + (i + 1) + '.</b> ' + ch + '</span></li>';
    }).join(''));
    var cover = document.querySelector('[data-c="cover"]');
    if (cover) { cover.src = 'assets/img/' + course.img; cover.alt = course.title; }
    var watch = document.querySelector('[data-c="watch"]');
    if (watch) watch.href = 'https://www.youtube.com/watch?v=' + course.videoId;
    var related = document.getElementById('relatedGrid');
    if (related) {
      related.innerHTML = window.COURSES.filter(function (c) { return c.id !== course.id; }).slice(0, 3).map(function (c) {
        return '<article class="course-card"><a class="course-card__media" href="course.html?id=' + c.id + '">' +
          '<img src="assets/img/' + c.img + '" alt="' + c.title + '" loading="lazy">' +
          '<span class="badge">' + c.grade + '</span>' +
          '<span class="course-card__play"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg></span></a>' +
          '<div class="course-card__body"><div class="course-card__kicker">' + c.topic + '<span class="dot"></span>' + c.views + ' مشاهدة</div>' +
          '<h3><a href="course.html?id=' + c.id + '">' + c.title + '</a></h3>' +
          '<p>' + c.desc + '</p></div></article>';
      }).join('');
    }
  }

  /* contact form → WhatsApp -------------------------------------------- */
  var form = document.getElementById('contactForm');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = (form.querySelector('[name="name"]') || {}).value || '';
      var grade = (form.querySelector('[name="grade"]') || {}).value || '';
      var msg = (form.querySelector('[name="msg"]') || {}).value || '';
      if (!name.trim() || !msg.trim()) {
        window.showToast('اكتب اسمك وسؤالك الأول');
        return;
      }
      var text = 'السلام عليكم دكتور أحمد، أنا ' + name.trim() +
        (grade ? ' — ' + grade : '') + '.\n' + msg.trim();
      var url = 'https://wa.me/201090980083?text=' + encodeURIComponent(text);
      window.showToast('بنفتح واتساب بالرسالة… (نموذج تجريبي)');
      window.open(url, '_blank', 'noopener');
    });
  }

  /* login (demo) ------------------------------------------------------- */
  var loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var phone = (loginForm.querySelector('[name="phone"]') || {}).value || '';
      if (!phone.trim()) { window.showToast('اكتب رقم الموبايل'); return; }
      try { sessionStorage.setItem('fayed_demo_phone', phone.trim()); } catch (err) {}
      window.location.href = 'welcome.html';
    });
  }

  /* dashboard ---------------------------------------------------------- */
  var ring = document.querySelector('.ring .fg');
  if (ring) {
    var pct = 62;
    setTimeout(function () {
      var c = 2 * Math.PI * 45;
      ring.style.strokeDasharray = c;
      ring.style.strokeDashoffset = c - (c * pct / 100);
    }, 350);
    var who = document.getElementById('whoName');
    if (who) {
      var p = '';
      try { p = sessionStorage.getItem('fayed_demo_phone') || ''; } catch (err) {}
      if (p) who.textContent = 'طالب — ' + p;
    }
  }
})();
