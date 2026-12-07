/* PJAX：站内跳转不整页刷新，音乐播放器与导航保持在 DOM 中不中断 */
(function () {
  'use strict';

  var SHELL = '#pjax-shell';
  // 站内主机名（模板里少数链接写成绝对地址，如轮播图）
  var siteHost = (function () {
    var m = document.querySelector('meta[property="og:url"], link[rel="canonical"]');
    try { return m ? new URL(m.getAttribute('content') || m.getAttribute('href')).hostname : location.hostname; }
    catch (e) { return location.hostname; }
  })();
  var overlay = null;

  function q(sel, root) { return (root || document).querySelector(sel); }
  function qa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function getOverlay() {
    if (overlay && document.body.contains(overlay)) return overlay;
    overlay = q('.pjax-animation-container');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.className = 'pjax-animation-container';
      overlay.innerHTML = '<div class="orbit-system">' +
        '<div class="orbit orbit-1"></div><div class="orbit orbit-2"></div><div class="orbit orbit-3"></div>' +
        '<div class="planet planet-1"></div><div class="planet planet-2"></div><div class="planet planet-3"></div>' +
        '<div class="sun"></div></div>';
      document.body.appendChild(overlay);
    }
    return overlay;
  }

  function showOverlay() {
    var o = getOverlay();
    o.classList.add('active');
    o.style.transition = 'none';
    o.style.opacity = '1';
    o.style.visibility = 'visible';
    o.style.pointerEvents = 'all';
  }

  function hideOverlay() {
    var o = getOverlay();
    o.classList.remove('active');
    o.style.transition = 'opacity .18s ease';
    o.style.opacity = '0';
    o.style.visibility = 'hidden';
    o.style.pointerEvents = 'none';
  }

  /* 换页后重新绑定：评论、代码复制、分享、目录高亮、导航选中态 */
  function closeDrawer() {
    var so = q('.navbar-slideout');
    var mask = q('.navbar-mask');
    if (so) so.classList.remove('active');
    if (mask) mask.classList.remove('active', 'slideout');
    document.documentElement.classList.remove('disable-scroll');
    document.body.style.overflow = '';
  }

  function initSwiper() {
    var el = q('.card.widget.swiper');
    if (!el || !window.Swiper) return;
    // 已有实例：直接把间距改 0 再刷新，避免出现白色缝隙
    if (el.swiper && el.swiper.params) {
      try {
        el.swiper.params.spaceBetween = 0;
        el.swiper.params.autoplay = { delay: 3000, disableOnInteraction: false, pauseOnMouseEnter: true };
        el.swiper.update();
        el.classList.add('swiper-ready');
        return;
      } catch (e) {}
    }
    try {
      new window.Swiper('.card.widget.swiper', {
        loop: true, parallax: true, effect: 'slide', spaceBetween: 0, speed: 600,
        autoplay: { delay: 3000, disableOnInteraction: false, pauseOnMouseEnter: true },
        pagination: { el: '.swiper-pagination', clickable: true },
        navigation: { nextEl: '.swiper-button-next', prevEl: '.swiper-button-prev' }
      });
      el.classList.add('swiper-ready');
    } catch (e) {}
  }

  function rebind() {
    window.__pjaxCount = (window.__pjaxCount || 0) + 1;
    window.__pjaxPath = location.pathname;
    closeDrawer();
    initSwiper();

    // 移动端：把最新评论搬到作者卡下方
    if (window.innerWidth <= 1024) {
      var host = q('.mobile-profile-wrap');
      var rc = q('.card.widget.recent_comments');
      if (host && rc && !host.contains(rc)) {
        rc.classList.remove('is-hidden', 'is-hidden-all');
        rc.style.cssText = 'display:block;position:static;width:100%;height:auto;margin:.9rem 0 0;';
        host.appendChild(rc);
      }
    }

    // Twikoo
    var box = document.getElementById('comments');
    if (box && typeof window.twikoo !== 'undefined' && window.twikoo.init) {
      var envId = box.getAttribute('data-env') || '';
      var origin = box.getAttribute('data-path-origin') || location.origin;
      var path = origin + (location.pathname.replace(/\/+$/, '') || '/');
      try { window.twikoo.init({ envId: envId, el: '#tcomment', path: path }); } catch (e) {}
    }

    // 代码复制按钮
    qa('.post-content .highlight, .main-content .highlight, article .highlight').forEach(function (block) {
      if (block.querySelector('.copy-code')) return;
      var btn = document.createElement('button');
      btn.className = 'copy-code';
      btn.type = 'button';
      btn.innerHTML = '<i class="ri-file-copy-line"></i>';
      btn.addEventListener('click', function () {
        var code = block.querySelector('pre code') || block.querySelector('pre');
        if (!code) return;
        navigator.clipboard.writeText(code.innerText).then(function () {
          btn.innerHTML = '<i class="ri-check-line"></i>';
          setTimeout(function () { btn.innerHTML = '<i class="ri-file-copy-line"></i>'; }, 1500);
        });
      });
      block.appendChild(btn);
    });

    // 分享按钮
    var url = location.href;
    var title = document.title;
    qa('[data-share]').forEach(function (el) {
      var type = el.getAttribute('data-share');
      el.onclick = function (e) {
        e.preventDefault();
        var link = '';
        if (type === 'weibo') link = 'https://service.weibo.com/share/share.php?url=' + encodeURIComponent(url) + '&title=' + encodeURIComponent(title);
        else if (type === 'qq') link = 'https://connect.qq.com/widget/shareqq/index.html?url=' + encodeURIComponent(url) + '&title=' + encodeURIComponent(title);
        else if (type === 'qzone') link = 'https://sns.qzone.qq.com/cgi-bin/qzshare/cgi_qzshare_onekey?url=' + encodeURIComponent(url) + '&title=' + encodeURIComponent(title);
        else if (type === 'douban') link = 'https://www.douban.com/share/service?href=' + encodeURIComponent(url) + '&name=' + encodeURIComponent(title);
        if (link) window.open(link, '_blank', 'width=720,height=620');
        else if (type === 'copy') {
          navigator.clipboard.writeText(url).then(function () {
            el.classList.add('copied');
            setTimeout(function () { el.classList.remove('copied'); }, 1200);
          });
        }
      };
    });

    // 目录点击跳转 + 滚动高亮
    if (window.__d2Toc && typeof window.__d2Toc.bind === 'function') {
      window.__d2Toc.bind();
    }

    // 导航选中态：主题用的是 .current（含下划线动画）
    var here = location.pathname.replace(/\/+$/, '') || '/';
    var markCurrent = function (links) {
      links.forEach(function (a) {
        var href = (a.getAttribute('href') || '').replace(/\/+$/, '');
        var hit = (href === '' && here === '/') ||
                  (href !== '' && (here === href || here.indexOf(href + '/') === 0));
        a.classList.toggle('current', hit);
      });
    };
    markCurrent(qa('.navbar-nav .item'));
    markCurrent(qa('.navbar-slideout-menu a.item'));
  }

  function swap(html, url, push) {
    var doc = new DOMParser().parseFromString(html, 'text/html');
    var nextShell = doc.querySelector(SHELL);
    var curShell = q(SHELL);
    if (!nextShell || !curShell) { location.href = url; return; }

    // 只替换「主内容」和「左栏」，右栏（音乐播放器所在）完全不动，避免 Meting 重新初始化
    var nextMain = nextShell.querySelector('.column-main');
    var curMain = curShell.querySelector('.column-main');
    if (nextMain && curMain) curMain.replaceWith(nextMain);

    // 左栏不整体替换：主题脚本会把右栏小组件（含音乐播放器）移到左栏，
    // 整体替换会销毁播放器。这里只更新与页面相关的「目录」卡。
    var curLeft = curShell.querySelector('.column-left');
    if (curLeft) {
      var oldToc = curLeft.querySelector('.card.widget.toc');
      var newToc = nextShell.querySelector('.card.widget.toc');
      if (newToc && oldToc) oldToc.replaceWith(newToc);
      else if (newToc && !oldToc) curLeft.insertBefore(newToc, curLeft.firstChild);
      else if (!newToc && oldToc) oldToc.remove();
    }

    // 横幅只在首页有
    var nextBanner = nextShell.querySelector('.banner');
    var curBanner = curShell.querySelector('.banner');
    if (nextBanner) {
      if (curBanner) curBanner.replaceWith(nextBanner);
      else curShell.insertBefore(nextBanner, curShell.firstChild);
    } else if (curBanner) {
      curBanner.remove();
    }

    var nextTitle = doc.querySelector('title');
    if (nextTitle) document.title = nextTitle.textContent;

    if (push) history.pushState({ pjax: 1 }, '', url);

    window.scrollTo(0, 0);
    rebind();
  }

  function navigate(url, push) {
    showOverlay();
    fetch(url, { credentials: 'same-origin', headers: { 'X-Requested-With': 'pjax' } })
      .then(function (r) { return r.text(); })
      .then(function (html) { swap(html, url, push); })
      .catch(function () { location.href = url; })
      .then(function () { setTimeout(hideOverlay, 120); });
  }

  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (!href || href.charAt(0) === '#' || href.indexOf('javascript:') === 0) return;
    if (a.target === '_blank' || a.hasAttribute('download') || a.hasAttribute('data-no-pjax')) return;
    if (a.hostname && a.hostname !== location.hostname && a.hostname !== siteHost) return;
    var url = (a.hostname === location.hostname) ? a.href : (a.pathname + a.search + a.hash);
    if (url.split('#')[0] === location.href.split('#')[0]) return;   // 同页锚点
    e.preventDefault();
    closeDrawer();
    navigate(url, true);
  });

  window.addEventListener('popstate', function () {
    navigate(location.href, false);
  });

  // 给音乐卡打标记：换页时保留这一个 DOM 节点（播放不中断）
  function markMusic() {
    var card = document.querySelector('.card.widget.music');
    if (card) card.setAttribute('data-persist', '1');
  }
  markMusic();

  window.addEventListener('load', function () { markMusic(); rebind(); });
})();
