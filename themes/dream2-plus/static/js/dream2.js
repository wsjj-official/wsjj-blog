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

  /* ---------- 顶部加载进度条 ---------- */
  (function () {
    if (!window.NProgress) return;
    NProgress.configure({ showSpinner: false });
    if (document.readyState !== 'complete') {
      NProgress.start();
      window.addEventListener('load', function () { NProgress.done(); });
    }
  })();

  /* ---------- 鼠标星尘跟随（原主题 cursor_move = fairyDustCursor） ---------- */
  (function () {
    if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) return;
    var canvas = document.createElement('canvas');
    canvas.className = 'fairy-dust';
    canvas.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:9998';
    document.body.appendChild(canvas);
    var ctx = canvas.getContext('2d');
    var dots = [];
    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);
    var last = 0;
    document.addEventListener('mousemove', function (e) {
      var now = Date.now();
      if (now - last < 25) return;
      last = now;
      var theme = getComputedStyle(document.documentElement).getPropertyValue('--theme').trim() || '#50bfff';
      for (var i = 0; i < 2; i++) {
        dots.push({
          x: e.clientX + (Math.random() - .5) * 8,
          y: e.clientY + (Math.random() - .5) * 8,
          r: Math.random() * 2.4 + .8,
          life: 1,
          color: theme
        });
      }
      if (dots.length > 120) dots.splice(0, dots.length - 120);
    });
    (function loop() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (var i = dots.length - 1; i >= 0; i--) {
        var d = dots[i];
        d.life -= 0.02;
        d.y += 0.6;
        d.x += (Math.random() - .5) * 0.6;
        if (d.life <= 0) { dots.splice(i, 1); continue; }
        ctx.globalAlpha = Math.max(0, d.life);
        ctx.fillStyle = d.color;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r * d.life, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(loop);
    })();
  })();

  /* ---------- 页脚加载耗时 ---------- */
  (function () {
    var el = document.querySelector('[data-speed]');
    if (!el || !window.performance) return;
    window.addEventListener('load', function () {
      setTimeout(function () {
        var t = performance.timing || {};
        var ms = (t.loadEventEnd && t.navigationStart) ? (t.loadEventEnd - t.navigationStart) : 0;
        if (!ms) {
          var nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
          ms = nav ? Math.round(nav.duration) : 0;
        }
        el.textContent = ms ? '加载 ' + ms + ' ms' : '加载完成';
      }, 0);
    });
  })();

  /* ---------- 代码复制按钮 ---------- */
  (function () {
    document.querySelectorAll('.main-content.article pre').forEach(function (pre) {
      var host = pre.closest('.highlight') || pre;
      if (host.querySelector(':scope > .copy-code')) return;
      var btn = document.createElement('button');
      btn.className = 'copy-code';
      btn.type = 'button';
      btn.textContent = '复制';
      btn.addEventListener('click', function () {
        var code = pre.querySelector('code');
        var text = code ? code.innerText : pre.innerText;
        if (navigator.clipboard) {
          navigator.clipboard.writeText(text).then(function () {
            btn.textContent = '已复制';
            setTimeout(function () { btn.textContent = '复制'; }, 1500);
          });
        }
      });
      host.appendChild(btn);
    });
  })();

  /* ---------- 分享 ---------- */
  (function () {
    var box = document.querySelector('.post-share');
    if (!box) return;
    var url = encodeURIComponent(box.getAttribute('data-url') || location.href);
    var title = encodeURIComponent(box.getAttribute('data-title') || document.title);
    var map = {
      weibo: 'https://service.weibo.com/share/share.php?url=' + url + '&title=' + title,
      qq: 'https://connect.qq.com/widget/shareqq/index.html?url=' + url + '&title=' + title,
      qzone: 'https://sns.qzone.qq.com/cgi-bin/qzshare/cgi_qzshare_onekey?url=' + url + '&title=' + title,
      douban: 'https://shuo.douban.com/!service/share?href=' + url + '&name=' + title
    };
    box.addEventListener('click', function (e) {
      var a = e.target.closest('[data-share]');
      if (!a) return;
      var kind = a.getAttribute('data-share');
      if (kind === 'copy') {
        if (navigator.clipboard) navigator.clipboard.writeText(decodeURIComponent(url));
        a.querySelector('i').className = 'ri-check-line';
        setTimeout(function () { a.querySelector('i').className = 'ri-link'; }, 1500);
        return;
      }
      if (kind === 'wechat') {
        var tip = document.createElement('div');
        tip.className = 'share-tip';
        tip.textContent = '请复制链接后在微信中打开';
        box.appendChild(tip);
        setTimeout(function () { tip.remove(); }, 2000);
        return;
      }
      if (map[kind]) window.open(map[kind], '_blank', 'width=700,height=560');
    });
  })();

  /* ---------- 目录点击跳转（捕获阶段，抢在主题脚本之前） ---------- */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('.toc-content a[href^="#"], .main-content a[href^="#"]');
    if (!a) return;
    var raw = a.getAttribute('href');
    if (!raw || raw === '#') return;
    var id = raw.slice(1);
    var el = document.getElementById(id) || document.getElementById(decodeURIComponent(id));
    if (!el) return;
    e.preventDefault();
    e.stopPropagation();
    // 用原生 hash 导航（浏览器按 scroll-padding-top 自动留出固定导航高度）
    try {
      window.location.hash = raw;
    } catch (err) {
      el.scrollIntoView({ block: 'start' });
    }
    document.querySelectorAll('.toc-content a').forEach(function (x) { x.classList.remove('active'); });
    a.classList.add('active');
  }, true);

  /* ---------- 目录滚动高亮 ---------- */
  (function () {
    var toc = document.querySelector('.toc-content');
    if (!toc) return;
    var links = [].slice.call(toc.querySelectorAll('a[href^="#"]'));
    if (!links.length) return;
    var heads = links.map(function (a) {
      return document.getElementById(decodeURIComponent(a.getAttribute('href').slice(1)));
    }).filter(Boolean);
    if (!heads.length) return;
    function onScroll() {
      var y = window.scrollY + 120, idx = 0;
      heads.forEach(function (h, i) { if (h.offsetTop <= y) idx = i; });
      links.forEach(function (a, i) { a.classList.toggle('active', i === idx); });
    }
    window.__d2Nav = { onScroll: onScroll, setHidden: setHidden, isMobile: isMobile };
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('scroll', onScroll, { passive: true, capture: true });
    if (document.documentElement) document.documentElement.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  })();

  /* ---------- 页面切换动画（替代 pjax 的过场） ---------- */
  (function () {
    var box = document.createElement('div');
    box.className = 'pjax-animation-container';
    box.innerHTML = '<div class="orbit-system"><div class="orbit orbit-1"></div><div class="orbit orbit-2"></div><div class="orbit orbit-3"></div><div class="planet planet-1"></div><div class="planet planet-2"></div><div class="planet planet-3"></div><div class="sun"></div></div>';
    document.body.appendChild(box);
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a');
      if (!a) return;
      var href = a.getAttribute('href') || '';
      if (a.target === '_blank' || a.hasAttribute('data-not-pjax')) return;
      if (!href || href.charAt(0) === '#' || href.indexOf('javascript:') === 0) return;
      if (a.hostname && a.hostname !== location.hostname) return;
      box.classList.add('active');
      // 直接内联可见性，避免 CSS 变量/优先级问题导致“看不见动画”
      box.style.transition = 'none';
      box.style.opacity = '1';
      box.style.visibility = 'visible';
    });
    window.addEventListener('pageshow', function () {
      box.classList.remove('active');
      box.style.opacity = '';
      box.style.visibility = '';
      box.style.transition = '';
    });
  })();

  /* ---------- 纪念日天数 ---------- */
  (function () {
    document.querySelectorAll('.timelife[data-love-time]').forEach(function (el) {
      var raw = el.getAttribute('data-love-time');
      var d = new Date(raw.length <= 10 ? raw + 'T00:00:00+08:00' : raw);
      if (isNaN(d.getTime())) return;
      var days = Math.floor((Date.now() - d.getTime()) / 86400000);
      el.innerHTML = '已相伴 <b>' + days + '</b> 天';
    });
  })();

  /* 主题切换交给主题自带的 common.js（避免重复绑定导致点击无效） */

  /* ---------- 抽屉菜单 ---------- */
  var slideIcon = document.querySelector('.navbar-slideicon');
  var mask = document.querySelector('.navbar-mask');
  var slideout = document.querySelector('.navbar-slideout');
  function closeSlide() { if (slideout) slideout.classList.remove('open'); if (mask) mask.classList.remove('open'); document.body.classList.remove('nav-open'); }
  if (slideIcon) slideIcon.addEventListener('click', function () {
    var opened = slideout ? slideout.classList.toggle('open') : false;
    if (mask) mask.classList.toggle('open', opened);
    document.body.classList.toggle('nav-open', opened);
  });
  if (mask) mask.addEventListener('click', closeSlide);

  /* ---------- 移动端导航：下滑收起 / 上划弹出 / 点屏幕弹出 ---------- */
  (function () {
    var navbar = document.querySelector('header.navbar');
    if (!navbar) return;
    var lastY = window.pageYOffset || 0;
    var hidden = false;

    function isMobile() { return window.innerWidth <= 1024; }

    function setHidden(v) {
      v = !!v;
      if (v === hidden) return;
      hidden = v;
      navbar.classList.toggle('navbar-auto-hidden', v);
    }

    function onScroll() {
      var y = window.pageYOffset || window.scrollTop || document.documentElement.scrollTop || 0;
      if (!isMobile()) { setHidden(false); lastY = y; return; }
      var delta = y - lastY;
      if (delta > 4 && y > 60) setHidden(true);
      else if (delta < -4) setHidden(false);
      lastY = y;
    }

    window.__d2Nav = { onScroll: onScroll, setHidden: setHidden, isMobile: isMobile };
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('scroll', onScroll, { passive: true, capture: true });
    if (document.documentElement) document.documentElement.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('touchmove', onScroll, { passive: true });

    document.addEventListener('click', function (e) {
      if (!isMobile()) return;
      if (e.target.closest && e.target.closest('header.navbar')) return;
      setHidden(false);
    });

    window.addEventListener('resize', function () { if (!isMobile()) setHidden(false); });
  })();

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
