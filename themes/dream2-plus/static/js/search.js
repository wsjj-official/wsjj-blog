/* 站内搜索：读 /index.json（Hugo 生成的 220 篇文章索引），纯前端过滤，不依赖外部服务。 */
(function () {
  'use strict';

  var panel = document.getElementById('search-panel');
  var toggle = document.querySelector('[data-search-toggle]');
  if (!panel || !toggle) return;

  var input = document.getElementById('search-input');
  var results = document.getElementById('search-results');
  var indexUrl = panel.dataset.index || '/index.json';
  var emptyText = panel.dataset.empty || '没有匹配的文章';

  var index = null;
  var loading = null;
  var active = -1;
  var items = [];

  function loadIndex() {
    if (index) return Promise.resolve(index);
    if (loading) return loading;
    loading = fetch(indexUrl, { credentials: 'omit' })
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      })
      .then(function (data) {
        index = (data || []).map(function (p) {
          return {
            title: p.title || '',
            url: p.url || '',
            date: p.date || '',
            hay: [p.title, (p.tags || []).join(' '), (p.cats || []).join(' '), p.text || '']
              .join(' ')
              .toLowerCase()
          };
        });
        return index;
      })
      .catch(function (err) {
        if (window.console) console.warn('[search] 索引加载失败：', err.message);
        index = [];
        return index;
      });
    return loading;
  }

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function highlight(text, terms) {
    var out = esc(text);
    terms.forEach(function (t) {
      if (!t) return;
      var re = new RegExp('(' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig');
      out = out.replace(re, '<mark>$1</mark>');
    });
    return out;
  }

  function search(q) {
    var terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) return [];
    var hits = [];
    for (var i = 0; i < index.length; i++) {
      var it = index[i];
      var ok = true, score = 0;
      for (var j = 0; j < terms.length; j++) {
        var t = terms[j];
        if (it.hay.indexOf(t) === -1) { ok = false; break; }
        if (it.title.toLowerCase().indexOf(t) !== -1) score += 100;
        if (it.hay.indexOf(t) > it.title.length) score += 1;
        if (it.url.toLowerCase().indexOf(t) !== -1) score += 5;
      }
      if (ok) hits.push({ item: it, score: score });
    }
    hits.sort(function (a, b) { return b.score - a.score; });
    return hits.slice(0, 12).map(function (h) { return h.item; });
  }

  function render(q) {
    if (!q) {
      results.innerHTML = '';
      results.dataset.empty = '1';
      return;
    }
    items = search(q);
    active = items.length ? 0 : -1;
    if (!items.length) {
      results.innerHTML = '<p class="search-empty">' + esc(emptyText) + '</p>';
      return;
    }
    var terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    results.innerHTML = items
      .map(function (it, i) {
        return (
          '<a class="search-item' + (i === 0 ? ' is-active' : '') + '" href="' + esc(it.url) + '" role="option">' +
          '<span class="search-item-title">' + highlight(it.title, terms) + '</span>' +
          '<span class="search-item-meta">' + esc(it.date) + '</span>' +
          '</a>'
        );
      })
      .join('');
  }

  function setActive(next) {
    var nodes = results.querySelectorAll('.search-item');
    if (!nodes.length) return;
    if (active >= 0 && nodes[active]) nodes[active].classList.remove('is-active');
    active = (next + nodes.length) % nodes.length;
    nodes[active].classList.add('is-active');
    if (nodes[active].scrollIntoView) nodes[active].scrollIntoView({ block: 'nearest' });
  }

  function open() {
    panel.hidden = false;
    toggle.setAttribute('aria-expanded', 'true');
    document.body.classList.add('search-open');
    loadIndex().then(function () {
      input.focus();
      render(input.value.trim());
    });
  }

  function close() {
    panel.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('search-open');
  }

  function isOpen() { return !panel.hidden; }

  toggle.addEventListener('click', function () {
    isOpen() ? close() : open();
  });

  input.addEventListener('input', function () {
    var q = this.value.trim();
    if (!index) { loadIndex().then(function () { render(q); }); return; }
    render(q);
  });

  input.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive(active + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(active - 1); }
    else if (e.key === 'Enter') {
      var nodes = results.querySelectorAll('.search-item');
      var target = nodes[active] || nodes[0];
      if (target) { e.preventDefault(); window.location.href = target.getAttribute('href'); }
    } else if (e.key === 'Escape') { close(); }
  });

  document.addEventListener('keydown', function (e) {
    var tag = (document.activeElement && document.activeElement.tagName) || '';
    var typing = /^(INPUT|TEXTAREA|SELECT)$/.test(tag) || (document.activeElement && document.activeElement.isContentEditable);
    if ((e.key === 'k' || e.key === 'K') && (e.ctrlKey || e.metaKey)) {
      e.preventDefault(); isOpen() ? close() : open(); return;
    }
    if (e.key === '/' && !typing && !isOpen()) { e.preventDefault(); open(); return; }
    if (e.key === 'Escape' && isOpen()) close();
  });

  document.addEventListener('click', function (e) {
    if (!isOpen()) return;
    if (panel.contains(e.target) || toggle.contains(e.target)) return;
    close();
  });
})();
