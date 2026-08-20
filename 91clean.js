// 91短视频 · 纯净聚合直看 v1.0
// 用法：在 cn6.91-short.org 任意页面执行本脚本（书签/控制台/油猴）
(function () {
  if (window.__91Clean) return; window.__91Clean = true;
  const API = '/m_sns/short_video/category_home_list';
  const PLAYER = 'https://ha2.dd.bcdfga.com/t2player.html?url=';
  const css = `
#jc-root{position:fixed;inset:0;z-index:2147483647;background:#0d0d12;color:#eee;font:14px/1.5 -apple-system,sans-serif;display:flex;flex-direction:column;overflow:hidden}
#jc-head{display:flex;gap:8px;padding:10px 12px;background:#16161f;border-bottom:1px solid #262633;align-items:center}
#jc-search{flex:1;background:#22222e;border:0;border-radius:8px;padding:8px 12px;color:#fff;font-size:15px;outline:none}
#jc-search:focus{border:1px solid #e64c4c}
#jc-tabs{display:flex;gap:6px;padding:8px 12px;background:#16161f;border-bottom:1px solid #262633;overflow-x:auto}
.jc-tab{background:#22222e;border:0;color:#bbb;border-radius:16px;padding:5px 14px;font-size:13px;white-space:nowrap}
.jc-tab.on{background:#e64c4c;color:#fff}
#jc-grid{flex:1;overflow-y:auto;padding:10px;display:grid;grid-template-columns:repeat(2,1fr);gap:10px;align-content:start}
.jc-card{background:#16161f;border-radius:10px;overflow:hidden;cursor:pointer;position:relative}
.jc-card img{width:100%;aspect-ratio:3/4;object-fit:cover;display:block;background:#22222e}
.jc-card .t{padding:7px 8px;font-size:12.5px;color:#ddd;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:36px}
.jc-card .d{position:absolute;top:6px;right:6px;background:rgba(0,0,0,.7);color:#ff6b6b;font-size:10px;padding:2px 6px;border-radius:8px}
.jc-empty{grid-column:1/-1;text-align:center;color:#666;padding:40px 0}
#jc-loading{position:fixed;inset:0;background:rgba(0,0,0,.9);display:none;align-items:center;justify-content:center;z-index:2147483648}
#jc-loading.on{display:flex}
#jc-player{position:fixed;inset:0;background:#000;z-index:2147483649;display:none;flex-direction:column}
#jc-player.on{display:flex}
#jc-pframe{flex:1;width:100%;border:0;background:#000}
#jc-pbar{display:flex;align-items:center;gap:10px;padding:8px 12px;background:#111}
#jc-pbar button{background:#e64c4c;border:0;color:#fff;border-radius:8px;padding:6px 16px;font-size:13px}
#jc-pbar span{flex:1;font-size:12px;color:#aaa;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#jc-hint{position:absolute;top:50%;left:0;right:0;text-align:center;color:#999;font-size:13px;pointer-events:none;transform:translateY(-50%)}
#jc-close{position:absolute;top:10px;right:12px;z-index:5;background:rgba(0,0,0,.6);border:0;color:#fff;font-size:18px;width:34px;height:34px;border-radius:50%}
`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const cs = document.createElement('script'); cs.src = '/public/worker/crypto-js/crypto-js.js'; document.head.appendChild(cs);
  const root = document.createElement('div'); root.id = 'jc-root';
  root.innerHTML = `
<div id="jc-head"><input id="jc-search" placeholder="搜索短视频、电影…"><button class="jc-tab" id="jc-go" style="background:#e64c4c;color:#fff">搜</button></div>
<div id="jc-tabs">
<button class="jc-tab on" data-cat="new">最新</button>
<button class="jc-tab" data-cat="hot">热门</button>
<button class="jc-tab" data-cat="hd">国产高清</button>
<button class="jc-tab" data-cat="film">AV电影</button>
</div>
<div id="jc-grid"></div>
<div id="jc-loading"><span style="color:#e64c4c;font-size:16px">加载中…</span></div>
<div id="jc-player"><button id="jc-close">✕</button><div id="jc-hint">▶ 点击视频播放（浏览器需允许自动播放）</div><iframe id="jc-pframe" allow="autoplay; encrypted-media" allowfullscreen></iframe><div id="jc-pbar"><button id="jc-back">返回列表</button><span id="jc-title"></span></div></div>`;
  document.body.appendChild(root);
  const $ = id => document.getElementById(id);
  const grid = $('jc-grid'), loading = $('jc-loading'), player = $('jc-player'), pframe = $('jc-pframe');
  let cursor = null, cat = 'new', fetching = false, items = [];
  function parseList(html) {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const next = doc.querySelector('input[name="cc"]');
    const cards = [];
    doc.querySelectorAll('.module-item').forEach(m => {
      const a = m.querySelector('a[href*="/short/"]');
      if (!a) return;
      const id = (a.getAttribute('href') || '').split('/').pop();
      const img = m.querySelector('img');
      const title = (a.getAttribute('title') || img.getAttribute('alt') || '').trim();
      const cover = img ? (img.getAttribute('data-cover') || img.src || '') : '';
      if (id && title) cards.push({ id, title, cover });
    });
    return { cards, next: next ? next.textContent.trim() : null };
  }
  async function loadList(url) {
    if (fetching) return; fetching = true; loading.classList.add('on');
    try {
      const r = await fetch(url, { headers: { 'Accept': 'text/html' } });
      const html = await r.text();
      const { cards, next } = parseList(html);
      cursor = (next && next.startsWith('/')) ? next : null;
      render(cards, true);
    } catch (e) { grid.innerHTML = '<div class="jc-empty">加载失败：' + e.message + '</div>'; }
    finally { fetching = false; loading.classList.remove('on'); }
  }
  function render(cards, replace) {
    if (replace) { grid.innerHTML = ''; items = []; }
    if (!cards.length) { grid.innerHTML += '<div class="jc-empty">没有更多了</div>'; return; }
    cards.forEach(c => {
      items.push(c);
      const card = document.createElement('div'); card.className = 'jc-card';
      card.innerHTML = `<img loading="lazy" data-src="${c.cover}" onerror="this.style.visibility='hidden'"><div class="t">${esc(c.title)}</div><div class="d">▶ 直看</div>`;
      loadCover(card.querySelector('img'), c.cover);
      card.onclick = () => play(c);
      grid.appendChild(card);
    });
  }
  async function doSearch(kw) {
    loading.classList.add('on');
    try {
      const r = await fetch('/search?wd=' + encodeURIComponent(kw), { headers: { 'Accept': 'text/html' } });
      const html = await r.text();
      const { cards } = parseList(html);
      grid.innerHTML = ''; items = []; cursor = null;
      render(cards, false);
    } catch (e) { grid.innerHTML = '<div class="jc-empty">搜索失败</div>'; }
    loading.classList.remove('on');
  }
  function play(c) {
    player.classList.add('on');
    $('jc-title').textContent = c.title + ' — 正在本地转码，请稍候…';
    pframe.style.display = 'none';
    const hint = $('jc-hint'); hint.style.display = 'block'; hint.textContent = '⏳ 转码中…（约30~90秒）完成后自动播放';
    fetch('http://127.0.0.1:8091/dl?id=' + encodeURIComponent(c.id)).then(() => {
      const poll = setInterval(() => {
        fetch('http://127.0.0.1:8091/status?id=' + encodeURIComponent(c.id)).then(r => r.json()).then(s => {
          if (s.status === 'done') {
            clearInterval(poll);
            hint.textContent = '✅ 转码完成，正在打开播放器…';
            location.href = 'minis://workspace/videos/' + c.id + '.mp4';
          } else if (s.status === 'error') {
            clearInterval(poll);
            hint.textContent = '❌ 转码失败：' + s.msg;
          } else {
            hint.textContent = '⏳ ' + (s.msg || '转码中…');
          }
        }).catch(() => {});
      }, 2000);
    }).catch(() => { hint.textContent = '❌ 本地转码服务未启动，请先在 iSH 启动 91server.py'; });
    document.title = c.title;
  }
  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function loadCover(img, url) {
    img.src = url;
    if (!window.CryptoJS || !url) return;
    fetch(url, { mode: 'cors' }).then(r => r.blob()).then(b => {
      const fr = new FileReader();
      fr.onloadend = () => {
        try {
          const base64 = fr.result.split(',')[1];
          const de = CryptoJS.AES.decrypt(base64, CryptoJS.enc.Utf8.parse('Jui7X#cdleN^3eZb'), { mode: CryptoJS.mode.ECB, padding: CryptoJS.pad.NoPadding }).toString(CryptoJS.enc.Base64);
          const bin = atob(de), ab = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) ab[i] = bin.charCodeAt(i);
          img.src = URL.createObjectURL(new Blob([ab], { type: 'image/jpeg' }));
        } catch (e) {}
      };
      fr.readAsDataURL(b);
    }).catch(() => {});
  }
  $('jc-search').addEventListener('keydown', e => { if (e.key === 'Enter') { const kw = $('jc-search').value.trim(); kw ? doSearch(kw) : loadList(API + '?category_type=' + cat + '&cursor=' + (cursor || '')); } });
  $('jc-go').onclick = () => { const kw = $('jc-search').value.trim(); kw ? doSearch(kw) : loadList(API + '?category_type=' + cat + '&cursor=' + (cursor || '')); };
  document.querySelectorAll('.jc-tab:not(#jc-go)').forEach(t => {
    t.onclick = () => {
      if (t.id === 'jc-go') return;
      document.querySelectorAll('.jc-tab').forEach(x => x.classList.remove('on'));
      t.classList.add('on');
      cat = t.dataset.cat; cursor = null;
      const url = cat === 'film' ? '/film' : API + '?category_type=' + cat;
      grid.innerHTML = '';
      if (cat === 'film') { window.location.href = '/film'; return; }
      loadList(url + '&cursor=');
    };
  });
  $('jc-close').onclick = $('jc-back').onclick = () => { pframe.src = ''; player.classList.remove('on'); };
  grid.addEventListener('scroll', () => {
    if (grid.scrollTop + grid.clientHeight > grid.scrollHeight - 300 && cursor && !fetching) loadList(cursor);
  }, { passive: true });
  loadList(API + '?category_type=new&cursor=');
})();
