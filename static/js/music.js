/* 随机音乐播放器：读取 #wsjj-music 上的 data-* 配置。
   - 用 APlayer 的「普通模式」而不是 fixed 模式：fixed 模式会把 .aplayer-info 直接 display:none，
     只剩封面和一个小箭头，看起来像「没有歌单」；普通模式由我们自己把容器固定在左下角。
   - 歌单可以走 Meting 接口，也可以走本站的 playlist.json（data-local），完全不出站。 */
(function () {
  'use strict';

  function normalize(item) {
    return {
      name: item.name || item.title || '未知曲目',
      artist: item.artist || item.author || '未知艺术家',
      url: item.url || '',
      cover: item.cover || item.pic || '',
      lrc: item.lrc || ''
    };
  }

  var MIRRORS = [
    'https://api.injahow.cn/meting/?server=:server&type=:type&id=:id',
    'https://api.qijieya.cn/meting/?server=:server&type=:type&id=:id'
  ];

  function buildApi(tpl, cfg) {
    return String(tpl || '')
      .replace(':server', cfg.server || 'netease')
      .replace(':type', cfg.type || 'playlist')
      .replace(':id', cfg.id || '')
      .replace(':auth', cfg.auth || '')
      .replace(/:r/g, Math.random());
  }

  // 本站歌单快照（static/music/playlist.json）优先；没有配置才去请求接口
  async function fetchLocal(cfg) {
    if (!cfg.local) return null;
    try {
      var res = await fetch(cfg.local, { credentials: 'omit' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      var list = await res.json();
      var tracks = Array.isArray(list) ? list : (list.tracks || []);
      if (tracks.length) return tracks;
      throw new Error('本地歌单为空');
    } catch (e) {
      if (window.console) console.warn('[music] 本地歌单读取失败，改用接口：', e.message);
      return null;
    }
  }

  async function fetchPlaylist(cfg) {
    var local = await fetchLocal(cfg);
    if (local) return local;

    var apis = [cfg.api].concat(MIRRORS).filter(Boolean);
    for (var i = 0; i < apis.length; i++) {
      try {
        var res = await fetch(buildApi(apis[i], cfg), { credentials: 'omit' });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        var list = await res.json();
        if (Array.isArray(list) && list.length) return list;
        throw new Error('歌单为空');
      } catch (e) {
        if (window.console) console.warn('[music] 接口失败，尝试下一个：', apis[i], e.message);
      }
    }
    return [];
  }

  async function init() {
    var holder = document.getElementById('wsjj-music');
    if (!holder || typeof APlayer === 'undefined' || holder.dataset.ready === '1') return;

    var d = holder.dataset;
    var cfg = {
      server: d.server,
      type: d.type,
      id: d.id,
      api: d.api,
      local: d.local,
      theme: d.theme,
      volume: parseFloat(d.volume),
      lyric: d.lyric === 'true'
    };
    var lrcType = cfg.lyric ? 3 : 0; // 0 = 不解析也不显示歌词

    try {
      var list = await fetchPlaylist(cfg);
      var audio = list.map(normalize).filter(function (s) {
        return s.url;
      });
      if (!audio.length) throw new Error('歌单为空');
      if (!cfg.lyric) {
        audio.forEach(function (s) { delete s.lrc; });
      }

      holder.dataset.ready = '1';
      new APlayer({
        container: holder,
        audio: audio,
        // 不用 fixed 模式：它会把信息栏 display:none，只留封面和箭头
        fixed: false,
        autoplay: false,
        preload: 'none',
        theme: cfg.theme || '#2b7a78',
        loop: 'all',
        order: 'random',
        volume: isNaN(cfg.volume) ? 0.6 : cfg.volume,
        mutex: true,
        listFolded: d.listFolded !== 'false',
        listMaxHeight: '200px',
        lrcType: lrcType,
        storageName: 'wsjj-music'
      });

    } catch (err) {
      holder.remove();
      if (window.console) console.warn('[music] 歌单加载失败：', err.message);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
