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
