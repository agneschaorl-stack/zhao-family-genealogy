/**
 * 望月長河・趙氏家譜 — 互動邏輯控制中心
 */
(function () {
  const DATA = window.ZHAO_DATA;
  const state = {
    lang: localStorage.getItem('zhao_lang') || 'tc',
    view: 'preface',
    viewHistory: [],
    branch: 'all',
    depth: 5,
    search: '',
    era: 'all',
    cfocus: 'all',
    cview: 'table',
    homecomingTab: 'baba',
    galleryAlbum: '紀年大事影像',
    lightboxList: [],
    lightboxIndex: 0
  };

  function T(str) {
    if (!str) return '';
    return state.lang === 'sc' && window.ZhaoT2S ? window.ZhaoT2S.toSC(str) : str;
  }

  const originalTextNodes = new Map();
  function captureAndApplyStaticLang() {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        const p = node.parentElement;
        if (!p || ['SCRIPT', 'STYLE'].includes(p.tagName)) return NodeFilter.FILTER_REJECT;
        if (p.closest('#featuredHeritageGrid, #genealogyTreeRoot, #collateralGrid, #chronicleContainer, #homecomingSwitch, #homecomingBanner, #homecomingGrid, #galleryAlbumFilters, #galleryAlbumBanner, #galleryGrid, #storiesList, #personModalBody, #lbCaption, #langToggle')) {
          return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    let n;
    while ((n = walker.nextNode())) {
      if (!originalTextNodes.has(n)) originalTextNodes.set(n, n.nodeValue);
      n.nodeValue = T(originalTextNodes.get(n));
    }

    const searchInput = document.getElementById('treeSearch');
    if (searchInput) {
      if (!searchInput.dataset.origPh) searchInput.dataset.origPh = searchInput.placeholder;
      searchInput.placeholder = T(searchInput.dataset.origPh);
    }
    document.title = T('望月長河・趙氏家譜｜河北望都所藥村趙氏世代紀實（1881—2026）');
    document.documentElement.setAttribute('data-lang', state.lang);
    document.documentElement.setAttribute('lang', state.lang === 'sc' ? 'zh-Hans' : 'zh-Hant');

    document.querySelectorAll('[data-lang-btn]').forEach(el => {
      el.classList.toggle('active', el.dataset.langBtn === state.lang);
    });
    updateMusicUI();
  }

  function switchView(viewName, recordHistory = true, scrollToId = null) {
    if (recordHistory && state.view !== viewName) {
      state.viewHistory.push(state.view);
      if (state.viewHistory.length > 20) state.viewHistory.shift();
    }
    state.view = viewName;
    document.querySelectorAll('.nav-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.view === viewName);
    });
    document.querySelectorAll('.view-panel').forEach(p => {
      p.classList.toggle('active', p.id === `view-${viewName}`);
    });
    if (viewName === 'tree') {
      requestAnimationFrame(centerTreeCanvas);
    }
    if (scrollToId) {
      requestAnimationFrame(() => {
        const el = document.getElementById(scrollToId);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function goBack() {
    const prev = state.viewHistory.pop() || 'preface';
    switchView(prev, false);
  }

  function centerTreeCanvas() {
    const wrap = document.querySelector('.tree-canvas-wrap');
    if (wrap && wrap.scrollWidth > wrap.clientWidth) {
      wrap.scrollLeft = Math.round((wrap.scrollWidth - wrap.clientWidth) / 2);
    }
  }

  // ==================== 卷首「家風記憶」純文字鮮明主軸導覽 ====================
  function renderFeaturedHeritage() {
    const grid = document.getElementById('featuredHeritageGrid');
    grid.innerHTML = DATA.stories.map(st => `
      <article class="fh-card" data-jump-story="${st.id}">
        <div class="fh-num-seal">${T(st.num)}</div>
        <div class="fh-card-body">
          <div class="fh-card-tag">${T(st.tag)}</div>
          <div class="fh-card-title">${T(st.title)}</div>
          <div class="fh-card-summary">${T(st.summary)}</div>
        </div>
      </article>
    `).join('');
  }

  // ==================== 世系樹狀圖 ====================
  const personIndex = new Map();
  function indexTree(node) {
    personIndex.set(node.id, node);
    if (node.children) node.children.forEach(indexTree);
  }
  indexTree(DATA.tree);

  const GEN_LABELS = { 1: '第一代', 2: '第二代', 3: '第三代', 4: '第四代', 5: '第五代' };

  function shortYears(node) {
    const bMatch = (node.birth || '').match(/\d{4}/);
    const dMatch = (node.death || '').match(/\d{4}/);
    if (bMatch && dMatch) return `${bMatch[0]}—${dMatch[0]}`;
    if (bMatch && node.deceased) return `${bMatch[0]}—已故`;
    if (bMatch) return `${bMatch[0]}年生`;
    if (node.deceased) return '已故';
    return '';
  }

  function matchesSearch(node, q) {
    if (!q) return false;
    const hay = [
      node.name, node.zi, node.role, node.origin, node.birth, node.bio, node.note,
      node.spouse ? node.spouse.name : '',
      ...(node.spouses ? node.spouses.map(s => s.name) : [])
    ].join(' ');
    const hayBoth = hay + (window.ZhaoT2S ? window.ZhaoT2S.toSC(hay) : '');
    return hayBoth.toLowerCase().includes(q.toLowerCase());
  }

  function renderTreeNode(node, isRoot = false) {
    if (node.gen > state.depth) return '';
    const isHit = matchesSearch(node, state.search);
    const yrs = shortYears(node);

    let spouseHtml = '';
    if (node.spouses && node.spouses.length) {
      const grandma = node.spouses.find(s => s.role === '奶奶') || node.spouses[node.spouses.length - 1];
      spouseHtml = `<div class="node-spouse">
        <span class="node-spouse-tag">${T('奶奶')}</span> ${T(grandma.name)}
        <div style="font-size:11.5px;color:var(--ink-muted);margin-top:2px;">${T('元配趙賀氏・繼室趙葛氏・大伯生母揚州氏')}</div>
      </div>`;
    } else if (node.spouse) {
      spouseHtml = `<div class="node-spouse">
        <span class="node-spouse-tag">${T(node.spouse.role || '配')}</span> ${T(node.spouse.name)}
      </div>`;
    }

    const genBadge = node.gen <= 2
      ? `${T(GEN_LABELS[node.gen] || '')}${node.role ? '・' + T(node.role) : ''}`
      : T(node.role || GEN_LABELS[node.gen] || '');

    const cardHtml = `
      <div class="person-node gen-${node.gen} ${isHit ? 'search-hit' : ''}" data-person-id="${node.id}">
        <div class="node-gen-badge">${genBadge}</div>
        <div class="node-name">${T(node.name)}</div>
        ${node.zi ? `<div class="node-zi">${T(node.zi)}</div>` : ''}
        ${yrs ? `<div class="node-years">${T(yrs)}</div>` : ''}
        ${spouseHtml}
      </div>
    `;

    let children = node.children || [];
    if (isRoot && state.branch !== 'all') {
      children = children.filter(c => c.branch === state.branch);
    }
    const visibleChildren = children.filter(c => c.gen <= state.depth);
    let childrenHtml = '';
    if (visibleChildren.length) {
      childrenHtml = `<ul class="tree-ul">${visibleChildren.map(c => `<li class="tree-li">${renderTreeNode(c, false)}</li>`).join('')}</ul>`;
    }
    return cardHtml + childrenHtml;
  }

  function renderTree() {
    const root = document.getElementById('genealogyTreeRoot');
    root.innerHTML = `<ul class="tree-ul root-ul"><li class="tree-li">${renderTreeNode(DATA.tree, true)}</li></ul>`;
    requestAnimationFrame(centerTreeCanvas);

    const colGrid = document.getElementById('collateralGrid');
    colGrid.innerHTML = DATA.collateral.map(g => `
      <div class="collateral-card">
        <h3>${T(g.group)}</h3>
        ${g.items.map(it => `
          <div class="collateral-item">
            <strong>${T(it.title)}</strong>
            <span>${T(it.detail)}</span>
          </div>
        `).join('')}
      </div>
    `).join('');
  }

  function openPersonModal(personId) {
    const p = personIndex.get(personId);
    if (!p) return;
    const body = document.getElementById('personModalBody');

    const avatarHtml = p.avatar
      ? `<img class="pm-avatar" src="${p.avatar}" alt="${T(p.name)}" />`
      : `<div class="pm-seal-avatar">${T(p.name.charAt(0))}</div>`;

    let spousesBlock = '';
    if (p.spouses && p.spouses.length) {
      spousesBlock = `
        <div class="pm-box">
          <div style="font-weight:700;color:var(--seal-red);margin-bottom:8px;">${T('配偶記載')}</div>
          ${p.spouses.map(s => `
            <div style="margin-bottom:10px;">
              <strong>${T(s.role)}：${T(s.name)}</strong>
              ${s.origin ? `（${T(s.origin)}）` : ''}
              ${s.birth ? `<div style="font-size:14px;">${T('生：')}${T(s.birth)}</div>` : ''}
              ${s.death ? `<div style="font-size:14px;">${T('卒：')}${T(s.death)}</div>` : ''}
              ${s.note ? `<div style="font-size:14px;color:var(--ink-muted);">${T(s.note)}</div>` : ''}
            </div>
          `).join('')}
        </div>
      `;
    } else if (p.spouse) {
      const s = p.spouse;
      spousesBlock = `
        <div class="pm-box">
          <div style="font-weight:700;color:var(--seal-red);margin-bottom:6px;">${T(s.role || '配偶')}：${T(s.name)} ${s.zi ? `（${T(s.zi)}）` : ''}</div>
          ${s.origin ? `<div style="font-size:14.5px;">${T('籍貫：')}${T(s.origin)}</div>` : ''}
          ${s.birth ? `<div style="font-size:14.5px;">${T('出生：')}${T(s.birth)}</div>` : ''}
          ${s.death ? `<div style="font-size:14.5px;">${T('辭世：')}${T(s.death)}</div>` : ''}
          ${s.note ? `<div style="font-size:14px;color:var(--ink-muted);margin-top:4px;">${T(s.note)}</div>` : ''}
        </div>
      `;
    }

    const childrenBlock = (p.children && p.children.length)
      ? `<div class="pm-row" style="margin-top:14px;"><strong>${T('子女子輩：')}</strong>${p.children.map(c => T(c.name)).join('、')}</div>`
      : '';

    const photoBtn = p.photoCategory
      ? `<button class="story-link-btn" style="margin-top:16px;" data-open-album="${p.photoCategory}">${T('查看此支脈珍藏影像')} →</button>`
      : '';

    body.innerHTML = `
      <div class="pm-header">
        ${avatarHtml}
        <div>
          <div class="pm-role">${T(GEN_LABELS[p.gen] || '')}${p.gen <= 2 && p.role ? '・' + T(p.role) : ''}</div>
          <div class="pm-name">${T(p.name)}${p.zi ? `<span class="pm-zi">${T(p.zi)}</span>` : ''}</div>
        </div>
      </div>
      ${p.origin ? `<div class="pm-row"><strong>${T('籍貫居所：')}</strong>${T(p.origin)}</div>` : ''}
      ${p.mother ? `<div class="pm-row"><strong>${T('生母：')}</strong>${T(p.mother)}</div>` : ''}
      ${p.birth ? `<div class="pm-row"><strong>${T('出生：')}</strong>${T(p.birth)}</div>` : ''}
      ${p.death ? `<div class="pm-row"><strong>${T('辭世：')}</strong>${T(p.death)}</div>` : ''}
      ${p.note ? `<div class="pm-row"><strong>${T('備註：')}</strong>${T(p.note)}</div>` : ''}
      ${p.bio ? `<div class="pm-box" style="border-left-color:var(--seal-red);">${T(p.bio)}</div>` : ''}
      ${spousesBlock}
      ${childrenBlock}
      ${photoBtn}
    `;

    const bd = document.getElementById('personModalBackdrop');
    bd.classList.add('open');
    bd.setAttribute('aria-hidden', 'false');
  }

  function closePersonModal() {
    const bd = document.getElementById('personModalBackdrop');
    bd.classList.remove('open');
    bd.setAttribute('aria-hidden', 'true');
  }

  // ==================== 百年大事記（含重點事件與遷徙標註） ====================
  function renderBadgesHtml(badges) {
    if (!badges || !badges.length) return '';
    return `<div class="event-badges">${badges.map(b => `<span class="ev-badge ${b.type}">${T(b.text)}</span>`).join('')}</div>`;
  }

  function renderChronicle() {
    const container = document.getElementById('chronicleContainer');
    let items = state.era === 'all'
      ? DATA.chronicle
      : DATA.chronicle.filter(it => it.era === state.era);

    if (state.cfocus === 'key') {
      items = items.filter(it => it.highlight || (it.badges && it.badges.length));
    } else if (state.cfocus === 'migration') {
      items = items.filter(it => it.badges && it.badges.some(b => b.type === 'migration'));
    }

    if (state.cview === 'table') {
      container.innerHTML = `
        <div class="chronicle-table-wrap">
          <table class="chronicle-table">
            <thead>
              <tr>
                <th>${T('發生時間與重點標註')}</th>
                <th>${T('大時代歷史背景')}</th>
                <th>${T('家族大事（早年／大陸・1928年前為爺爺經歷）')}</th>
                <th>${T('家族大事（台灣，1949年底起）')}</th>
              </tr>
            </thead>
            <tbody>
              ${items.map(it => `
                <tr class="${it.memorial ? 'is-memorial' : it.highlight ? 'is-highlight' : ''}">
                  <td class="col-date">
                    ${T(it.date)}
                    <div><span class="col-era-tag">${T(it.eraLabel)}</span></div>
                    ${renderBadgesHtml(it.badges)}
                  </td>
                  <td class="col-history">${it.history ? T(it.history) : '—'}</td>
                  <td class="col-mainland">${it.mainland ? T(it.mainland) : '—'}</td>
                  <td class="col-taiwan">${it.taiwan ? T(it.taiwan) : '—'}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    } else {
      container.innerHTML = `
        <div class="timeline-vertical">
          ${items.map(it => `
            <div class="tl-card ${it.highlight ? 'is-highlight' : ''}">
              <div class="tl-top">
                <span class="tl-date">${T(it.date)}</span>
                <span class="col-era-tag">${T(it.eraLabel)}</span>
                ${renderBadgesHtml(it.badges)}
              </div>
              <div class="tl-tracks">
                ${it.history ? `<div class="tl-track-box history"><div class="tl-track-title">${T('大時代背景')}</div>${T(it.history)}</div>` : ''}
                ${it.mainland ? `<div class="tl-track-box"><div class="tl-track-title">${T('早年／大陸故土')}</div>${T(it.mainland)}</div>` : ''}
                ${it.taiwan ? `<div class="tl-track-box taiwan"><div class="tl-track-title">${T('台灣家園')}</div>${T(it.taiwan)}</div>` : ''}
              </div>
            </div>
          `).join('')}
        </div>
      `;
    }
  }

  // ==================== 通用照片卡片渲染 ====================
  function renderPhotoCards(list, gridEl, albumTitle, sourceKey) {
    gridEl.innerHTML = list.map((p, idx) => {
      const hasCap = Boolean(p.caption && p.caption.trim());
      const altText = hasCap ? T(p.caption) : T(albumTitle);
      return `
        <article class="photo-card" data-lb-src="${sourceKey}" data-lb-idx="${idx}">
          <div class="photo-thumb-wrap">
            <img src="${p.thumb}" alt="${altText}" />
          </div>
          ${hasCap ? `
            <div class="photo-meta">
              ${p.year ? `<span class="photo-year-badge">${p.year}</span>` : ''}
              <div class="photo-cap">${T(p.caption)}</div>
            </div>
          ` : ''}
        </article>
      `;
    }).join('');
  }

  // ==================== 千里返鄉 ====================
  const HOMECOMING_SECTIONS = {
    baba: {
      folder: '爸爸返鄉',
      yearTag: '1988年5月起',
      title: '1988年5月之後，爸爸多次返鄉',
      sub: '闊別故鄉近四十載，爸爸自1988年5月起多次踏上返鄉路，重回濟南徐家花園與望都故里，與兄弟親友重逢團聚。'
    },
    mama: {
      folder: '媽媽返北京',
      yearTag: '1989年8月—9月',
      title: '媽媽返鄉探親',
      sub: '三叔手繪詳盡行程表，媽媽偕同榮珠、榮琳赴北京、望都老家與濟南大伯家，共度1989中秋趙劉兩家大團聚。'
    }
  };

  let currentHomecomingList = [];
  let currentGalleryList = [];

  function renderHomecoming() {
    const sw = document.getElementById('homecomingSwitch');
    sw.innerHTML = ['baba', 'mama'].map(key => {
      const s = HOMECOMING_SECTIONS[key];
      const cnt = DATA.photos.filter(p => p.folders.includes(s.folder)).length;
      return `
        <button class="hc-tab-card ${state.homecomingTab === key ? 'active' : ''}" data-hctab="${key}">
          <div class="hc-tab-year">${T(s.yearTag)} ・ ${cnt} ${T('幀')}</div>
          <div class="hc-tab-title">${T(s.title)}</div>
          <div class="hc-tab-sub">${T(s.sub)}</div>
        </button>
      `;
    }).join('');

    const cur = HOMECOMING_SECTIONS[state.homecomingTab];
    currentHomecomingList = DATA.photos.filter(p => p.folders.includes(cur.folder));

    document.getElementById('homecomingBanner').innerHTML = `
      <div class="album-banner">
        <h2>${T(cur.title)}</h2>
        <span class="album-banner-desc">${T('共收錄')} ${currentHomecomingList.length} ${T('幀珍藏影像（點擊照片可放大瀏覽）')}</span>
      </div>
    `;
    renderPhotoCards(currentHomecomingList, document.getElementById('homecomingGrid'), cur.title, 'homecoming');
  }

  // ==================== 家族影像館 ====================
  const GALLERY_ALBUMS = [
    { key: '紀年大事影像', label: '紀年大事留影（1957—1989）', desc: '依年份由早到晚排列所有附有詳細紀年圖說的珍貴照片。' },
    { key: '爺爺史料', label: '爺爺史料文獻（1903—1927）', desc: '爺爺趙福海（字曉樓）相關史料、傳記與歷史剪影。' },
    { key: '爺爺奶奶照片', label: '爺爺奶奶珍貴留影', desc: '第一代先輩爺爺與奶奶的珍貴容顏與家族合影。' },
    { key: '望月樓', label: '望月樓故園（1986起）', desc: '河北望都「望月樓」家園與親友團聚歡笑紀錄。' },
    { key: '四兄弟合照照片', label: '四兄弟團圓合照', desc: '大伯、爸爸、三叔、四叔跨越海峽重逢的經典合照。' },
    { key: '大姑家照片', label: '大姑家照片（望都）', desc: '長女大姑趙秀欒與谷家村親人珍貴留影。' },
    { key: '大伯家照片', label: '大伯家照片（濟南）', desc: '長子大伯趙相萬一家於濟南的珍貴留影。' },
    { key: '台灣家人照片', label: '台灣家人照片（花蓮・台北）', desc: '次子爸爸一家在台灣花蓮、富田與台北的生活點滴。' },
    { key: '三叔家照片', label: '三叔家照片（哈爾濱・北京・洛杉磯）', desc: '三子三叔趙濟生一家於東北哈爾濱、北京與洛杉磯的珍貴留影。' },
    { key: '四叔家照片', label: '四叔家照片（望都・濟南）', desc: '四子四叔趙俊生一家於望都故里與濟南的珍貴留影。' }
  ];

  function renderGallery() {
    const filterWrap = document.getElementById('galleryAlbumFilters');
    filterWrap.innerHTML = `<span class="filter-label">${T('依年份與大項目檢視：')}</span>` + GALLERY_ALBUMS.map(alb => {
      const cnt = DATA.photos.filter(p => p.folders.includes(alb.key)).length;
      return `<button class="pill-btn ${state.galleryAlbum === alb.key ? 'active' : ''}" data-album="${alb.key}">${T(alb.label)}<span class="pill-count">${cnt}</span></button>`;
    }).join('');

    const cur = GALLERY_ALBUMS.find(a => a.key === state.galleryAlbum) || GALLERY_ALBUMS[0];
    currentGalleryList = DATA.photos.filter(p => p.folders.includes(cur.key));

    document.getElementById('galleryAlbumBanner').innerHTML = `
      <div class="album-banner">
        <h2>${T(cur.label)}</h2>
        <span class="album-banner-desc">${T(cur.desc)} ${T('共')} ${currentGalleryList.length} ${T('幀')}</span>
      </div>
    `;

    renderPhotoCards(currentGalleryList, document.getElementById('galleryGrid'), cur.label, 'gallery');
  }

  // ==================== Lightbox ====================
  function openLightbox(sourceKey, idx) {
    const list = sourceKey === 'homecoming' ? currentHomecomingList : currentGalleryList;
    if (!list.length) return;
    state.lightboxList = list;
    state.lightboxIndex = (idx + list.length) % list.length;
    showLightboxFrame();
    const bd = document.getElementById('lightboxBackdrop');
    bd.classList.add('open');
    bd.setAttribute('aria-hidden', 'false');
  }

  function showLightboxFrame() {
    const item = state.lightboxList[state.lightboxIndex];
    if (!item) return;
    document.getElementById('lbImg').src = item.photo;
    document.getElementById('lbCaption').textContent = item.caption ? T(item.caption) : '';
    document.getElementById('lbCounter').textContent = `${state.lightboxIndex + 1} / ${state.lightboxList.length}`;
  }

  function closeLightbox() {
    const bd = document.getElementById('lightboxBackdrop');
    bd.classList.remove('open');
    bd.setAttribute('aria-hidden', 'true');
  }

  // ==================== 家風記憶 ====================
  function renderStories() {
    const wrap = document.getElementById('storiesList');
    wrap.innerHTML = DATA.stories.map(st => `
      <article class="story-card" id="story-${st.id}">
        <div class="story-img-col ${st.containImage ? 'contain-img' : ''}">
          <img src="${st.image}" alt="${T(st.title)}" />
        </div>
        <div class="story-body">
          <div class="story-tag">${T(st.tag)}</div>
          <h2 class="story-title">${T(st.title)}</h2>
          <div class="story-sub">${T(st.subtitle)}</div>
          ${st.paragraphs.map(para => `<p>${T(para)}</p>`).join('')}
          <button class="story-link-btn" data-story-view="${st.targetView}" data-story-cat="${st.targetCat}">${T('前往瀏覽相關珍藏影像')} →</button>
        </div>
      </article>
    `).join('');
  }

  // ==================== 音樂控制 UI（五首自動輪播） ====================
  function updateMusicUI() {
    const player = window.ZhaoMusic;
    const widget = document.getElementById('musicWidget');
    const label = document.getElementById('musicLabel');
    const icon = document.getElementById('musicIcon');
    const track = player.tracks[player.trackIndex];
    const tName = state.lang === 'sc' ? track.nameSC : track.nameTC;

    widget.classList.toggle('playing', player.isPlaying);
    icon.textContent = player.isPlaying ? '♫' : '♪';
    label.textContent = player.isPlaying
      ? `${tName} (${player.trackIndex + 1}/5)`
      : T('大提琴五曲・自動播放');
  }

  window.ZhaoMusic.onStateChange = updateMusicUI;

  function renderAll() {
    captureAndApplyStaticLang();
    renderFeaturedHeritage();
    renderTree();
    renderChronicle();
    renderHomecoming();
    renderGallery();
    renderStories();
  }

  // ==================== 事件綁定 ====================
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-go-back]')) { goBack(); return; }

    const navBtn = e.target.closest('.nav-btn');
    if (navBtn) { switchView(navBtn.dataset.view); return; }

    const jumpBtn = e.target.closest('[data-jump]');
    if (jumpBtn) { switchView(jumpBtn.dataset.jump); return; }

    const jumpStory = e.target.closest('[data-jump-story]');
    if (jumpStory) { switchView('stories', true, `story-${jumpStory.dataset.jumpStory}`); return; }

    if (e.target.closest('#brandHome')) { switchView('preface'); return; }

    if (e.target.closest('#langToggle')) {
      state.lang = state.lang === 'tc' ? 'sc' : 'tc';
      localStorage.setItem('zhao_lang', state.lang);
      renderAll();
      return;
    }

    if (e.target.closest('#musicToggle')) {
      window.ZhaoMusic.toggle();
      updateMusicUI();
      return;
    }

    if (e.target.closest('#trackSwitch')) {
      window.ZhaoMusic.switchTrack(window.ZhaoMusic.trackIndex + 1);
      if (!window.ZhaoMusic.isPlaying) window.ZhaoMusic.play();
      updateMusicUI();
      return;
    }

    const branchBtn = e.target.closest('[data-branch]');
    if (branchBtn) {
      state.branch = branchBtn.dataset.branch;
      document.querySelectorAll('[data-branch]').forEach(b => b.classList.toggle('active', b === branchBtn));
      renderTree();
      return;
    }

    const depthBtn = e.target.closest('[data-depth]');
    if (depthBtn) {
      state.depth = Number(depthBtn.dataset.depth);
      document.querySelectorAll('[data-depth]').forEach(b => b.classList.toggle('active', b === depthBtn));
      renderTree();
      return;
    }

    const personNode = e.target.closest('[data-person-id]');
    if (personNode) { openPersonModal(personNode.dataset.personId); return; }

    const eraBtn = e.target.closest('[data-era]');
    if (eraBtn) {
      state.era = eraBtn.dataset.era;
      document.querySelectorAll('[data-era]').forEach(b => b.classList.toggle('active', b === eraBtn));
      renderChronicle();
      return;
    }

    const cfocusBtn = e.target.closest('[data-cfocus]');
    if (cfocusBtn) {
      state.cfocus = cfocusBtn.dataset.cfocus;
      document.querySelectorAll('[data-cfocus]').forEach(b => b.classList.toggle('active', b === cfocusBtn));
      renderChronicle();
      return;
    }

    const cviewBtn = e.target.closest('[data-cview]');
    if (cviewBtn) {
      state.cview = cviewBtn.dataset.cview;
      document.querySelectorAll('[data-cview]').forEach(b => b.classList.toggle('active', b === cviewBtn));
      renderChronicle();
      return;
    }

    const hcBtn = e.target.closest('[data-hctab]');
    if (hcBtn) {
      state.homecomingTab = hcBtn.dataset.hctab;
      renderHomecoming();
      return;
    }

    const albumBtn = e.target.closest('[data-album]');
    if (albumBtn) {
      state.galleryAlbum = albumBtn.dataset.album;
      renderGallery();
      return;
    }

    const openAlbumBtn = e.target.closest('[data-open-album]');
    if (openAlbumBtn) {
      closePersonModal();
      state.galleryAlbum = openAlbumBtn.dataset.openAlbum;
      renderGallery();
      switchView('gallery');
      return;
    }

    const storyBtn = e.target.closest('[data-story-view]');
    if (storyBtn) {
      const tv = storyBtn.dataset.storyView;
      const tc = storyBtn.dataset.storyCat;
      if (tv === 'homecoming') {
        state.homecomingTab = tc;
        renderHomecoming();
        switchView('homecoming');
      } else {
        state.galleryAlbum = tc;
        renderGallery();
        switchView('gallery');
      }
      return;
    }

    const photoCard = e.target.closest('[data-lb-idx]');
    if (photoCard) {
      openLightbox(photoCard.dataset.lbSrc, Number(photoCard.dataset.lbIdx));
      return;
    }

    if (e.target.closest('#personModalClose') || e.target.id === 'personModalBackdrop') {
      closePersonModal();
      return;
    }

    if (e.target.closest('#lightboxClose') || e.target.id === 'lightboxBackdrop') {
      closeLightbox();
      return;
    }

    if (e.target.closest('#lbPrev')) {
      state.lightboxIndex = (state.lightboxIndex - 1 + state.lightboxList.length) % state.lightboxList.length;
      showLightboxFrame();
      return;
    }
    if (e.target.closest('#lbNext')) {
      state.lightboxIndex = (state.lightboxIndex + 1) % state.lightboxList.length;
      showLightboxFrame();
      return;
    }
  });

  document.getElementById('treeSearch').addEventListener('input', (e) => {
    state.search = e.target.value.trim();
    renderTree();
  });

  document.addEventListener('keydown', (e) => {
    const lbOpen = document.getElementById('lightboxBackdrop').classList.contains('open');
    const pmOpen = document.getElementById('personModalBackdrop').classList.contains('open');
    if (e.key === 'Escape') {
      if (lbOpen) closeLightbox();
      if (pmOpen) closePersonModal();
    } else if (lbOpen && e.key === 'ArrowLeft') {
      state.lightboxIndex = (state.lightboxIndex - 1 + state.lightboxList.length) % state.lightboxList.length;
      showLightboxFrame();
    } else if (lbOpen && e.key === 'ArrowRight') {
      state.lightboxIndex = (state.lightboxIndex + 1) % state.lightboxList.length;
      showLightboxFrame();
    }
  });

  renderAll();
  window.ZhaoMusic.enableAutoPlay();
})();
