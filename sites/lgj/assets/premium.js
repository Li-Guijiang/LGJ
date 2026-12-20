/* ==========================================================================
   决赛版 · 轻量脚本（P3）
   只保留顶部滚动进度这一项——随用户滚动变化，不自行运动。
   数字滚动、进度条生长、路由入场动效已全部移除，避免长时间刷题时晃眼。
   ========================================================================== */
(function () {
  'use strict';

  var bar = document.createElement('div');
  bar.id = 'lgjProg';
  document.body.appendChild(bar);

  var ticking = false;

  function paint() {
    ticking = false;
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    var p = max > 0 ? Math.min(1, Math.max(0, h.scrollTop / max)) : 0;
    bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(paint);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  paint();
})();
