/* Live2D 看板娘加载器（对应 live2d-widgets 1.0.1 的 autoload.js，配置见 hugo.toml 的 [params.live2d]）
 * 与旧站 PluginLive2d 的区别：模型走本站 /live2d/models/，不再请求 api.fghrsh.net。 */
(function () {
  'use strict';

  if (window.__wsjjLive2D) return;

  var el = document.getElementById('wsjj-live2d');
  if (!el) return;

  var d = el.dataset;
  var base = d.base || '/live2d/';
  if (!/\/$/.test(base)) base += '/';

  // 和旧站一致：屏幕太窄不加载
  if (d.mobile !== 'true' && window.screen && window.screen.width < 768) return;

  function loadResource(url, type) {
    return new Promise(function (resolve, reject) {
      var tag;
      if (type === 'css') {
        tag = document.createElement('link');
        tag.rel = 'stylesheet';
        tag.href = url;
      } else {
        tag = document.createElement('script');
        // v1 的 waifu-tips.js 是 ES module，里面动态 import ./chunk/*.js
        tag.type = 'module';
        tag.src = url;
      }
      tag.onload = function () { resolve(url); };
      tag.onerror = function () { reject(new Error('加载失败: ' + url)); };
      document.head.appendChild(tag);
    });
  }

  // 旧站 api 模式的模型编号 -> 本站自托管模型编号
  // 旧站 modelId=1（Pio） 对应本站 modelId=0；材质 1-53 -> 本站索引 52
  function migrateLegacyChoice() {
    try {
      if (localStorage.getItem('wsjj-l2d-migrated')) return;
      var mid = localStorage.getItem('modelId');
      if (mid === '1') {
        localStorage.setItem('modelId', '0');
        var tid = parseInt(localStorage.getItem('modelTexturesId'), 10);
        if (isNaN(tid) || tid === 53) localStorage.setItem('modelTexturesId', '52');
      }
      localStorage.setItem('wsjj-l2d-migrated', '1');
    } catch (e) { /* 隐私模式忽略 */ }
  }

  function toBool(v, dflt) {
    if (v === undefined || v === '') return dflt;
    return v === 'true' || v === '1';
  }

  function start() {
    if (window.__wsjjLive2D) return;
    window.__wsjjLive2D = true;

    var tools = (d.tools || '')
      .split(',')
      .map(function (s) { return s.trim(); })
      .filter(Boolean);

    migrateLegacyChoice();

    Promise.all([
      loadResource(base + 'waifu.css', 'css'),
      loadResource(base + 'waifu-tips.js', 'js')
    ])
      .then(function () {
        if (typeof window.initWidget !== 'function') return;
        var cfg = {
          waifuPath: base + 'waifu-tips.json',
          cdnPath: d.cdn,
          cubism2Path: base + 'live2d.min.js',
          tools: tools.length ? tools : undefined,
          drag: toBool(d.drag, true),
          logLevel: 'warn'
        };
        var modelId = parseInt(d.modelId, 10);
        if (!isNaN(modelId)) cfg.modelId = modelId;
        var textureId = parseInt(d.textureId, 10);
        if (!isNaN(textureId)) cfg.modelTexturesId = textureId;
        if (d.cubism5) cfg.cubism5Path = d.cubism5;
        window.initWidget(cfg);
      })
      .catch(function (err) {
        if (window.console) console.warn('[live2d] 看板娘没加载出来：', err.message);
      });
  }

  function schedule() {
    try {
      if (typeof window.requestIdleCallback === 'function') {
        window.requestIdleCallback(start, { timeout: 3000 });
      } else {
        setTimeout(start, 1200);
      }
    } catch (e) {
      setTimeout(start, 1200);
    }
  }

  if (document.readyState === 'complete') {
    schedule();
  } else {
    window.addEventListener('load', schedule, { once: true });
  }
})();
