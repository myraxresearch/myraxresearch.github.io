/* Myrax Research – menu, search, tabs */
(function () {
  var body = document.body;

  /* Dropdowns: hover on desktop (CSS), click/tap everywhere */
  var dds = document.querySelectorAll('.mx-dd');
  function closeAll(except) {
    dds.forEach(function (d) {
      if (d !== except) { d.classList.remove('open'); d.querySelector('.mx-link').setAttribute('aria-expanded', 'false'); }
    });
  }
  dds.forEach(function (dd) {
    var btn = dd.querySelector('.mx-link');
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      var open = !dd.classList.contains('open');
      closeAll(dd);
      dd.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('.mx-dd')) closeAll(); });

  /* Mobile menu */
  var burger = document.querySelector('.mx-burger');
  if (burger) burger.addEventListener('click', function () {
    var open = body.classList.toggle('nav-open');
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  /* Search */
  var pages = window.MX_PAGES || [];
  var root = body.getAttribute('data-root') || '';
  var overlay = document.getElementById('mx-search');
  var input = overlay && overlay.querySelector('input');
  var list = overlay && overlay.querySelector('.mx-results');
  var sel = 0, current = [];
  function norm(s) {
    return (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
  }
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function render() {
    var q = norm(input.value.trim());
    var words = q.split(/\s+/).filter(Boolean);
    current = pages.filter(function (p) {
      var hay = norm(p.t + ' ' + p.g + ' ' + (p.k || ''));
      return words.every(function (w) { return hay.indexOf(w) > -1; });
    }).slice(0, 12);
    sel = 0;
    if (!current.length) { list.innerHTML = '<div class="mx-empty">' + (document.documentElement.lang === 'en' ? 'No results for “' : 'Không tìm thấy kết quả cho “') + esc(input.value) + '”</div>'; return; }
    list.innerHTML = current.map(function (p, i) {
      return '<a class="mx-result' + (i === 0 ? ' sel' : '') + '" href="' + root + p.u + '"><b>' + esc(p.t) + '</b><small>' + esc(p.g) + '</small></a>';
    }).join('');
  }
  function openSearch() { overlay.classList.add('open'); input.value = ''; render(); setTimeout(function () { input.focus(); }, 20); }
  function closeSearch() { overlay.classList.remove('open'); }
  if (overlay) {
    document.querySelectorAll('[data-search]').forEach(function (b) { b.addEventListener('click', openSearch); });
    overlay.addEventListener('click', function (e) { if (e.target === overlay) closeSearch(); });
    input.addEventListener('input', render);
    input.addEventListener('keydown', function (e) {
      var items = list.querySelectorAll('.mx-result');
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (!items.length) return;
        items[sel].classList.remove('sel');
        sel = (sel + (e.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length;
        items[sel].classList.add('sel'); items[sel].scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'Enter' && current[sel]) { location.href = root + current[sel].u; }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { closeSearch(); closeAll(); }
      var typing = /INPUT|TEXTAREA/.test((document.activeElement || {}).tagName);
      if ((e.key === '/' && !typing) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) { e.preventDefault(); openSearch(); }
    });
  }

  /* Tabs (with #hash so each tab can be linked) */
  var tabs = document.querySelectorAll('.tab');
  if (tabs.length) {
    function show(id, push) {
      var found = false;
      tabs.forEach(function (t) {
        var on = t.dataset.tab === id; if (on) found = true;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        document.getElementById('panel-' + t.dataset.tab).hidden = !on;
      });
      if (!found) show(tabs[0].dataset.tab, false);
      else if (push) history.replaceState(null, '', '#' + id);
    }
    tabs.forEach(function (t) { t.addEventListener('click', function () { show(t.dataset.tab, true); }); });
    show((location.hash || '').slice(1) || tabs[0].dataset.tab, false);
    window.addEventListener('hashchange', function () { show(location.hash.slice(1), false); });
  }

  /* Article table of contents: highlight the section being read */
  var tocLinks = document.querySelectorAll('.art-toc a[href^="#"]');
  if (tocLinks.length && 'IntersectionObserver' in window) {
    var map = {};
    tocLinks.forEach(function (a) { map[decodeURIComponent(a.getAttribute('href').slice(1))] = a; });
    var heads = Object.keys(map).map(function (id) { return document.getElementById(id); }).filter(Boolean);
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          tocLinks.forEach(function (a) { a.classList.remove('on'); });
          var a = map[en.target.id]; if (a) a.classList.add('on');
        }
      });
    }, { rootMargin: '-90px 0px -70% 0px' });
    heads.forEach(function (h) { io.observe(h); });
    if (window.matchMedia('(max-width: 980px)').matches) {
      var det = document.querySelector('.art-toc details'); if (det) det.removeAttribute('open');
    }
  }
})();
