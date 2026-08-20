// 91短视频 · 纯净版（只删广告，播放走原站）v2.0
// 在任意 91 站页面运行：删除广告外链/广告块/悬浮层/弹窗，保留原站全部功能
(function () {
  if (window.__91Clean) return; window.__91Clean = true;

  // 1. 删除广告外链卡片（列表页 imgad 广告块）
  document.querySelectorAll('a[target="_blank"]').forEach(a => {
    const href = a.getAttribute('href') || '';
    if (/^https?:\/\//.test(href) && !/91-short\.org|91honeyp\.com/.test(href)) {
      // 广告外链：整块移除（模块容器 + 间隔）
      let el = a;
      for (let i = 0; i < 4 && el && el.parentElement; i++) {
        const p = el.parentElement;
        if (p.querySelector('img.imgad') || (p.className && /ad|gg|banner/i.test(p.className))) {
          p.remove(); return;
        }
        el = p;
      }
      // 兜底：只移除图片类广告
      const img = a.querySelector('img');
      if (img && /imgad|ad\d/i.test(img.className + (img.getAttribute('data-id') || ''))) a.remove();
    }
  });
  // 删除带 imgad 类的图片及其父容器
  document.querySelectorAll('img.imgad, img[data-id^="ad"]').forEach(img => {
    let el = img;
    for (let i = 0; i < 4 && el && el.parentElement; i++) {
      const p = el.parentElement;
      if (p.querySelector('img')) { p.remove(); break; }
      el = p;
    }
  });

  // 2. 删除悬浮广告层 & 弹窗（常见特征）
  const kill = sel => document.querySelectorAll(sel).forEach(e => e.remove());
  ['.popup', '.ad-pop', '.adfloat', '.float-ad', '[class*="advert"]', '[id*="advert"]',
   '.jc-ads', '#ads', '.ggbox', '.gg-box', '.banner-box', '[class*="banner"]'].forEach(s => {
    try { kill(s); } catch (e) {}
  });

  // 3. 详情页：删除广告 iframe（保留 t2player 播放器 iframe）
  document.querySelectorAll('iframe').forEach(f => {
    const src = f.src || '';
    if (/c4jsrnirobpg|iislm|b26u62v|vu1elrx|\.vip|\.top/.test(src) && !/t2player/.test(src)) {
      f.remove();
    }
  });

  // 4. 删除 18 岁确认弹窗 & 收藏提醒浮窗
  const removeDialogs = () => {
    document.querySelectorAll('.van-dialog, .van-popup, .van-overlay').forEach(e => e.remove());
  };
  removeDialogs();
  setTimeout(removeDialogs, 500);
  setTimeout(removeDialogs, 1500);

  // 5. 详情页：让播放器区域最大化展示（去掉广告位占位）
  const t2 = document.querySelector('iframe[src*="t2player"]');
  if (t2) {
    let el = t2;
    for (let i = 0; i < 5 && el.parentElement; i++) {
      const p = el.parentElement;
      const r = p.getBoundingClientRect();
      if (r.width > 200 && r.height > 100) { p.style.maxWidth = '100%'; break; }
      el = p;
    }
    t2.style.width = '100%';
    t2.style.height = Math.min(window.innerHeight * 0.6, 480) + 'px';
  }

  // 6. 观察 DOM 变化，持续清除新出现的广告（无限滚动加载）
  const mo = new MutationObserver(() => {
    document.querySelectorAll('img.imgad, img[data-id^="ad"]').forEach(img => {
      let el = img, i = 0;
      while (el && el.parentElement && i < 4) {
        const p = el.parentElement;
        if (p.querySelector('img')) { p.remove(); break; }
        el = p; i++;
      }
    });
    document.querySelectorAll('.van-dialog, .van-overlay').forEach(e => e.remove());
  });
  mo.observe(document.body, { childList: true, subtree: true });

  // 7. 提示
  const tip = document.createElement('div');
  tip.textContent = '✓ 纯净模式已开启（广告已隐藏，播放走原站）';
  tip.style.cssText = 'position:fixed;top:10px;left:50%;transform:translateX(-50%);background:rgba(0,0,0,.8);color:#4ade80;font:12px sans-serif;padding:6px 14px;border-radius:20px;z-index:2147483647;pointer-events:none';
  document.body.appendChild(tip);
  setTimeout(() => tip.remove(), 2500);
})();