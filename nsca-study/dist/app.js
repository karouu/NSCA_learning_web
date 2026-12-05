(() => {
  const $=s=>document.querySelector(s);
  const chapters=window.NSCA_CHAPTERS, videos=window.NSCA_VIDEOS, bank=window.NSCA_QUIZZES||{};
  window.NSCAPractice.enrich(bank);
  const chaptersById=new Map(chapters.map(c=>[c.id,c]));
  const sections=[...new Set(chapters.map(c=>c.section))];
  const moduleNames=['运动科学基础','咨询与评估','训练技术与方案','特殊人群与运动员','执业与运营'];
  const modules=['基础生理与力学','从咨询到体测','训练动作与处方','不同人群的训练','教练执业实践'];
  const key='nsca-cpt-study-v1';
  let state;
  try { state=JSON.parse(localStorage.getItem(key))||{}; } catch { state={}; }
  for(const prop of ['read','runs','wrong','best'])state[prop]??={};
  const persist=()=>{try{localStorage.setItem(key,JSON.stringify(state));}catch{}};
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const num=n=>String(n).padStart(2,'0');
  const main=$('#main');
  let cleanups=[], filter='', videoFilter='全部', activeRoute='';
  const countQuestions=()=>Object.values(bank).reduce((s,a)=>s+a.length,0);
  const chapterLink=(c,html)=>`<a href="#chapter/${c.id}">${html}</a>`;
  const pdfHref=p=>`${window.NSCASources.book(1).url}#page=${Number(p)+2}`;
  const pdfLink=(p,label)=>`<a class="inline-link" href="${esc(pdfHref(p))}" target="_blank" rel="noopener">${esc(label)} ↗</a>`;
  const sectionHead=(small,big,extra='')=>`<div class="section-title"><div><p class="eyebrow">${small}</p><h2>${big}</h2></div>${extra}</div>`;
  function layoutNav(mode,id){
    const active=mode==='chapter'?'home':mode==='retry'?'review':mode;
    const testing=mode==='quiz';
    const quizTab=$('[data-nav="quiz"]');
    $('[data-nav="sources"]').href=id?`#sources/${id}`:'#sources';
    quizTab.href=mode==='chapter'?`#quiz/${id}`:'#quiz';
    quizTab.title=mode==='chapter'?`进入第 ${id} 章测验`:'选择测验章节';
    $('.side-head h2').textContent=testing?'测验目录':'学习目录';
    $('#index-dialog h2').textContent=testing?'测验目录':'教材目录';
    $('#open-index').setAttribute('aria-label',testing?'打开测验目录':'打开教材目录');
    const chapterNav=sections.map((s,i)=>`<details ${chaptersById.get(id)?.section===s||(!id&&i===0)?'open':''}><summary><span>${esc(s)}</span></summary>${chapters.filter(c=>c.section===s).map(c=>`<a href="#${testing?'quiz':'chapter'}/${c.id}" class="${id===c.id?'is-current':''}"><b>${num(c.id)}</b><span>${esc(c.title)}</span>${(testing?state.runs[runKey(c.id,false)]?.done:state.read[c.id])?'<i>✓</i>':''}</a>`).join('')}</details>`).join('');
    $('#chapter-nav').innerHTML=chapterNav;$('#mobile-chapters').innerHTML=chapterNav;
    document.querySelectorAll('[data-nav]').forEach(a=>{
      const selected=a.dataset.nav===active;
      a.classList.toggle('current',selected);
      if(selected)a.setAttribute('aria-current','page');
      else a.removeAttribute('aria-current');
    });
    const n=Object.keys(state.wrong).length;$('#nav-wrong').textContent=n;$('#nav-wrong').hidden=!n;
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
          host.prepend(note);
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
    const last=chaptersById.get(Number(state.last))||chapters[0], total=countQuestions(), read=Object.keys(state.read).length;
    main.innerHTML=`<section class="hero"><div class="hero-copy"><p class="eyebrow">私人教练认证备考 · 卷一</p><h1>NSCA-CPT<br><span>训练学研习室</span></h1><p class="hero-desc">转动人体模型，分步观察动作，再用章节练习检验理解。</p><div class="hero-actions"><a class="button lime" href="#chapter/${last.id}">${state.last?'继续学习':'开始第 1 章'}</a><a class="button ghost" href="#anatomy">探索 3D 人体</a></div></div><div class="hero-scene"><div class="orbit"></div><div id="hero-model"></div><div class="scene-caption"><i></i> 肌肉系统 · 三维视图</div></div></section>
    <div class="stats"><div><strong>${chapters.length}</strong><span>教材章节</span></div><div><strong>${total}</strong><span>原创练习</span></div><div><strong>${Object.keys(window.NSCAChapterViews).length}</strong><span>章节主题图解</span></div><div><strong>${read}<small> / ${chapters.length}</small></strong><span>已学章节</span></div></div>
    ${sectionHead('卷一 · 课程索引','按篇章学习','<button class="text-button" data-action="all">展开全部章节</button>')}
    <div class="modules">${sections.map((s,i)=>{const cs=chapters.filter(c=>c.section===s);return `<details class="module" ${i===0?'open':''}><summary><span class="module-index">${num(i+1)}</span><span><small>第 ${cs[0].id}–${cs.at(-1).id} 章</small><strong>${esc(moduleNames[i]||s)}</strong></span><span class="module-meta">${esc(modules[i])}</span></summary><div class="module-list">${cs.map(c=>chapterLink(c,`<b>${num(c.id)}</b><span>${esc(c.title)}</span><small>${bank[c.id]?.length||0} 题</small>`)).join('')}</div></details>`;}).join('')}</div>`;
    cleanups.push(mountAnatomy($('#hero-model'),{},true));
  }
  function figure(f){
    return `<article class="figure"><h2>${esc(f.title)}</h2><p>${esc(f.description)}</p>${f.type==='flow'?`<ol class="flow">${f.steps.map(s=>`<li><strong>${esc(s.title)}</strong><span>${esc(s.text)}</span></li>`).join('')}</ol>`:`<div class="table-wrap"><table><thead><tr>${f.headers.map(h=>`<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${f.rows.map(r=>`<tr>${r.map(d=>`<td>${esc(d)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`}</article>`;
  }
  function sourceCard(s){
    return `<button class="lesson-source" type="button" data-figure="${s.page}" data-figure-title="${esc(s.label)}">
      <img loading="lazy" src="figures/p${s.page}.webp" alt=""><span><small>教材 · 第 ${s.page} 页</small><strong>${esc(s.label)}</strong></span>
      <span class="source-open">放大</span></button>`;
  }
  function chapter(c){
    state.last=c.id;persist();
    const related=videos.filter(v=>v.chapters.includes(c.id));
    const blocks={
      heading:`<header class="lesson-heading">
          <div class="lesson-meta"><span>第 ${num(c.id)} 章</span><span>${esc(c.section)}</span>${pdfLink(c.pdfPage-2,`教材 ${c.pages} 页`)}
            <button type="button" data-read="${c.id}" aria-pressed="${!!state.read[c.id]}">${state.read[c.id]?'✓ 已学完':'标记为已学'}</button>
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
    cleanups.push(window.NSCAChapterLayout.bind(c,main));
    const cleanup=window.NSCAChapterViews[c.id]($('#chapter-motion'),c);
    if(typeof cleanup==='function')cleanups.push(cleanup);
    if(c.anatomy)cleanups.push(mountAnatomy($('#chapter-anatomy'),{focus:focusAlias(c.anatomy),compact:true}));
  }
  function focusAlias(s){return ({muscles:'shoulder',skeleton:'spine'})[s]||s;}
  function lab(focus){
    main.innerHTML=`<div class="crumb"><a href="#home">课程导览</a> / 人体结构</div><div class="page-head"><p class="eyebrow">交互图谱</p><h1>3D 人体结构</h1><p>拖动旋转，缩放观察。点选结构查看位置、功能与训练联系。</p></div><div id="full-model"></div>`;
    cleanups.push(mountAnatomy($('#full-model'),{focus:focusAlias(focus)}));
  }
  function shuffled(n,seed){
    let order=Array.from({length:n},(_,i)=>i);
    for(let i=n-1;i>0;i--){seed=(Math.imul(seed,1664525)+1013904223)>>>0;let j=seed%(i+1);[order[i],order[j]]=[order[j],order[i]];}return order;
  }
  function runKey(id,wrongOnly){return `${id}-${wrongOnly?'retry':'full'}`;}
  function begin(id,wrongOnly){
    const all=bank[id]||[];
    const order=wrongOnly?all.map((_,i)=>i).filter(i=>state.wrong[`${id}:${i}`]):window.NSCAPractice.order(all);
    const r={order,answers:{},cursor:0,seed:Math.floor(Math.random()*1e9),done:false};
    state.runs[runKey(id,wrongOnly)]=r;persist();return r;
  }
  function quizList(){
    const groups=sections.map(section=>{
      const rows=chapters.filter(c=>c.section===section).map(c=>{
        const run=state.runs[runKey(c.id,false)];
        const answered=run?Object.keys(run.answers).length:0;
        const total=run?.done?run.order.length:bank[c.id].length;
        const status=run?.done?'查看成绩':answered?'继续测验':'开始测验';
        return `<a class="quiz-row" data-active="${!!answered&&!run?.done}" href="#quiz/${c.id}">
          <span class="quiz-num">${num(c.id)}</span><strong>${esc(c.title)}</strong>
          <span class="quiz-progress"><progress value="${answered}" max="${total}" aria-label="作答进度"></progress>${answered} / ${total} 题</span>
          <span class="quiz-action">${status} →</span></a>`;
      }).join('');
      return `<section class="quiz-group"><h2>${esc(section)}</h2>${rows}</section>`;
    }).join('');
    main.innerHTML=`<div class="page-head quiz-head"><p class="eyebrow">${chapters.length} 章 · ${countQuestions()} 道题</p>
      <h1>章节测验</h1></div><div class="quiz-list">${groups}</div>`;
  }
  function quiz(c,wrongOnly=false){
    main.innerHTML=`<div class="page-head quiz-head">
      <div class="quiz-trail"><a href="${wrongOnly?'#review':'#quiz'}">← ${wrongOnly?'错题本':'全部测验'}</a>
        <a href="#chapter/${c.id}">返回本章</a></div>
      <p class="eyebrow">${wrongOnly?'错题重练':'章节测验'} · 第 ${num(c.id)} 章</p>
      <h1>${esc(c.title)}</h1></div><div id="quiz-workspace"></div>`;
    cleanups.push(bindPractice($('#quiz-workspace'),c,wrongOnly));
  }

  function bindPractice(host,c,wrongOnly){
    const id=c.id, k=runKey(id,wrongOnly), questions=bank[id];
    const run=state.runs[k]||begin(id,wrongOnly);
    if(!wrongOnly && !run.done && run.order.length<questions.length){
      const preferred=window.NSCAPractice.order(questions);
      if(!Object.keys(run.answers).length && run.cursor===0)run.order=preferred;
      else run.order.push(...preferred.filter(i=>!run.order.includes(i)));
      persist();
    }
    let cleanup;
    function draw(){
      cleanup?.(); cleanup=undefined;
      if(!run.order.length){
        host.innerHTML='<div class="empty"><h2>本章暂无待重练错题</h2><a href="#review">返回错题本</a></div>';
        return;
      }
      const right=run.order.filter(i=>run.answers[i]===questions[i][2]).length;
      if(run.done){
        const revisit=run.order.filter(i=>run.answers[i]!==questions[i][2]);
        host.innerHTML=`<section class="pr-result"><div><span>本次练习成绩</span><h2>${Math.round(right*100/run.order.length)}<small>%</small></h2><p>答对 ${right} / ${run.order.length} 题</p></div><div class="action-row"><button class="button primary" data-restart="${k}">${wrongOnly?'重练剩余错题':'重新练习'}</button><a class="outline button" href="#review">查看错题本</a></div></section>${revisit.length?`<details class="pr-revisit"><summary>查看本次错题 · ${revisit.length} 题</summary>${revisit.map(i=>wrongCard(c,i,run.answers[i],run.replies?.[i])).join('')}</details>`:''}`;
        return;
      }
      const qi=run.order[run.cursor],q=questions[qi],answered=Object.hasOwn(run.answers,qi);
      cleanup=window.NSCAPractice.render(host,{
        question:q, cursor:run.cursor,total:run.order.length,answered,choice:run.answers[qi],
        replyText:run.replies?.[qi],optionOrder:shuffled(q[1].length,run.seed+qi*3907),
        onAnswer(selection,reply){
          if(Object.hasOwn(run.answers,qi))return;
          run.answers[qi]=selection;
          if(reply!==undefined)(run.replies ||= {})[qi]=reply;
          if(selection===q[2])delete state.wrong[`${id}:${qi}`];
          else state.wrong[`${id}:${qi}`]={id,i:qi,sel:selection,reply};
          persist();layoutNav(wrongOnly?'retry':'quiz',id);draw();
          host.querySelector('[data-next]')?.focus({preventScroll:true});
        },
        onStep(direction){
          if(direction===1&&!answered)return;
          if(direction===1&&run.cursor===run.order.length-1){
            run.done=true;
            layoutNav(wrongOnly?'retry':'quiz',id);
            if(!wrongOnly)state.best[id]=Math.max(state.best[id]||0,right);
          }else run.cursor=Math.max(0,Math.min(run.order.length-1,run.cursor+direction));
          persist();draw();
          const stem=host.querySelector('.pr-stem,.pr-result h2');
          if(stem){stem.tabIndex=-1;stem.focus({preventScroll:true});}
        }
      });
    }
    draw();
    return ()=>cleanup?.();
  }

  function wrongCard(c,i,sel,reply){
    const q=bank[c.id][i];
    return `<details class="wrong-card"><summary>${esc(q[0])}</summary><p>你的作答 · ${esc(reply??q[1][sel])}</p><p><b>正确答案 · ${esc(q[1][q[2]])}</b></p><p>${esc(q[3])}</p></details>`;
  }
  function review(){
    const items=Object.values(state.wrong);
    main.innerHTML=`<div class="page-head"><p class="eyebrow">个人练习记录</p><h1>错题本</h1><p>${items.length?`有 ${items.length} 道题待复习。重练答对后会从这里移除。`:'答错的题会按章节收在这里，可以逐题看解析，也可以重新练习。'}</p></div>`+
      (items.length?chapters.filter(c=>items.some(w=>w.id===c.id)).map(c=>sectionHead(`第 ${num(c.id)} 章`,esc(c.title),`<button class="outline" data-retry="${c.id}">重练本章错题</button>`)+items.filter(w=>w.id===c.id).map(w=>wrongCard(c,w.i,w.sel,w.reply)).join('')).join(''):'<div class="empty"><h2>目前没有待复习的错题</h2><a class="button primary" href="#quiz">选择章节测验</a></div>');
  }
  function videoPage(){main.innerHTML=`<div class="page-head"><p class="eyebrow">YouTube · 收藏与订阅</p><h1>章节视频库</h1><p>按教材考点筛选的 ${videos.length} 个学习示例，点开后可查看原视频与观察提示。</p></div><div class="video-tools"><label>来源 <select id="video-filter">${['全部','收藏','订阅'].map(t=>`<option ${t===videoFilter?'selected':''}>${t}</option>`).join('')}</select></label><label>章节 <select id="chapter-filter"><option value="">全部章节</option>${chapters.map(c=>`<option value="${c.id}" ${filter===String(c.id)?'selected':''}>第 ${c.id} 章 · ${esc(c.title)}</option>`).join('')}</select></label></div><div id="video-results"></div>`;
    const refresh=()=>{filter=$('#chapter-filter').value;videoFilter=$('#video-filter').value;const a=videos.filter(v=>(videoFilter==='全部'||v.source===videoFilter)&&(!filter||v.chapters.includes(Number(filter))));$('#video-results').innerHTML=a.length?videoCards(a):'<div class="empty">此次筛选没有匹配的视频。</div>';};$('#chapter-filter').onchange=refresh;$('#video-filter').onchange=refresh;refresh();}
  function render(){
    cleanups.splice(0).forEach(fn=>fn?.());const [page='home',arg,part,note]=location.hash.slice(1).split('/'),id=Number(arg);
    const c=chaptersById.get(id)||(page==='sources'?(chaptersById.get(Number(state.last))||chapters[0]):undefined);
    layoutNav(page||'home',c?.id);const old=activeRoute;activeRoute=location.hash;
    if(page==='sources')window.NSCASources.render(main,{c,chapters,esc,videos,sourceCard,selectPdf,pdfLink});
    else if(page==='chapter'&&c)chapter(c);else if((page==='quiz'||page==='retry')&&c)quiz(c,page==='retry');else if(page==='quiz')quizList();else if(page==='anatomy')lab(arg);else if(page==='review')review();else if(page==='videos')videoPage();else home();
    document.title=`${main.querySelector('h1')?.innerText.replace(/\\n/g,' ')||'课程导览'} · 训练学研习室`;if(old!==activeRoute)window.scrollTo(0,0);
    if(page==='chapter'&&part==='concept'){
      const target=document.getElementById('concept-'+Number(note));
      if(target){
        const frame=requestAnimationFrame(()=>{
          target.focus({preventScroll:true});
          window.scrollBy(0,target.getBoundingClientRect().top-$('.topbar').offsetHeight-$('.lesson-nav').offsetHeight-22);
        });
        cleanups.push(()=>cancelAnimationFrame(frame));
      }
    }
    if(page==='sources'&&/^#sources(?:\/|$)/.test(old)&&old!==activeRoute)$('#ref-chapter').focus({preventScroll:true});
  }
  function search(){
    const term=$('#search-input').value.trim().toLowerCase(), hits=chapters.filter(c=>[String(c.id),'第'+c.id+'章',c.title,c.summary,c.section,...c.concepts.map(k=>k.title)].join(' ').toLowerCase().includes(term)), vs=term?videos.filter(v=>[v.title,v.creator,v.original].join(' ').toLowerCase().includes(term)):[];
    $('#search-results').innerHTML=hits.map(c=>`<a href="#chapter/${c.id}"><small>第 ${num(c.id)} 章</small> ${esc(c.title)}</a>`).join('')+vs.map(v=>`<button class="search-item" data-video="${v.id}"><small>视频</small> ${esc(v.title)}</button>`).join('')||'<p>没有匹配的章节或视频。</p>';
  }
  function openSearch(){search();$('#search-dialog').showModal();$('#search-input').focus();}
  $('#open-search').onclick=openSearch;$('#search-input').oninput=search;$('#open-index').onclick=()=>$('#index-dialog').showModal();
  for(const d of document.querySelectorAll('dialog'))d.addEventListener('click',e=>{if(e.target===d)d.close();});
  document.addEventListener('keydown',e=>{if(e.key==='/'&&!document.querySelector('dialog[open]')&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)){e.preventDefault();openSearch();}});
  document.addEventListener('click',e=>{
    const el=e.target.closest('button,a');if(!el)return;
    if(el.closest('#search-dialog,#index-dialog')&&(el.matches('a')||el.dataset.video))el.closest('dialog').close();
    if(el.dataset.read){const id=Number(el.dataset.read);if(state.read[id])delete state.read[id];else state.read[id]=true;persist();layoutNav('chapter',id);el.textContent=state.read[id]?'✓ 已学完':'标记为已学';el.setAttribute('aria-pressed',String(!!state.read[id]));}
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
    if(el.dataset.restart){const [id,type]=el.dataset.restart.split('-');begin(Number(id),type==='retry');render();}
    if(el.dataset.retry){const id=Number(el.dataset.retry);begin(id,true);location.hash='retry/'+id;}
  });
  function selectPdf(volume,file){
    window.NSCASources.select(volume,file);
    render();
  }
  window.addEventListener('hashchange',render);render();
})();

