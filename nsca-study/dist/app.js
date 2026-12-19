(() => {
  const $=s=>document.querySelector(s);
  const chapters = window.NSCA_CHAPTERS;
  const videos = window.NSCA_VIDEOS;
  const practice = window.NSCAPractice;
  const bank = practice.enrich(window.NSCA_QUIZZES || {});
  const chaptersById = new Map(chapters.map(c => [c.id, c]));
  const sections = [...new Set(chapters.map(c => c.section))].map(name => ({
    name, chapters: chapters.filter(c => c.section === name)
  }));
  const questionCount = Object.values(bank).reduce((count, questions) => count + questions.length, 0);
  const moduleNames=['运动科学基础','咨询与评估','训练技术与方案','特殊人群与运动员','执业与运营'];
  const modules=['基础生理与力学','从咨询到体测','训练动作与处方','不同人群的训练','教练执业实践'];
  const progress = window.NSCAStudyProgress.create(bank, practice.order);
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const num=n=>String(n).padStart(2,'0');
  const main=$('#main');
  let filter = '', videoFilter = '全部';
  let activeRoute, disposePage;
  const chapterLink=(c,html)=>`<a href="#chapter/${c.id}">${html}</a>`;
  const pdfHref=p=>`${window.NSCASources.book(1).url}#page=${Number(p)+2}`;
  const pdfLink=(p,label)=>`<a class="inline-link" href="${esc(pdfHref(p))}" target="_blank" rel="noopener">${esc(label)} ↗</a>`;
  const sectionHead=(small,big,extra='')=>`<div class="section-title"><div><p class="eyebrow">${small}</p><h2>${big}</h2></div>${extra}</div>`;
  function layoutNav() {
    const { page: mode, chapter } = activeRoute;
    const id = chapter?.id;
    const active=mode==='chapter'?'home':mode==='retry'?'review':mode;
    const testing=mode==='quiz';
    const quizTab=$('[data-nav="quiz"]');
    $('[data-nav="sources"]').href=id?`#sources/${id}`:'#sources';
    quizTab.href=mode==='chapter'?`#quiz/${id}`:'#quiz';
    quizTab.title=mode==='chapter'?`进入第 ${id} 章测验`:'选择测验章节';
    $('.side-head h2').textContent=testing?'测验目录':'学习目录';
    $('#index-dialog h2').textContent=testing?'测验目录':'教材目录';
    $('#open-index').setAttribute('aria-label',testing?'打开测验目录':'打开教材目录');
    const chapterNav = sections.map(({ name, chapters }, index) => {
      const open = chapter ? chapter.section === name : index === 0;
      const links = chapters.map(c => {
        const done = testing ? progress.summary(c.id).done : progress.isRead(c.id);
        return `<a href="#${testing ? 'quiz' : 'chapter'}/${c.id}" class="${id === c.id ? 'is-current' : ''}">
          <b>${num(c.id)}</b><span>${esc(c.title)}</span>${done ? '<i>✓</i>' : ''}</a>`;
      }).join('');
      return `<details ${open ? 'open' : ''}><summary><span>${esc(name)}</span></summary>${links}</details>`;
    }).join('');
    $('#chapter-nav').innerHTML=chapterNav;$('#mobile-chapters').innerHTML=chapterNav;
    document.querySelectorAll('[data-nav]').forEach(a=>{
      const selected=a.dataset.nav===active;
      a.classList.toggle('current',selected);
      if(selected)a.setAttribute('aria-current','page');
      else a.removeAttribute('aria-current');
    });
    updateMistakeCount();
  }
  function updateMistakeCount() {
    const count = progress.mistakes().length;
    const badge = $('#nav-wrong');
    badge.textContent = count;
    badge.hidden = !count;
  }
  function videoCards(items){return `<div class="video-grid">${items.map(v=>`<button class="video-card" data-video="${v.id}"><span class="video-type">▷ &nbsp; ${esc(v.source)}频道视频</span><strong>${esc(v.title)}</strong><small>${esc(v.creator)}</small><p>${esc(v.note)}</p><span class="tags">${v.chapters.map(n=>'第 '+n+' 章').join(' · ')}</span></button>`).join('')}</div>`;}
  let atlasReady;
  function mountAnatomy(host, options, preview=false){
    let active=true, stop;
    host.classList.add('atlas-pending');
    host.setAttribute('aria-busy','true');
    const load=()=>{
      if(!atlasReady)atlasReady=new Promise(resolve=>{
        const script=document.createElement('script');
        script.src='anatomy-atlas.js?v=26b';
        script.onload=()=>resolve(true);
        script.onerror=()=>resolve(false);
        document.head.append(script);
      });
      atlasReady.then(loaded=>{
        if(!active)return;
        host.classList.remove('atlas-pending');
        host.removeAttribute('aria-busy');
        stop=preview?window.NSCAAnatomy.mountPreview(host):window.NSCAAnatomy.mount(host,options);
        if(!loaded&&!preview){
          const note=document.createElement('p');
          note.textContent='精细图谱未能读取，当前显示基础模型。重新载入页面可重试。';
          const target = options.compact ? host : host.querySelector('.na-panel');
          target.prepend(note);
        }
      });
    };
    const observer=new IntersectionObserver(entries=>{
      if(entries.some(entry=>entry.isIntersecting)){observer.disconnect();load();}
    },{rootMargin:'240px'});
    observer.observe(host);
    return ()=>{active=false;observer.disconnect();stop?.();};
  }
  function home(){
    const last = chaptersById.get(Number(progress.last)) || chapters[0];
    const read = chapters.filter(c => progress.isRead(c.id)).length;
    main.innerHTML=`<section class="hero"><div class="hero-copy"><p class="eyebrow">私人教练认证备考 · 卷一</p><h1>NSCA-CPT<br><span>训练学研习室</span></h1><p class="hero-desc">转动人体模型，分步观察动作，再用章节练习检验理解。</p><div class="hero-actions"><a class="button lime" href="#chapter/${last.id}">${progress.last?'继续学习':'开始第 1 章'}</a><a class="button ghost" href="#anatomy">探索 3D 人体</a></div></div><div class="hero-scene"><div class="orbit"></div><div id="hero-model"></div><div class="scene-caption"><i></i> 肌肉系统 · 三维视图</div></div></section>
    <div class="stats"><div><strong>${chapters.length}</strong><span>教材章节</span></div><div><strong>${questionCount}</strong><span>原创练习</span></div><div><strong>${Object.keys(window.NSCAChapterViews).length}</strong><span>章节主题图解</span></div><div><strong>${read}<small> / ${chapters.length}</small></strong><span>已学章节</span></div></div>
    ${sectionHead('卷一 · 课程索引','按篇章学习','<button class="text-button" data-action="all">展开全部章节</button>')}
    <div class="modules">${sections.map(({ name, chapters: cs }, i) => `<details class="module" ${i===0?'open':''}><summary><span class="module-index">${num(i+1)}</span><span><small>第 ${cs[0].id}–${cs.at(-1).id} 章</small><strong>${esc(moduleNames[i]||name)}</strong></span><span class="module-meta">${esc(modules[i])}</span></summary><div class="module-list">${cs.map(c=>chapterLink(c,`<b>${num(c.id)}</b><span>${esc(c.title)}</span><small>${bank[c.id]?.length||0} 题</small>`)).join('')}</div></details>`).join('')}</div>`;
    return mountAnatomy($('#hero-model'), {}, true);
  }
  function figure(f){
    return `<article class="figure"><h2>${esc(f.title)}</h2><p>${esc(f.description)}</p>${f.type==='flow'?`<ol class="flow">${f.steps.map(s=>`<li><strong>${esc(s.title)}</strong><span>${esc(s.text)}</span></li>`).join('')}</ol>`:`<div class="table-wrap"><table><thead><tr>${f.headers.map(h=>`<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${f.rows.map(r=>`<tr>${r.map(d=>`<td>${esc(d)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`}</article>`;
  }
  function sourceCard(s){
    return `<button class="lesson-source" type="button" data-figure="${s.page}" data-figure-title="${esc(s.label)}">
      <img loading="lazy" src="figures/p${s.page}.webp" alt=""><span><small>教材 · 第 ${s.page} 页</small><strong>${esc(s.label)}</strong></span>
      <span class="source-open">放大</span></button>`;
  }
  function chapter(c, concept) {
    progress.visit(c.id);
    const related=videos.filter(v=>v.chapters.includes(c.id));
    const blocks={
      heading:`<header class="lesson-heading">
          <div class="lesson-meta"><span>第 ${num(c.id)} 章</span><span>${esc(c.section)}</span>${pdfLink(c.pdfPage-2,`教材 ${c.pages} 页`)}
            <button type="button" data-read="${c.id}" aria-pressed="${progress.isRead(c.id)}">${progress.isRead(c.id)?'✓ 已学完':'标记为已学'}</button>
          </div>
          <h1>${esc(c.title)}</h1><p>${esc(c.summary)}</p></header>`,
      exhibit:`<div id="chapter-motion" data-chapter-id="${c.id}"></div>`,
      anatomy:c.anatomy?'<div id="chapter-anatomy"></div>':'',
      atlasLink:c.anatomy?`<a class="inline-link" href="#anatomy/${esc(c.anatomy)}">展开图谱 ↗</a>`:'',
      sources:new Map(c.sources.map(s=>[s.page,sourceCard(s)])),
      concepts:c.concepts.map((k,i)=>`<div tabindex="-1" id="concept-${i+1}"><dt>${esc(k.title)}</dt><dd>${esc(k.text)}</dd></div>`),
      figures:c.figures.map(figure),
      videos:related.length?videoCards(related):''
    };
    main.innerHTML=window.NSCAChapterLayout.render(c,blocks)+
      `<nav class="chapter-bottom" aria-label="章节导航"><a class="inline-link" href="#home">返回课程导览</a>${chaptersById.has(c.id+1)?`<a class="inline-link" href="#chapter/${c.id+1}">下一章 · ${esc(chaptersById.get(c.id+1).title)} →</a>`:''}</nav>`;
    const unbind = window.NSCAChapterLayout.bind(c, main, concept);
    const stopMotion = window.NSCAChapterViews[c.id]($('#chapter-motion'), c);
    const stopAnatomy = c.anatomy && mountAnatomy($('#chapter-anatomy'), {
      focus: focusAlias(c.anatomy), compact: true
    });
    return () => {
      unbind();
      if (typeof stopMotion === 'function') stopMotion();
      if (stopAnatomy) stopAnatomy();
    };
  }
  function focusAlias(s){return ({muscles:'shoulder',skeleton:'spine'})[s]||s;}
  function lab(focus){
    document.body.classList.add('atlas-open');
    main.innerHTML=`
      <header class="atlas-toolbar">
        <button type="button" aria-controls="sidebar" aria-expanded="false">
          <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="2" y="3" width="16" height="14" rx="2"/><path d="M8 3v14"/></svg>
          教材目录
        </button>
        <h1>3D 人体工作台</h1>
        <a href="#home">课程导览</a>
        <span class="atlas-hint">拖动旋转 · 滚轮缩放 · 双击聚焦</span>
        <button type="button" class="atlas-search" aria-haspopup="dialog" disabled>
          <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="8" cy="8" r="6"/><path d="m12.5 12.5 5 5"/></svg>
          搜索肌群、动作或结构 <kbd>/</kbd>
        </button>
        <button type="button" popovertarget="atlas-keys"><kbd>?</kbd> 快捷键</button>
        <div id="atlas-keys" popover>
          <strong>工作台快捷键</strong>
          <p>搜索动作与结构 <kbd>/</kbd></p>
          <p>肌肉层切换深层透视 <kbd>D</kbd></p>
          <p>点选模型后旋转 <kbd>← ↑ ↓ →</kbd></p>
          <p>点选模型后缩放 <kbd>− / +</kbd></p>
          <p>点选心脏后播放或暂停 <kbd>空格</kbd></p>
        </div>
      </header>
      <div id="full-model"></div>`;
    const sidebar = $('#sidebar');
    const toggle = $('.atlas-toolbar [aria-controls="sidebar"]');
    sidebar.hidden = true;
    toggle.onclick = () => {
      sidebar.hidden = !sidebar.hidden;
      toggle.setAttribute('aria-expanded', String(!sidebar.hidden));
    };
    const searchButton = $('.atlas-search');
    const stop = mountAnatomy($('#full-model'), {
      focus: focusAlias(focus),
      onSearchReady(items) {
        searchButton.disabled = false;
        searchButton.onclick = () => openAtlasSearch(items);
      }
    });
    return () => {
      stop();
      $('#atlas-search-dialog').close();
      $('#atlas-query').oninput = null;
      $('#atlas-results').replaceChildren();
      sidebar.hidden = false;
      document.body.classList.remove('atlas-open');
    };
  }

  function openAtlasSearch(items) {
    const dialog = $('#atlas-search-dialog');
    const input = $('#atlas-query');
    const results = $('#atlas-results');
    input.value = '';
    input.oninput = () => {
      const term = input.value.trim().toLowerCase();
      const hits = items.filter(item => item.name.toLowerCase().includes(term));
      results.replaceChildren(...hits.map(item => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'search-item';
        button.innerHTML = `<small>${esc(item.category)}</small> ${esc(item.name)}`;
        button.onclick = () => {
          dialog.close();
          item.select();
          $('#full-model .na-canvas').focus({preventScroll:true});
        };
        return button;
      }));
      if (!hits.length) results.textContent = '没有找到匹配的动作或结构。';
      results.scrollTop = 0;
    };
    input.oninput();
    dialog.showModal();
    input.focus();
  }

  const quizPages = window.NSCAQuizPages.create({
    main, progress, practice, refreshNav: layoutNav, updateMistakeCount,
    catalog: { chapters, sections, bank, questionCount },
    display: { esc, num, sectionHead }
  });

  function videoPage(){main.innerHTML=`<div class="page-head"><p class="eyebrow">YouTube · 收藏与订阅</p><h1>章节视频库</h1><p>按教材考点筛选的 ${videos.length} 个学习示例，点开后可查看原视频与观察提示。</p></div><div class="video-tools"><label>来源 <select id="video-filter">${['全部','收藏','订阅'].map(t=>`<option ${t===videoFilter?'selected':''}>${t}</option>`).join('')}</select></label><label>章节 <select id="chapter-filter"><option value="">全部章节</option>${chapters.map(c=>`<option value="${c.id}" ${filter===String(c.id)?'selected':''}>第 ${c.id} 章 · ${esc(c.title)}</option>`).join('')}</select></label></div><div id="video-results"></div>`;
    const refresh=()=>{filter=$('#chapter-filter').value;videoFilter=$('#video-filter').value;const a=videos.filter(v=>(videoFilter==='全部'||v.source===videoFilter)&&(!filter||v.chapters.includes(Number(filter))));$('#video-results').innerHTML=a.length?videoCards(a):'<div class="empty">此次筛选没有匹配的视频。</div>';};$('#chapter-filter').onchange=refresh;$('#video-filter').onchange=refresh;refresh();}
  function resolveRoute(hash) {
    const [page, arg, part, note] = hash.slice(1).split('/');
    const chapter = chaptersById.get(Number(arg));
    switch (page) {
      case 'sources':
        return { page, chapter: chapter || chaptersById.get(Number(progress.last)) || chapters[0] };
      case 'chapter':
        return chapter ? { page, chapter, concept: part === 'concept' ? Number(note) : undefined } : { page: 'home' };
      case 'quiz':
        return { page, chapter };
      case 'retry':
        return chapter ? { page, chapter } : { page: 'review' };
      case 'anatomy':
        return { page, focus: arg };
      case 'review':
      case 'videos':
        return { page };
      default:
        return { page: 'home' };
    }
  }

  // A page owns its observers, animation frames and event handlers until the next render.
  const pages = {
    home,
    chapter: route => chapter(route.chapter, route.concept),
    anatomy: route => lab(route.focus),
    sources: route => window.NSCASources.render(main, {
      c: route.chapter, chapters, esc, videos, sourceCard, selectPdf, pdfLink
    }),
    quiz: route => route.chapter ? quizPages.quiz(route.chapter) : quizPages.list(),
    retry: route => quizPages.quiz(route.chapter, true),
    review: quizPages.review,
    videos: videoPage
  };

  function render() {
    disposePage?.();
    disposePage = undefined;
    const previous = activeRoute;
    const hash = location.hash;
    activeRoute = { ...resolveRoute(hash), hash };
    layoutNav();
    disposePage = pages[activeRoute.page](activeRoute);
    const title = main.querySelector('h1')?.innerText.replace(/\n/g, ' ') || '课程导览';
    document.title = title + ' · 训练学研习室';
    if (previous?.hash !== hash) {
      window.scrollTo(0, 0);
      if (activeRoute.page === 'sources' && previous?.page === 'sources') {
        $('#ref-chapter').focus({ preventScroll: true });
      }
    }
  }

  function search(){
    const term=$('#search-input').value.trim().toLowerCase(), hits=chapters.filter(c=>[String(c.id),'第'+c.id+'章',c.title,c.summary,c.section,...c.concepts.map(k=>k.title)].join(' ').toLowerCase().includes(term)), vs=term?videos.filter(v=>[v.title,v.creator,v.original].join(' ').toLowerCase().includes(term)):[];
    $('#search-results').innerHTML=hits.map(c=>`<a href="#chapter/${c.id}"><small>第 ${num(c.id)} 章</small> ${esc(c.title)}</a>`).join('')+vs.map(v=>`<button class="search-item" data-video="${v.id}"><small>视频</small> ${esc(v.title)}</button>`).join('')||'<p>没有匹配的章节或视频。</p>';
  }
  function openSearch(){search();$('#search-dialog').showModal();$('#search-input').focus();}
  $('#open-search').onclick=openSearch;$('#search-input').oninput=search;$('#open-index').onclick=()=>$('#index-dialog').showModal();
  for(const d of document.querySelectorAll('dialog'))d.addEventListener('click',e=>{if(e.target===d)d.close();});
  $('#atlas-query').onkeydown = e => {
    if (e.key === 'Enter' && !e.isComposing) $('#atlas-results button')?.click();
  };
  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]') ||
        /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    const atlas = activeRoute.page === 'anatomy';
    if (e.key === '/') {
      e.preventDefault();
      if (atlas) $('.atlas-search').click();
      else openSearch();
    } else if (atlas && e.key === '?') {
      $('#atlas-keys').togglePopover();
    } else if (atlas && e.key.toLowerCase() === 'd' && !e.defaultPrevented && !e.repeat) {
      const deep = $('#full-model .na-muscle [data-muscle-depth="deep"]');
      if (deep?.getAttribute('aria-pressed') === 'true') $('#full-model [data-muscle-depth="surface"]').click();
      else deep?.click();
    }
  });
  document.addEventListener('click',e=>{
    const el=e.target.closest('button,a');if(!el)return;
    if(el.closest('#search-dialog,#index-dialog')&&(el.matches('a')||el.dataset.video))el.closest('dialog').close();
    if (el.matches('.skip')) {
      e.preventDefault();
      main.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
    if (el.dataset.read) {
      const read = progress.toggleRead(Number(el.dataset.read));
      layoutNav();
      el.textContent = read ? '✓ 已学完' : '标记为已学';
      el.setAttribute('aria-pressed', String(read));
    }
    if(el.dataset.video){const v=videos.find(v=>v.id===el.dataset.video);if(v)window.NSCAVideoPlayer.open(v);}
    if(el.dataset.figure){
      const page=Number(el.dataset.figure), title=el.dataset.figureTitle;
      $('#figure-dialog-title').textContent=title;
      $('#figure-preview').src=`figures/p${page}.webp`;
      $('#figure-preview').alt=`教材第 ${page} 页 · ${title}`;
      $('#figure-external').href=pdfHref(page);
      $('#figure-dialog').showModal();
    }
    if(el.dataset.action==='all'){const ds=[...main.querySelectorAll('.module')],open=ds.some(d=>!d.open);ds.forEach(d=>d.open=open);el.textContent=open?'收起全部章节':'展开全部章节';}
  });
  function selectPdf(volume,file){
    window.NSCASources.select(volume,file);
    render();
  }
  window.addEventListener('hashchange',render);render();
})();

