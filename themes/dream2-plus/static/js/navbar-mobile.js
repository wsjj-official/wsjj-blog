/* 移动端导航：固定在屏顶，下滑收起 / 上滑弹出（独立文件，避免被其它脚本异常拖累） */
(function () {
  'use strict';

  var navbar = document.querySelector('header.navbar');
  if (!navbar) return;

  var lastY = window.pageYOffset || document.documentElement.scrollTop || 0;
  var hidden = false;

  function isMobile() {
    return window.innerWidth <= 1024;
  }

  function setHidden(v) {
    v = !!v;
    if (v === hidden) return;
    hidden = v;
    navbar.classList.toggle('navbar-auto-hidden', v);
  }

  function currentY() {
    return window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0;
  }

  function onScroll() {
    var y = currentY();
    if (!isMobile()) { setHidden(false); lastY = y; return; }
    var delta = y - lastY;
    if (delta > 4 && y > 60) {
      setHidden(true);        // 向下滑 → 收起
    } else if (delta < -4) {
      setHidden(false);       // 向上滑 → 弹出
    }
    lastY = y;
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  document.addEventListener('scroll', onScroll, { passive: true, capture: true });
  window.addEventListener('touchmove', onScroll, { passive: true });

  window.addEventListener('resize', function () {
    if (!isMobile()) setHidden(false);
  });

  // 抽屉打开时不要动导航
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('.navbar-slideicon')) setHidden(false);
  });
})();




/* 移动端：把「音乐播放」与「最新评论」搬到页面底部（作者卡下方），避免右栏 fixed 定位导致高度为 0 */
(function moveMobileWidgets() {
  if (window.innerWidth > 1024) return;
  var host = document.querySelector('.mobile-profile-wrap');
  if (!host) return;
  ['music', 'recent_comments'].forEach(function (type) {
    var el = document.querySelector('.card.widget.' + type);
    if (!el) return;
    el.classList.remove('is-hidden', 'is-hidden-all');
    el.style.cssText = 'display:block;position:static;width:100%;height:auto;margin:.9rem 0 0;';
    host.appendChild(el);
  });
})();
