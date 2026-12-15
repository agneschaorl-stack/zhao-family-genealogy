/**
 * 望月長河・趙氏家譜紀事書 — 書冊翻頁與互動控制器
 */
(function () {
  const DATA = window.ZHAO_DATA;

  // 全書順序頁面
  const BOOK_PAGES = [
    { id: 'cover',      vol: '封面', title: '望月長河・趙氏家譜紀事書' },
    { id: 'toc',        vol: '目錄', title: '全書總目' },
    { id: 'preface',    vol: '卷首', title: '輯譜序・寫給趙家世代子孫的話', desc: '趙氏第三代子孫共同輯譜的初心、家族血脈總覽與譜中稱謂說明。' },
    { id: 'migration',  vol: '卷一', title: '遷徙圖・趙氏百年遷徙足跡', desc: '從河北望都出發，歷經保定北京、揚州江陰、山東濟南、東北黑龍江至台灣與美國的六大遷徙足跡。' },
    { id: 'stories',    vol: '卷二', title: '家風記憶・望月情深', desc: '先祖風範、時代烽火、千里重逢與望月思親（2026-10-27）四篇核心家族篇章。' },
    { id: 'tree',       vol: '卷三', title: '五代世系譜・家族人物樹狀圖', desc: '完整呈現第一代至第五代互動世系樹狀圖、人物生平詳卡與旁系外家記載。' },
    { id: 'chronicle',  vol: '卷四', title: '百年大事記（1881—2026）', desc: '大時代歷史 × 大陸故土 × 台灣家園三軌對照，含家族遷徙與重大轉折彩色標註。' },
    { id: 'homecoming', vol: '卷五', title: '千里返鄉・跨海探親紀實', desc: '獨立典藏「1988年5月之後，爸爸多次返鄉」與「1989 媽媽返鄉探親」珍貴影像。' },
    { id: 'gallery',    vol: '卷六', title: '家族影像館（115 幀典藏相簿）', desc: '依年份與十大原始家族資料夾清楚分類，逐幀擺正修復、零重複呈現。' },
    { id: 'colophon',   vol: '封底', title: '跋・望月常圓，薪火相傳' }
  ];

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

  const state = {
    lang: localStorage.getItem('zhao_lang') || 'tc',
    pageId: 'cover',
    history: [],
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

  // 靜態文字繁簡轉換
  const origNodes = new Map();
  function applyStaticLang() {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        const p = node.parentElement;
        if (!p || ['SCRIPT', 'STYLE'].includes(p.tagName)) return NodeFilter.FILTER_REJECT;
        if (p.closest('#tocList, #bookStoryPills, #bookStoriesList, #genealogyTreeRoot, #collateralGrid, #chronicleContainer, #homecomingSwitch, #homecomingBanner, #homecomingGrid, #galleryAlbumFilters, #galleryAlbumBanner, #galleryGrid, #personModalBody, #lbCaption, #langToggle, #pagerIndicator')) {
          return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    let n;
    while ((n = walker.nextNode())) {
      if (!origNodes.has(n)) origNodes.set(n, n.nodeValue);
      n.nodeValue = T(origNodes.get(n));
    }
    const si = document.getElementById('treeSearch');
    if (si) {
      if (!si.dataset.origPh) si.dataset.origPh = si.placeholder;
      si.placeholder = T(si.dataset.origPh);
    }
    document.title = T('望月長河・趙氏家譜紀事書｜河北望都所藥村趙氏五代紀實（1881—2026）');
    document.documentElement.setAttribute('data-lang', state.lang);
    document.documentElement.setAttribute('lang', state.lang === 'sc' ? 'zh-Hans' : 'zh-Hant');
    document.querySelectorAll('[data-lang-btn]').forEach(el => {
      el.classList.toggle('active', el.dataset.langBtn === state.lang);
    });
    updatePagerUI();
    updateMusicUI();
  }

  // ==================== 翻頁控制 ====================
  function goPage(pageId, recordHistory = true, scrollToElId = null) {
    if (!BOOK_PAGES.some(p => p.id === pageId)) return;
    if (recordHistory && state.pageId !== pageId) {
      state.history.push(state.pageId);
      if (state.history.length > 30) state.history.shift();
    }
    state.pageId = pageId;
    document.querySelectorAll('.book-page').forEach(sec => {
      sec.classList.toggle('active', sec.id === `page-${pageId}`);
    });
    document.querySelectorAll('.tb-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.goPage === pageId);
    });
    updatePagerUI();
    if (pageId === 'tree') {
      requestAnimationFrame(centerTreeCanvas);
    }
    if (scrollToElId) {
      requestAnimationFrame(() => {
        const el = document.getElementById(scrollToElId);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function goBack() {
    const prev = state.history.pop() || 'toc';
    goPage(prev, false);
  }

  function updatePagerUI() {
    const idx = BOOK_PAGES.findIndex(p => p.id === state.pageId);
    const cur = BOOK_PAGES[idx] || BOOK_PAGES[0];
    document.getElementById('pagerIndicator').textContent = `${T(cur.vol)}・${T(cur.title)}（${idx + 1} / ${BOOK_PAGES.length}）`;
    document.getElementById('btnPrevPage').disabled = idx <= 0;
    document.getElementById('btnNextPage').disabled = idx >= BOOK_PAGES.length - 1;
  }

  function centerTreeCanvas() {
    const wrap = document.querySelector('.tree-canvas-wrap');
    if (wrap && wrap.scrollWidth > wrap.clientWidth) {
      wrap.scrollLeft = Math.round((wrap.scrollWidth - wrap.clientWidth) / 2);
    }
  }

  // ==================== 目錄渲染（含子篇直達按鈕） ====================
  function renderTOC() {
    const tocWrap = document.getElementById('tocList');
    const chapters = BOOK_PAGES.filter(p => !['cover', 'toc', 'colophon'].includes(p.id));
    tocWrap.innerHTML = chapters.map(ch => {
      let subHtml = '';
      if (ch.id === 'stories') {
        subHtml = `<div class="toc-sublinks">${DATA.stories.map(st =>
          `<button class="toc-sub-btn" data-toc-story="${st.id}">${T(st.num)}・${T(st.title)}</button>`
        ).join('')}</div>`;
      } else if (ch.id === 'homecoming') {
        subHtml = `<div class="toc-sublinks">
          <button class="toc-sub-btn" data-toc-hc="baba">${T('1988年5月之後，爸爸多次返鄉')}</button>
          <button class="toc-sub-btn" data-toc-hc="mama">${T('1989 媽媽返鄉探親')}</button>
        </div>`;
      } else if (ch.id === 'gallery') {
        subHtml = `<div class="toc-sublinks">${GALLERY_ALBUMS.map(a =>
          `<button class="toc-sub-btn" data-toc-album="${a.key}">${T(a.label)}</button>`
        ).join('')}</div>`;
      }
      return `
        <div class="toc-entry">
          <div class="toc-main-row" data-go-page="${ch.id}">
            <span class="toc-vol">${T(ch.vol)}</span>
            <span class="toc-name">${T(ch.title)}</span>
            <span class="toc-dots"></span>
            <span class="toc-go">${T('進入閱讀')} →</span>
          </div>
          <div class="toc-desc">${T(ch.desc)}</div>
          ${subHtml}
        </div>
      `;
    }).join('');
  }

  // ==================== 卷二：家風記憶 ====================
  function renderStories() {
    document.getElementById('bookStoryPills').innerHTML = DATA.stories.map(st => `
      <div class="story-pill-card" data-scroll-story="story-${st.id}">
        <div class="story-num">${T(st.num)}</div>
        <div>
          <div style="font-size:13px;font-weight:700;color:var(--seal-red);font-family:var(--font-sans);">${T(st.tag)}</div>
          <div style="font-size:17.5px;font-weight:700;color:var(--ink);margin:2px 0 4px;">${T(st.title)}</div>
          <div style="font-size:14.5px;color:var(--ink-body);">${T(st.summary)}</div>
        </div>
      </div>
    `).join('');

    document.getElementById('bookStoriesList').innerHTML = DATA.stories.map(st => `
      <article class="story-book-card" id="story-${st.id}">
        <div class="story-img-frame">
          <img src="${st.image}" alt="${T(st.title)}" />
        </div>
        <div class="story-text-col">
          <div class="story-tag">${T(st.tag)}</div>
          <h2 class="story-title">${T(st.title)}</h2>
          <div class="story-sub">${T(st.subtitle)}</div>
          ${st.paragraphs.map(p => `<p>${T(p)}</p>`).join('')}
          <button class="story-link-btn" data-story-view="${st.targetView}" data-story-cat="${st.targetCat}">${T('前往瀏覽相關珍藏影像')} →</button>
        </div>
      </article>
    `).join('');
  }

  // ==================== 卷三：世系樹狀圖 ====================
  const personIndex = new Map();
  function indexTree(node) {
    personIndex.set(node.id, node);
    if (node.children) node.children.forEach(indexTree);
  }
  indexTree(DATA.tree);
  const GEN_LABELS = { 1: '第一代', 2: '第二代', 3: '第三代', 4: '第四代', 5: '第五代' };

  function shortYears(node) {
    const b = (node.birth || '').match(/\d{4}/);
    const d = (node.death || '').match(/\d{4}/);
    if (b && d) return `${b[0]}—${d[0]}`;
    if (b && node.deceased) return `${b[0]}—已故`;
    if (b) return `${b[0]}年生`;
    if (node.deceased) return '已故';
    return '';
  }

  function matchesSearch(node, q) {
    if (!q) return false;
    const hay = [node.name, node.zi, node.role, node.origin, node.birth, node.bio, node.note,
      node.spouse ? node.spouse.name : '', ...(node.spouses ? node.spouses.map(s => s.name) : [])].join(' ');
    const both = hay + (window.ZhaoT2S ? window.ZhaoT2S.toSC(hay) : '');
    return both.toLowerCase().includes(q.toLowerCase());
  }

  function renderTreeNode(node, isRoot = false) {
    if (node.gen > state.depth) return '';
    const isHit = matchesSearch(node, state.search);
    const yrs = shortYears(node);
    let spouseHtml = '';
    if (node.spouses && node.spouses.length) {
      const grandma = node.spouses.find(s => s.role === '奶奶') || node.spouses[node.spouses.length - 1];
      spouseHtml = `<div class="node-spouse"><span style="font-size:11.5px;color:var(--ink-muted);">${T('奶奶')}</span> ${T(grandma.name)}<div style="font-size:11.5px;color:var(--ink-muted);margin-top:2px;">${T('元配趙賀氏・繼室趙葛氏・大伯生母揚州氏')}</div></div>`;
    } else if (node.spouse) {
      spouseHtml = `<div class="node-spouse"><span style="font-size:11.5px;color:var(--ink-muted);">${T(node.spouse.role || '配')}</span> ${T(node.spouse.name)}</div>`;
    }
    const genBadge = node.gen <= 2 ? `${T(GEN_LABELS[node.gen] || '')}${node.role ? '・' + T(node.role) : ''}` : T(node.role || GEN_LABELS[node.gen] || '');
    const card = `<div class="person-node gen-${node.gen} ${isHit ? 'search-hit' : ''}" data-person-id="${node.id}">
      <div class="node-gen-badge">${genBadge}</div>
      <div class="node-name">${T(node.name)}</div>
      ${node.zi ? `<div class="node-zi">${T(node.zi)}</div>` : ''}
      ${yrs ? `<div class="node-years">${T(yrs)}</div>` : ''}
      ${spouseHtml}
    </div>`;
    let kids = node.children || [];
    if (isRoot && state.branch !== 'all') kids = kids.filter(c => c.branch === state.branch);
    const vis = kids.filter(c => c.gen <= state.depth);
    const kidsHtml = vis.length ? `<ul class="tree-ul">${vis.map(c => `<li class="tree-li">${renderTreeNode(c, false)}</li>`).join('')}</ul>` : '';
    return card + kidsHtml;
  }

  function renderTree() {
    document.getElementById('genealogyTreeRoot').innerHTML = `<ul class="tree-ul root-ul"><li class="tree-li">${renderTreeNode(DATA.tree, true)}</li></ul>`;
    requestAnimationFrame(centerTreeCanvas);
    document.getElementById('collateralGrid').innerHTML = DATA.collateral.map(g => `
      <div class="collateral-card">
        <h3>${T(g.group)}</h3>
        ${g.items.map(it => `<div class="collateral-item"><strong>${T(it.title)}</strong><span>${T(it.detail)}</span></div>`).join('')}
      </div>
    `).join('');
  }

  function openPersonModal(personId) {
    const p = personIndex.get(personId);
    if (!p) return;
    const avatar = p.avatar ? `<img class="pm-avatar" src="${p.avatar}" alt="${T(p.name)}" />` : `<div class="pm-seal-avatar">${T(p.name.charAt(0))}</div>`;
    let spousesBlock = '';
    if (p.spouses && p.spouses.length) {
      spousesBlock = `<div class="pm-box"><div style="font-weight:700;color:var(--seal-red);margin-bottom:8px;">${T('配偶記載')}</div>${p.spouses.map(s => `
        <div style="margin-bottom:10px;"><strong>${T(s.role)}：${T(s.name)}</strong>${s.origin ? `（${T(s.origin)}）` : ''}
        ${s.birth ? `<div style="font-size:14px;">${T('生：')}${T(s.birth)}</div>` : ''}
        ${s.death ? `<div style="font-size:14px;">${T('卒：')}${T(s.death)}</div>` : ''}
        ${s.note ? `<div style="font-size:14px;color:var(--ink-muted);">${T(s.note)}</div>` : ''}</div>`).join('')}</div>`;
    } else if (p.spouse) {
      const s = p.spouse;
      spousesBlock = `<div class="pm-box"><div style="font-weight:700;color:var(--seal-red);margin-bottom:6px;">${T(s.role || '配偶')}：${T(s.name)} ${s.zi ? `（${T(s.zi)}）` : ''}</div>
        ${s.origin ? `<div style="font-size:14.5px;">${T('籍貫：')}${T(s.origin)}</div>` : ''}
        ${s.birth ? `<div style="font-size:14.5px;">${T('出生：')}${T(s.birth)}</div>` : ''}
        ${s.death ? `<div style="font-size:14.5px;">${T('辭世：')}${T(s.death)}</div>` : ''}
        ${s.note ? `<div style="font-size:14px;color:var(--ink-muted);margin-top:4px;">${T(s.note)}</div>` : ''}</div>`;
    }
    const kidsBlock = (p.children && p.children.length) ? `<div class="pm-row" style="margin-top:14px;"><strong>${T('子女子輩：')}</strong>${p.children.map(c => T(c.name)).join('、')}</div>` : '';
    const photoBtn = p.photoCategory ? `<button class="story-link-btn" style="margin-top:16px;" data-toc-album="${p.photoCategory}">${T('查看此支脈珍藏影像')} →</button>` : '';
    document.getElementById('personModalBody').innerHTML = `
      <div class="pm-header">${avatar}<div>
        <div class="pm-role">${T(GEN_LABELS[p.gen] || '')}${p.gen <= 2 && p.role ? '・' + T(p.role) : ''}</div>
        <div class="pm-name">${T(p.name)}${p.zi ? `<span class="pm-zi">${T(p.zi)}</span>` : ''}</div>
      </div></div>
      ${p.origin ? `<div class="pm-row"><strong>${T('籍貫居所：')}</strong>${T(p.origin)}</div>` : ''}
      ${p.mother ? `<div class="pm-row"><strong>${T('生母：')}</strong>${T(p.mother)}</div>` : ''}
      ${p.birth ? `<div class="pm-row"><strong>${T('出生：')}</strong>${T(p.birth)}</div>` : ''}
      ${p.death ? `<div class="pm-row"><strong>${T('辭世：')}</strong>${T(p.death)}</div>` : ''}
      ${p.note ? `<div class="pm-row"><strong>${T('備註：')}</strong>${T(p.note)}</div>` : ''}
      ${p.bio ? `<div class="pm-box" style="border-left-color:var(--seal-red);">${T(p.bio)}</div>` : ''}
      ${spousesBlock}${kidsBlock}${photoBtn}
    `;
    const bd = document.getElementById('personModalBackdrop');
    bd.classList.add('open'); bd.setAttribute('aria-hidden', 'false');
  }

  function closePersonModal() {
    const bd = document.getElementById('personModalBackdrop');
    bd.classList.remove('open'); bd.setAttribute('aria-hidden', 'true');
  }

  // ==================== 卷四：百年大事記 ====================
  function renderBadges(badges) {
    if (!badges || !badges.length) return '';
    return `<div class="event-badges">${badges.map(b => `<span class="ev-badge ${b.type}">${T(b.text)}</span>`).join('')}</div>`;
  }

  function renderChronicle() {
    let items = state.era === 'all' ? DATA.chronicle : DATA.chronicle.filter(it => it.era === state.era);
    if (state.cfocus === 'key') items = items.filter(it => it.highlight || (it.badges && it.badges.length));
    else if (state.cfocus === 'migration') items = items.filter(it => it.badges && it.badges.some(b => b.type === 'migration'));

    const box = document.getElementById('chronicleContainer');
    if (state.cview === 'table') {
      box.innerHTML = `<div class="chronicle-table-wrap"><table class="chronicle-table"><thead><tr>
        <th>${T('發生時間與重點標註')}</th><th>${T('大時代歷史背景')}</th>
        <th>${T('家族大事（早年／大陸・1928年前為爺爺經歷）')}</th><th>${T('家族大事（台灣，1949年底起）')}</th>
      </tr></thead><tbody>${items.map(it => `
        <tr class="${it.memorial ? 'is-memorial' : it.highlight ? 'is-highlight' : ''}">
          <td class="col-date">${T(it.date)}<div><span class="col-era-tag">${T(it.eraLabel)}</span></div>${renderBadges(it.badges)}</td>
          <td class="col-history">${it.history ? T(it.history) : '—'}</td>
          <td class="col-mainland">${it.mainland ? T(it.mainland) : '—'}</td>
          <td class="col-taiwan">${it.taiwan ? T(it.taiwan) : '—'}</td>
        </tr>`).join('')}</tbody></table></div>`;
    } else {
      box.innerHTML = `<div class="timeline-vertical">${items.map(it => `
        <div class="tl-card ${it.highlight ? 'is-highlight' : ''}">
          <div class="tl-top"><span class="tl-date">${T(it.date)}</span><span class="col-era-tag">${T(it.eraLabel)}</span>${renderBadges(it.badges)}</div>
          <div class="tl-tracks">
            ${it.history ? `<div class="tl-track-box history"><div class="tl-track-title">${T('大時代背景')}</div>${T(it.history)}</div>` : ''}
            ${it.mainland ? `<div class="tl-track-box"><div class="tl-track-title">${T('早年／大陸故土')}</div>${T(it.mainland)}</div>` : ''}
            ${it.taiwan ? `<div class="tl-track-box taiwan"><div class="tl-track-title">${T('台灣家園')}</div>${T(it.taiwan)}</div>` : ''}
          </div>
        </div>`).join('')}</div>`;
    }
  }

  // ==================== 卷五 & 卷六：照片卡片 ====================
  let currentHCList = [], currentGalList = [];
  function renderPhotoCards(list, gridEl, albumTitle, srcKey) {
    gridEl.innerHTML = list.map((p, idx) => {
      const hasCap = Boolean(p.caption && p.caption.trim());
      return `<article class="photo-card" data-lb-src="${srcKey}" data-lb-idx="${idx}">
        <div class="photo-thumb-wrap"><img src="${p.thumb}" alt="${hasCap ? T(p.caption) : T(albumTitle)}" /></div>
        ${hasCap ? `<div class="photo-meta">${p.year ? `<span class="photo-year-badge">${p.year}</span>` : ''}<div class="photo-cap">${T(p.caption)}</div></div>` : ''}
      </article>`;
    }).join('');
  }

  function renderHomecoming() {
    document.getElementById('homecomingSwitch').innerHTML = ['baba', 'mama'].map(k => {
      const s = HOMECOMING_SECTIONS[k];
      const cnt = DATA.photos.filter(p => p.folders.includes(s.folder)).length;
      return `<button class="hc-tab-card ${state.homecomingTab === k ? 'active' : ''}" data-hctab="${k}">
        <div class="hc-tab-year">${T(s.yearTag)} ・ ${cnt} ${T('幀')}</div>
        <div class="hc-tab-title">${T(s.title)}</div>
        <div class="hc-tab-sub">${T(s.sub)}</div>
      </button>`;
    }).join('');
    const cur = HOMECOMING_SECTIONS[state.homecomingTab];
    currentHCList = DATA.photos.filter(p => p.folders.includes(cur.folder));
    document.getElementById('homecomingBanner').innerHTML = `<div class="album-banner"><h2>${T(cur.title)}</h2><span class="album-banner-desc">${T('共收錄')} ${currentHCList.length} ${T('幀珍藏影像（點擊照片可放大瀏覽）')}</span></div>`;
    renderPhotoCards(currentHCList, document.getElementById('homecomingGrid'), cur.title, 'homecoming');
  }

  function renderGallery() {
    document.getElementById('galleryAlbumFilters').innerHTML = `<span class="filter-label">${T('依年份與大項目檢視：')}</span>` + GALLERY_ALBUMS.map(alb => {
      const cnt = DATA.photos.filter(p => p.folders.includes(alb.key)).length;
      return `<button class="pill-btn ${state.galleryAlbum === alb.key ? 'active' : ''}" data-album="${alb.key}">${T(alb.label)}<span class="pill-count">${cnt}</span></button>`;
    }).join('');
    const cur = GALLERY_ALBUMS.find(a => a.key === state.galleryAlbum) || GALLERY_ALBUMS[0];
    currentGalList = DATA.photos.filter(p => p.folders.includes(cur.key));
    document.getElementById('galleryAlbumBanner').innerHTML = `<div class="album-banner"><h2>${T(cur.label)}</h2><span class="album-banner-desc">${T(cur.desc)} ${T('共')} ${currentGalList.length} ${T('幀')}</span></div>`;
    renderPhotoCards(currentGalList, document.getElementById('galleryGrid'), cur.label, 'gallery');
  }

  // ==================== Lightbox ====================
  function openLightbox(srcKey, idx) {
    const list = srcKey === 'homecoming' ? currentHCList : currentGalList;
    if (!list.length) return;
    state.lightboxList = list;
    state.lightboxIndex = (idx + list.length) % list.length;
    showLB();
    const bd = document.getElementById('lightboxBackdrop');
    bd.classList.add('open'); bd.setAttribute('aria-hidden', 'false');
  }
  function showLB() {
    const it = state.lightboxList[state.lightboxIndex];
    if (!it) return;
    document.getElementById('lbImg').src = it.photo;
    document.getElementById('lbCaption').textContent = it.caption ? T(it.caption) : '';
    document.getElementById('lbCounter').textContent = `${state.lightboxIndex + 1} / ${state.lightboxList.length}`;
  }
  function closeLB() {
    const bd = document.getElementById('lightboxBackdrop');
    bd.classList.remove('open'); bd.setAttribute('aria-hidden', 'true');
  }

  // ==================== 配樂狀態 ====================
  function updateMusicUI() {
    const player = window.ZhaoMusic;
    const btn = document.getElementById('musicToggle');
    const lbl = document.getElementById('musicLabel');
    const ic = document.getElementById('musicIcon');
    const tr = player.tracks[player.trackIndex];
    const tName = state.lang === 'sc' ? tr.nameSC : tr.nameTC;
    btn.classList.toggle('playing', player.isPlaying);
    ic.textContent = player.isPlaying ? '♫' : '♪';
    lbl.textContent = player.isPlaying ? `${tName} (${player.trackIndex + 1}/5)` : T('大提琴五曲・自動播放');
  }
  window.ZhaoMusic.onStateChange = updateMusicUI;

  function renderAll() {
    applyStaticLang();
    renderTOC();
    renderStories();
    renderTree();
    renderChronicle();
    renderHomecoming();
    renderGallery();
  }

  // ==================== 事件綁定 ====================
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-go-back]')) { goBack(); return; }
    const gp = e.target.closest('[data-go-page]');
    if (gp) { goPage(gp.dataset.goPage); return; }

    const ts = e.target.closest('[data-toc-story]');
    if (ts) { goPage('stories', true, `story-${ts.dataset.tocStory}`); return; }

    const ss = e.target.closest('[data-scroll-story]');
    if (ss) {
      const el = document.getElementById(ss.dataset.scrollStory);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    const thc = e.target.closest('[data-toc-hc]');
    if (thc) { state.homecomingTab = thc.dataset.tocHc; renderHomecoming(); goPage('homecoming'); return; }

    const talb = e.target.closest('[data-toc-album]');
    if (talb) { closePersonModal(); state.galleryAlbum = talb.dataset.tocAlbum; renderGallery(); goPage('gallery'); return; }

    const sb = e.target.closest('[data-story-view]');
    if (sb) {
      if (sb.dataset.storyView === 'homecoming') { state.homecomingTab = sb.dataset.storyCat; renderHomecoming(); goPage('homecoming'); }
      else { state.galleryAlbum = sb.dataset.storyCat; renderGallery(); goPage('gallery'); }
      return;
    }

    if (e.target.closest('#btnPrevPage')) {
      const i = BOOK_PAGES.findIndex(p => p.id === state.pageId);
      if (i > 0) goPage(BOOK_PAGES[i - 1].id);
      return;
    }
    if (e.target.closest('#btnNextPage')) {
      const i = BOOK_PAGES.findIndex(p => p.id === state.pageId);
      if (i < BOOK_PAGES.length - 1) goPage(BOOK_PAGES[i + 1].id);
      return;
    }

    if (e.target.closest('#langToggle')) {
      state.lang = state.lang === 'tc' ? 'sc' : 'tc';
      localStorage.setItem('zhao_lang', state.lang);
      renderAll();
      return;
    }
    if (e.target.closest('#musicToggle')) { window.ZhaoMusic.toggle(); updateMusicUI(); return; }

    const bb = e.target.closest('[data-branch]');
    if (bb) { state.branch = bb.dataset.branch; document.querySelectorAll('[data-branch]').forEach(b => b.classList.toggle('active', b === bb)); renderTree(); return; }

    const db = e.target.closest('[data-depth]');
    if (db) { state.depth = Number(db.dataset.depth); document.querySelectorAll('[data-depth]').forEach(b => b.classList.toggle('active', b === db)); renderTree(); return; }

    const pn = e.target.closest('[data-person-id]');
    if (pn) { openPersonModal(pn.dataset.personId); return; }

    const eb = e.target.closest('[data-era]');
    if (eb) { state.era = eb.dataset.era; document.querySelectorAll('[data-era]').forEach(b => b.classList.toggle('active', b === eb)); renderChronicle(); return; }

    const cf = e.target.closest('[data-cfocus]');
    if (cf) { state.cfocus = cf.dataset.cfocus; document.querySelectorAll('[data-cfocus]').forEach(b => b.classList.toggle('active', b === cf)); renderChronicle(); return; }

    const cv = e.target.closest('[data-cview]');
    if (cv) { state.cview = cv.dataset.cview; document.querySelectorAll('[data-cview]').forEach(b => b.classList.toggle('active', b === cv)); renderChronicle(); return; }

    const hcb = e.target.closest('[data-hctab]');
    if (hcb) { state.homecomingTab = hcb.dataset.hctab; renderHomecoming(); return; }

    const ab = e.target.closest('[data-album]');
    if (ab) { state.galleryAlbum = ab.dataset.album; renderGallery(); return; }

    const pc = e.target.closest('[data-lb-idx]');
    if (pc) { openLightbox(pc.dataset.lbSrc, Number(pc.dataset.lbIdx)); return; }

    if (e.target.closest('#personModalClose') || e.target.id === 'personModalBackdrop') { closePersonModal(); return; }
    if (e.target.closest('#lightboxClose') || e.target.id === 'lightboxBackdrop') { closeLB(); return; }
    if (e.target.closest('#lbPrev')) { state.lightboxIndex = (state.lightboxIndex - 1 + state.lightboxList.length) % state.lightboxList.length; showLB(); return; }
    if (e.target.closest('#lbNext')) { state.lightboxIndex = (state.lightboxIndex + 1) % state.lightboxList.length; showLB(); return; }
  });

  document.getElementById('treeSearch').addEventListener('input', (e) => {
    state.search = e.target.value.trim();
    renderTree();
  });

  document.addEventListener('keydown', (e) => {
    const lbOpen = document.getElementById('lightboxBackdrop').classList.contains('open');
    const pmOpen = document.getElementById('personModalBackdrop').classList.contains('open');
    if (e.key === 'Escape') {
      if (lbOpen) closeLB();
      if (pmOpen) closePersonModal();
    } else if (lbOpen && e.key === 'ArrowLeft') {
      state.lightboxIndex = (state.lightboxIndex - 1 + state.lightboxList.length) % state.lightboxList.length; showLB();
    } else if (lbOpen && e.key === 'ArrowRight') {
      state.lightboxIndex = (state.lightboxIndex + 1) % state.lightboxList.length; showLB();
    }
  });

  renderAll();
  window.ZhaoMusic.enableAutoPlay();
})();
