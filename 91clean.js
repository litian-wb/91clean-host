// 91短视频 · 纯净版 v2.1（删广告脚本+广告元素，播放走原站）
// 在任意 91 站页面运行：删除非站内广告脚本(跳转元凶) + 广告外链/弹窗，保留原站全部功能
(function () {
  if (window.__91CleanV2) return; window.__91CleanV2 = true;

  var STATION = /91-short\.org|91honeyp|dd\.bcdfga|fzqkvu|jiekrrj|bcdfga/i; // 站内白名单

  // 1. 删除非站内广告脚本（跳转/弹广告的元凶）——域名无限变，按白名单反选
  function killAdScripts() {
    document.querySelectorAll('script[src]').forEach(function (s) {
      var src = s.src || '';
      if (/^https?:/i.test(src) && !STATION.test(src)) {
        s.remove();
      }
    });
    // 内联脚本也可能含跳转（QQ浏览器兼容代码等无害，但保险起见只处理明显的）
  }

  // 2. 删除广告外链卡片（列表页 imgad 广告块）
  function killAdLinks() {
    document.querySelectorAll('a[target="_blank"]').forEach(function (a) {
      var href = a.getAttribute('href') || '';
      if (/^https?:\/\//i.test(href) && !/91-short\.org|91honeyp/.test(href)) {
        var el = a;
        for (var i = 0; i < 4 && el && el.parentElement; i++) {
          var p = el.parentElement;
          if (p.querySelector('img.imgad') || (p.className && /ad|gg|banner/i.test(p.className))) {
            p.remove(); return;
          }
          el = p;
        }
        var img = a.querySelector('img');
        if (img && /imgad|ad\d/i.test(img.className + (img.getAttribute('data-id') || ''))) a.remove();
      }
    });
    document.querySelectorAll('img.imgad, img[data-id^="ad"]').forEach(function (img) {
      var el = img;
      for (var i = 0; i < 4 && el && el.parentElement; i++) {
        var p = el.parentElement;
        if (p.querySelector('img')) { p.remove(); break; }
        el = p;
      }
    });
  }

  // 3. 删除悬浮广告层 & 弹窗
  function killPopups() {
    ['.popup', '.ad-pop', '.adfloat', '.float-ad', '[class*="advert"]', '[id*="advert"]',
     '.jc-ads', '#ads', '.ggbox', '.gg-box', '.banner-box', '[class*="banner"]',
     '.van-dialog', '.van-popup', '.van-overlay'].forEach(function (s) {
      try { document.querySelectorAll(s).forEach(function (e) { e.remove(); }); } catch (e) {}
    });
  }

  // 4. 详情页：删除广告 iframe（保留 t2player 播放器 iframe）
  function killAdFrames() {
    document.querySelectorAll('iframe').forEach(function (f) {
      var src = f.src || '';
      if (!/t2player/.test(src) && /c4jsrnirobpg|iislm|b26u62v|vu1elrx|p7qtv4v|lp-is|\.vip|\.top|\.xyz/.test(src)) {
        f.remove();
      }
    });
  }

  // 5. 详情页：播放器区域最大化
  function fixPlayer() {
    var t2 = document.querySelector('iframe[src*="t2player"]');
    if (t2) {
      t2.style.width = '100%';
      t2.style.height = Math.min(window.innerHeight * 0.6, 480) + 'px';
    }
  }

  // 首轮清理
  killAdScripts(); killAdLinks(); killPopups(); killAdFrames(); fixPlayer();

  // 持续清理（无限滚动/延迟加载的新广告）
  var mo = new MutationObserver(function () {
    killAdScripts(); killAdLinks(); killPopups(); killAdFrames();
  });
  mo.observe(document.body, { childList: true, subtree: true });

  // 提示
  var tip = document.createElement('div');
  tip.textContent = '✓ 纯净模式 v2.1（广告脚本已清除）';
  tip.style.cssText = 'position:fixed;top:10px;left:50%;transform:translateX(-50%);background:rgba(0,0,0,.8);color:#4ade80;font:12px sans-serif;padding:6px 14px;border-radius:20px;z-index:2147483647;pointer-events:none';
  document.body.appendChild(tip);
  setTimeout(function () { tip.remove(); }, 2500);
})();