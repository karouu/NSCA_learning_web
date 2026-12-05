(() => {
  const selected = new Map();
  const volumeName = n => n===1?'卷一':'卷二';
  const book = n => {
    if(selected.has(n))return selected.get(n);
    const name=`NSCA-CPT第三版${volumeName(n)}美国国家体能协会私人教练认证指南.pdf`;
    const url=location.protocol==='file:'?`../../${encodeURIComponent(name)}`:n===1?'textbook.pdf':'';
    return {name,url};
  };
  function select(n,file) {
    if(selected.has(n)) URL.revokeObjectURL(selected.get(n).url);
    if(file)selected.set(n,{name:file.name,url:URL.createObjectURL(file)});
    else selected.delete(n);
  }
  const link = (href,title) =>
    `<a target="_blank" rel="noopener noreferrer" class="inline-link" href="${href}">${title} ↗</a>`;
  const guides = [
    ['NSCA 官方 · 英文','NSCA-CPT 认证','查阅报考条件与认证流程。','https://www.nsca.com/certification/nsca-cpt/'],
    ['NSCA 官方 · 英文','考试内容与范围','对照考试领域安排复习。','https://www.nsca.com/certification/nsca-cpt/nsca-cpt-exam-description/'],
    ['OpenStax · 英文','解剖学与生理学（第 2 版）','用系统解剖图复习骨骼、肌肉和心肺结构。','https://openstax.org/details/books/anatomy-and-physiology-2e'],
    ['世界卫生组织 · 中文','身体活动','了解不同人群的身体活动建议与健康益处。','https://www.who.int/zh/news-room/fact-sheets/detail/physical-activity']
  ];
  function render(root,{c,chapters,esc,videos,sourceCard,selectPdf,pdfLink}) {
    const related=videos.filter(v=>v.chapters.includes(c.id));
    const options=chapters.map(k=>`<option value="${k.id}" ${k===c?'selected':''}>第 ${k.id} 章 · ${esc(k.title)}</option>`).join('');
    function bookInfo(n) {
      const vol=volumeName(n), {name,url}=book(n), chosen=selected.has(n);
      return `<div class="ref-book">
        <h3>${vol} <small>${n===1?`${chapters.length} 章已建索引`:'供原文查阅'}</small></h3>
        <p>${chosen?'已选择 · ':''}${esc(name)}</p>
        <div class="ref-links">
          ${url?link(esc(url),`打开${vol}`):''}
          <button type="button" id="ref-pick-${n}" data-book="${n}">${chosen?'更换文件':`选择本地${vol} PDF`}</button>
          <input hidden id="ref-file-${n}" type="file" accept=".pdf,application/pdf">
          ${chosen?`<button type="button" data-clear-book="${n}">取消选择</button>`:''}
        </div>
      </div>`;
    }
    root.innerHTML=`<article class="refs">
      <header class="ref-head"><h1>学习内容索引</h1>
        <nav aria-label="索引页导航">
          <button type="button" data-ref-jump="ref-books">教材 PDF</button>
          <button type="button" data-ref-jump="ref-credits">资料来源</button>
          <button type="button" data-ref-jump="ref-guides">延伸阅读</button>
        </nav>
      </header>
      <section class="ref-lesson" aria-label="卷一章节索引">
        <div class="ref-strip">
          <label for="ref-chapter">卷一章节</label><select id="ref-chapter">${options}</select>
          <a href="#chapter/${c.id}">进入第 ${c.id} 章 →</a>
        </div>
        <div class="ref-columns">
          <section>
            <div class="ref-caption"><h2>知识点</h2><a class="inline-link" href="#quiz/${c.id}">章节测验 →</a></div>
            <ul class="ref-topics">${c.concepts.map((item,i)=>`<li><a href="#chapter/${c.id}/concept/${i+1}">${esc(item.title)} <span aria-hidden="true">→</span></a></li>`).join('')}</ul>
          </section>
          <section>
            <div class="ref-caption"><h2>教材原图</h2>${pdfLink(c.pdfPage-2,`第 ${c.pages} 页`)}</div>
            <div class="ref-cards">${c.sources.map(sourceCard).join('')}</div>
          </section>
        </div>
        ${related.length?`<details class="ref-videos"><summary>本章频道视频 · ${related.length} 条</summary>
          <ul>${related.map(v=>`<li><button type="button" data-video="${esc(v.id)}">${esc(v.title)}</button> <span>${esc(v.creator)} · ${esc(v.original)}</span> ${link(`https://www.youtube.com/watch?v=${encodeURIComponent(v.id)}`,'原视频')}</li>`).join('')}</ul>
        </details>`:''}
      </section>
      <section class="ref-part">
        <h2 id="ref-books" tabindex="-1">教材 PDF</h2>
        <p>《美国国家体能协会私人教练认证指南》第三版。卷一按印刷页码标注，PDF 页序多 2 页。例如，本章从 PDF 第 ${c.pdfPage} 页开始。</p>
        <div class="ref-pair">${bookInfo(1)}${bookInfo(2)}</div>
        <p class="ref-note">${book(2).url?'':'通过局域网访问时，请从本机选择卷二。'}所选文件仅在当前标签页使用，刷新后需重新选择。</p>
      </section>
      <section class="ref-part">
        <h2 id="ref-credits" tabindex="-1">资料来源</h2>
        <dl class="ref-credit-list">
          <div><dt>教材与本站原创内容</dt><dd>教材原图取自卷一，保留对应页码。知识点、交互图解和模拟题由本站按章节整理或编写。测验仅供自测，未使用 NSCA 官方考题。</dd></div>
          <div><dt>人体解剖模型</dt><dd>3D 人体图谱基于 BodyParts3D 4.0。本站筛选和简化了网格，调整了下腔静脉长度、结构朝向、配色与分组。
            <small lang="en">BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International</small>
            <div class="ref-links">${link('https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html','模型数据')}
              ${link('https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html','授权说明')}
              ${link('https://creativecommons.org/licenses/by/4.0/','CC BY 4.0')}
              ${link('anatomy-license.txt','本站修改记录')}</div></dd></div>
          <div><dt>心脏与血流</dt><dd>本站绘制的血流示意参考了美国国家心肺血液研究所（NHLBI）对心腔、瓣膜和血流方向的说明。
            ${link('https://www.nhlbi.nih.gov/health/heart/blood-flow','血液如何流经心脏')}</dd></div>
          <div><dt>频道视频</dt><dd>视频来自各 YouTube 创作者。本站按主题关联章节，标注频道、原片名和原视频链接。<a class="inline-link" href="#videos">查看视频库 →</a></dd></div>
        </dl>
      </section>
      <section class="ref-part">
        <h2 id="ref-guides" tabindex="-1">延伸阅读</h2>
        <p>以下网站供备考和补充学习。认证要求与考试范围以 NSCA 官方说明为准。</p>
        <div class="ref-pair">${guides.map(([by,title,tip,url])=>`<a class="ref-guide" href="${url}" target="_blank" rel="noopener noreferrer"><small>${by}</small><h3>${title} ↗</h3><p>${tip}</p></a>`).join('')}</div>
      </section>
    </article>`;
    root.querySelector('#ref-chapter').onchange=e=>{location.hash=`#sources/${e.target.value}`;};
    root.querySelectorAll('[data-ref-jump]').forEach(btn=>btn.onclick=()=>{
      const target=document.getElementById(btn.dataset.refJump);
      target.focus({preventScroll:true});
      window.scrollBy(0,target.getBoundingClientRect().top-document.querySelector('.topbar').offsetHeight-20);
    });
    [1,2].forEach(n=>{
      const input=root.querySelector(`#ref-file-${n}`);
      const update=file=>{
        selectPdf(n,file);
        root.querySelector(`#ref-pick-${n}`).focus({preventScroll:true});
      };
      root.querySelector(`[data-book="${n}"]`).onclick=()=>input.click();
      input.onchange=()=>{if(input.files[0])update(input.files[0]);};
      const clear=root.querySelector(`[data-clear-book="${n}"]`);
      if(clear)clear.onclick=()=>update(null);
    });
  }
  window.NSCASources={book,select,render};
})();

