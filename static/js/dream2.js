/* Dream2 Plus 移植运行时：主题切换 / 轮播 / 纪念日 / 建站时间 / 音乐 / 最新评论 / 抽屉菜单 */
(function () {
  'use strict';

  document.documentElement.classList.add('loaded');

  /* ---------- 导航栏搜索框接入站内搜索 ---------- */
  (function () {
    var box = document.querySelector('.navbar-search input[data-search-input]');
    var toggle = document.querySelector('[data-search-toggle]');
    if (!box || !toggle) return;
    function go() {
      var q = box.value.trim();
      var panel = document.getElementById('search-panel');
      if (!panel || !panel.hidden) return;
      toggle.click();
      var inp = document.getElementById('search-input');
      if (inp) { inp.value = q; inp.dispatchEvent(new Event('input', { bubbles: true })); inp.focus(); }
    }
    box.addEventListener('focus', go);
    box.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); go(); } });
  })();

  /* ---------- 主题切换 ---------- */
  var html = document.documentElement;
  var toggle = document.getElementById('toggle-mode');
  function applyTheme(t) {
    html.classList.toggle('night', t === 'night');
    html.classList.toggle('light', t !== 'night');
    try { localStorage.setItem('dream2-theme', t); } catch (e) {}
  }
  if (toggle) {
    toggle.addEventListener('click', function () {
      applyTheme(html.classList.contains('night') ? 'light' : 'night');
    });
  }

  /* ---------- 抽屉菜单 ---------- */
  var slideIcon = document.querySelector('.navbar-slideicon');
  var mask = document.querySelector('.navbar-mask');
  var slideout = document.querySelector('.navbar-slideout');
  function closeSlide() { if (slideout) slideout.classList.remove('open'); if (mask) mask.classList.remove('open'); }
  if (slideIcon) slideIcon.addEventListener('click', function () {
    if (slideout) slideout.classList.toggle('open');
    if (mask) mask.classList.toggle('open');
  });
  if (mask) mask.addEventListener('click', closeSlide);

  /* ---------- 回到顶部 ---------- */
  var btt = document.getElementById('back-to-top');
  if (btt) {
    btt.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
    window.addEventListener('scroll', function () {
      btt.classList.toggle('show', window.scrollY > 400);
    }, { passive: true });
  }

  /* ---------- 轮播 ---------- */
  var swiperEl = document.querySelector('.card.widget.swiper');
  if (window.Swiper && swiperEl) {
    new window.Swiper('.card.widget.swiper', {
      loop: true,
      autoplay: { delay: 5000, disableOnInteraction: false },
      pagination: { el: '.swiper-pagination', clickable: true },
      navigation: { nextEl: '.swiper-button-next', prevEl: '.swiper-button-prev' },
      parallax: true
    });
    swiperEl.classList.add('swiper-ready');
  }

  /* ---------- 纪念日倒计时 ---------- */
  var cd = document.querySelector('.countdown[data-countdown-date]');
  if (cd) {
    var start = new Date(cd.getAttribute('data-countdown-date') + 'T00:00:00+08:00');
    var days = Math.floor((Date.now() - start.getTime()) / 86400000);
    var target = cd.querySelector('.days');
    if (target && !isNaN(days)) target.textContent = days;
  }

  /* ---------- 建站天数 ---------- */
  var sinceEls = document.querySelectorAll('[data-since]');
  sinceEls.forEach(function (el) {
    var raw = el.getAttribute('data-since');
    var t = new Date(raw);
    if (isNaN(t.getTime())) return;
    var d = Math.floor((Date.now() - t.getTime()) / 86400000);
    el.querySelectorAll('[data-since-days]').forEach(function (n) { n.textContent = d; });
    if (el.classList.contains('timelife')) {
      var span = el.querySelector('[data-since-days]');
      if (span) span.textContent = d;
    }
  });

  /* ---------- 音乐播放器 ---------- */
  var ap = document.getElementById('dream-aplayer');
  if (ap && window.APlayer && window.Meting) {
    var playlistId = ap.getAttribute('data-playlist');
    var mode = ap.getAttribute('data-mode') || 'playlist';
    if (playlistId) {
      fetch('https://api.injahow.cn/meting/?server=netease&type=playlist&id=' + encodeURIComponent(playlistId))
        .then(function (r) { return r.json(); })
        .then(function (list) {
          if (!Array.isArray(list) || !list.length) return;
          var audio = list.map(function (x) {
            return { name: x.name, artist: x.artist, url: x.url, cover: x.pic, lrc: '', theme: '#50bfff' };
          });
          new window.APlayer({
            container: ap,
            audio: audio,
            listFolded: true,
            listMaxHeight: '240px',
            theme: '#50bfff',
            mini: false,
            order: 'random',
            volume: 0.6
          });
        })
        .catch(function () {});
    }
  }

  /* ---------- 最新评论（Twikoo 公共接口） ---------- */
  var rc = document.getElementById('recent-comments');
  if (rc && window.twikoo && window.twikoo.getRecentComments) {
    window.twikoo.getRecentComments({
      envId: rc.getAttribute('data-env'),
      region: '',
      limit: 5,
      pageSize: 5,
      includeReply: false
    }).then(function (list) {
      var ul = rc.querySelector('.menu-list') || rc.querySelector('.recent-comments-list');
      if (!ul) return;
      if (!list || !list.length) { ul.innerHTML = '<li class="empty">还没有评论</li>'; return; }
      ul.innerHTML = list.map(function (c) {
        var url = (c.url || '').replace(/^https?:\/\/[^/]+/, '');
        return '<li><a href="' + url + '#' + (c.id || '') + '"><i class="ri-chat-1-line"></i>' +
          (c.nick || '匿名') + '：' + (c.comment || '').replace(/<[^>]+>/g, '').slice(0, 28) + '</a></li>';
      }).join('');
    }).catch(function () {});
  }
})();
