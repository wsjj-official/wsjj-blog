/* /search/ 页面：读 /index.json，支持 ?keyword= 预填 */
(function () {
  'use strict';
  var input = document.getElementById('search-page-input');
  var box = document.getElementById('search-page-results');
  if (!input || !box) return;

  var data = null;
  function load() {
    if (data) return Promise.resolve(data);
    return fetch('/index.json', { credentials: 'omit' })
      .then(function (r) { return r.json(); })
      .then(function (list) { data = list || []; return data; })
      .catch(function () { data = []; return data; });
  }

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function render(q) {
    var terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) { box.innerHTML = ''; return; }
    var hits = data.filter(function (p) {
      var hay = [p.title, (p.tags || []).join(' '), (p.cats || []).join(' '), p.text || ''].join(' ').toLowerCase();
      return terms.every(function (t) { return hay.indexOf(t) !== -1; });
    }).slice(0, 50);
    if (!hits.length) { box.innerHTML = '<p class="search-empty">没有匹配的文章</p>'; return; }
    box.innerHTML = '<p class="search-count">共 ' + hits.length + ' 条结果</p>' + hits.map(function (p) {
      return '<a class="search-item" href="' + esc(p.url) + '">' +
        '<span class="search-item-title">' + esc(p.title) + '</span>' +
        '<span class="search-item-meta">' + esc(p.date || '') + '</span></a>';
    }).join('');
  }

  input.addEventListener('input', function () {
    var q = this.value.trim();
    load().then(function () { render(q); });
  });

  var q0 = new URLSearchParams(location.search).get('keyword') || '';
  if (q0) {
    input.value = q0;
    load().then(function () { render(q0); });
  } else {
    input.focus();
  }
})();
