(() => {
  // Each original textbook page belongs beside the activity or explanation it illustrates.
  const exhibit = (label, pages = []) => ({key:'exhibit', label, pages});
  const atlas = (label, title, pages = []) => ({key:'anatomy', label, title, pages});
  const topic = (index, label, notes, pages = []) => ({key:`topic-${index}`, index, label, notes, pages});

  const layouts = {
    1: ['atlas', exhibit('肌节收缩',[12]), topic(0,'神经控制',[0,1,2,3],[10]),
        atlas('骨骼定位','在骨架上辨认椎骨与关节',[20]), topic(1,'组织分工',[4,5])],
    2: ['atlas', exhibit('血流路径'), atlas('心脏结构','沿心房、心室和大血管追踪血流',[24]),
        topic(0,'双循环',[0,5,1]), topic(1,'气体交换',[3,2,4],[27])],
    3: ['analysis', exhibit('运动供能'), topic(0,'ATP 再合成',[0,1,2,3]),
        topic(1,'氧亏与恢复',[5,4],[43])],
    4: ['atlas', exhibit('力矩实验'), topic(1,'力臂与杠杆',[2,3,5],[52]),
        atlas('膝关节','定位膝关节，观察股骨与胫骨的相对位置'), topic(0,'运动平面',[0,1,4],[47])],
    5: ['analysis', exhibit('训练日志'), topic(0,'反应与适应',[0,1,2],[76,81]),
        atlas('肌群定位','观察肩部肌群与骨骼的相对位置'), topic(1,'负荷与恢复',[3,4,5])],
    6: ['analysis', exhibit('心率推算',[95]), topic(0,'生理变化',[0,1,2,3],[96]),
        atlas('心脏结构','定位心室和流出血管'), topic(1,'耐力表现',[4,5])],
    7: ['case', exhibit('标签换算'), topic(0,'能量与营养素',[1,2,4],[113,117]),
        topic(1,'饮食评估',[3,5,0])],
    8: ['journal', exhibit('客户访谈'), topic(0,'目标设定',[2,3],[133]),
        topic(1,'动机与依从',[0,1,4,5],[139])],
    9: ['decision', exhibit('筛查决策',[154]), topic(0,'咨询与转介',[0,1,2,3],[164]),
        topic(1,'文件与同意',[4,5]), atlas('心脏结构','复习筛查涉及的心血管结构')],
    10: ['field', exhibit('复测判读'), topic(0,'测试选择',[0,1],[191]),
         topic(1,'测试管理',[2,3,4],[183])],
    11: ['field', exhibit('选测与听诊'), topic(0,'测试指标',[0,1,3,4]),
         topic(1,'测量误差',[2,5],[205,233]), atlas('体态参照','在模型中定位髋部与骨盆')],
    12: ['studio', exhibit('动作进阶'), topic(1,'自重与支撑',[4,5],[298]),
         atlas('髋部定位','定位髋关节周围的肌群'), topic(0,'热身与拉伸',[3,0,1,2],[277])],
    13: ['studio', exhibit('深蹲分解'), topic(0,'技术检查',[0,1,2,3],[309,326]),
         atlas('上肢肌群','观察肩关节周围肌肉的层次'), topic(1,'呼吸与保护',[4,5])],
    14: ['studio', exhibit('划船分解',[367]), topic(0,'器械设置',[1,2,3,4],[364]),
         topic(1,'场地与装备',[0,5]), atlas('心脏结构','有氧活动涉及的心血管结构')],
    15: ['field', exhibit('目标与处方'), topic(0,'负荷与组次',[0,3,4]),
         topic(1,'顺序与进展',[1,2,5],[385,398]), atlas('肌群参照','为抗阻动作定位目标肌群')],
    16: ['analysis', exhibit('训练时间轴'), topic(1,'持续与间歇',[3,4,5]),
         topic(0,'频率与强度',[0,1,2],[416,426]), atlas('心脏结构','定位有氧训练涉及的心脏结构')],
    17: ['studio', exhibit('反向跳',[430]), topic(0,'牵张与缩短',[0,1],[453]),
         atlas('落地关节','观察膝关节与小腿骨的连接'), topic(1,'速度与质量',[2,3,4,5])],
    18: ['case', exhibit('坐站对照'), topic(0,'人群特点',[0,1,3],[490]),
         topic(1,'个体调整',[2,4]), atlas('髋部肌群','定位坐站动作涉及的髋部肌肉')],
    19: ['decision', exhibit('客户案例'), topic(0,'行动与转介',[0,3,4],[517]),
         topic(1,'进展评估',[1,2],[508])],
    20: ['decision', exhibit('现场判断'), topic(0,'监控与应急',[3,4],[536]),
         atlas('心脏与血管','查看心肌与冠状动脉',[530]), topic(1,'病例对照',[0,1,2])],
    21: ['atlas', atlas('骨与关节','从脊柱到下肢，定位受累关节',[550,556]),
         topic(0,'组织恢复',[0,1,2],[542]), exhibit('康复交接'), topic(1,'功能与动作',[3,4])],
    22: ['decision', exhibit('适应性训练'), topic(0,'状况对照',[0,1,2,3],[572,576]),
         atlas('脊柱定位','观察椎骨的位置与排列'), topic(1,'参与与选择',[4])],
    23: ['analysis', exhibit('赛季计划'), topic(1,'周期模型',[2,3],[593]),
         topic(0,'专项与负荷',[0,1,4],[589]), atlas('肌群参照','在模型中核对专项动作涉及的肌群')],
    24: ['field', exhibit('场馆布局',[610]), topic(0,'设备维护',[0,1,2],[616]),
         topic(1,'场地与应急',[3,4])],
    25: ['case', exhibit('隐私案例',[628]), topic(1,'职业责任',[0,2,3],[644]),
         topic(0,'过失分析',[1,4])],
    26: ['field', exhibit('保本测算',[658]), topic(0,'模式与定价',[0,3]),
         topic(1,'服务与留存',[1,2,4])]
  };

  const scenario = `
    <div class="chapter-scenario">
      <h2>客户原话</h2><blockquote>「我想为第一次跑步比赛做准备，可周三常常要加班。」</blockquote>
      <label for="chapter-goal-note">帮她写一个本周能执行的过程目标</label>
      <textarea id="chapter-goal-note" maxlength="800" rows="4" placeholder="写下什么时间做什么、如何记录，以及加班时的备选安排。"></textarea>
      <details>
        <summary>对照教练的写法</summary>
        <p>她选择周三和周六晚饭后各快走 20 分钟。若周三加班，就改到周四午休。每次走完记录时长，周末一起回顾两次安排是否可行。</p>
      </details>
    </div>`;

  const rehearsal = `
    <figure class="support-study"><h2>上斜俯卧撑的两种支撑高度</h2>
      <canvas role="img" aria-label="两幅伸肘支撑位的侧视示意。提高双手支撑面使躯干更直立，降低支撑面使身体更接近水平。"></canvas>
      <figcaption><strong>观察肩、髋和踝</strong><p>把两幅图的脚尖对齐。手撑得越低，身体越接近水平，上肢通常需要承担更多负荷。能保持躯干对齐，再尝试降低支撑。</p></figcaption>
    </figure>`;

  function drawSupports(canvas){
    const ctx=canvas.getContext('2d');
    if(!ctx)return;
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    const dpr=Math.min(window.devicePixelRatio||1,2);
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle='#f0f3e7';ctx.fillRect(0,0,w,h);
    const scale=Math.min(w/368,h/161);
    ctx.translate((w-368*scale)/2,(h-161*scale)/2);ctx.scale(scale,scale);
    function stroke(a,b,color,width){
      ctx.beginPath();ctx.lineCap='round';ctx.strokeStyle=color;ctx.lineWidth=width;
      ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke();
    }
    function figure(x,angle,title){
      const c=Math.cos(angle),s=Math.sin(angle),y=126;
      const at=(distance,lift=0)=>[x+distance*c-lift*s,y-distance*s-lift*c];
      const toe=[x,y],ankle=at(6,4),knee=at(39,4),hip=at(68,5),shoulder=at(108,5);
      const hand=[shoulder[0]+1,shoulder[1]+32],head=at(121,8);
      ctx.fillStyle='#355b48';ctx.font='600 12px system-ui';ctx.fillText(title,x-4,17);
      stroke([x-8,y+1],[x+141,y+1],'#93a68e',1);
      ctx.fillStyle='#d3ddc7';ctx.fillRect(hand[0]-12,hand[1]+1,39,y-hand[1]);
      stroke([hand[0]-12,hand[1]+1],[hand[0]+27,hand[1]+1],'#638164',3);
      stroke(ankle,knee,'#71977c',8);stroke(knee,hip,'#577962',12);stroke(hip,shoulder,'#365e4d',16);
      stroke(ankle,toe,'#294b3b',5);stroke(shoulder,at(116,6),'#bd8e6d',6);
      ctx.beginPath();ctx.arc(...head,7.5,0,Math.PI*2);ctx.fillStyle='#cfa783';ctx.fill();
      stroke(shoulder,hand,'#b88461',5);stroke(hand,[hand[0]+8,hand[1]],'#a87857',4);
      ctx.setLineDash([3,3]);stroke(ankle,shoulder,'#e5e9b5',1);ctx.setLineDash([]);
      for(const p of [ankle,hip,shoulder]){ctx.beginPath();ctx.arc(...p,2.3,0,Math.PI*2);ctx.fillStyle='#f5e0a5';ctx.fill();}
    }
    figure(19,Math.PI*.27,'较高支撑面');figure(203,Math.PI*.14,'较低支撑面');
    stroke([180,12],[180,142],'#d4decd',1);
  }

  function bindCompanion(chapter,root){
    if(chapter.id===8){
      const field=root.querySelector('#chapter-goal-note');
      const key='nsca-cpt-goal-draft-8';
      try{field.value=localStorage.getItem(key)||'';}catch{}
      field.addEventListener('input',()=>{try{localStorage.setItem(key,field.value);}catch{}});
    }else if(chapter.id===12){
      const canvas=root.querySelector('.support-study canvas');
      const observer=new ResizeObserver(()=>drawSupports(canvas));
      observer.observe(canvas);
      return ()=>observer.disconnect();
    }
  }

  function render(chapter, slots) {
    const [style, ...sections] = layouts[chapter.id];
    if(slots.videos) sections.push({key:'videos', label:'视频'});
    const jump = sections.map(({key,label}) =>
      `<button type="button" aria-controls="study-${key}" data-jump="${key}">${label}</button>`).join('');
    const body = sections.map(({key,label,notes,index,pages=[],title})=>{
      const references = pages.length ? `<div class="lesson-references">${pages.map(page=>slots.sources.get(page)).join('')}</div>` : '';
      let content;
      if (key === 'exhibit') {
        const companion = chapter.id === 8 ? scenario : chapter.id === 12 ? rehearsal : '';
        content = `<div class="lesson-exhibit">${companion}${slots.exhibit}</div>${references}`;
      } else if (key === 'anatomy') {
        content = `<div class="lesson-section-title"><h2>${title}</h2>${slots.atlasLink}</div>${slots.anatomy}${references}`;
      } else if (key === 'videos') {
        content = `<div class="lesson-section-title"><h2>相关视频</h2></div>${slots.videos}`;
      } else {
        content = `<div class="lesson-topic">
          <div class="lesson-explainer">${slots.figures[index]}${references}</div>
          <dl class="lesson-notes">${notes.map(n=>slots.concepts[n]).join('')}</dl>
        </div>`;
      }
      return `<section class="lesson-section" tabindex="-1" aria-label="${label}" id="study-${key}" data-slot="${key}">${content}</section>`;
    }).join('');
    return `<article class="chapter-layout chapter-layout--${style}" data-layout-chapter="${chapter.id}">
      ${slots.heading}<nav class="lesson-nav" aria-label="本章知识点">${jump}</nav>${body}
    </article>`;
  }

  function bind(chapter, root, concept) {
    const unbind = bindCompanion(chapter,root);
    const nav = root.querySelector('.lesson-nav');
    const items = Array.from(nav.querySelectorAll('[data-jump]'));
    const locations = items.map(item=>document.getElementById(item.getAttribute('aria-controls')));
    const top = document.querySelector('.topbar');
    const clearance = ()=>top.offsetHeight+nav.offsetHeight+14;
    let current, frame, landedAt;
    function show(index) {
      const item = items[index];
      if(item === current) return;
      current?.removeAttribute('aria-current');
      current = item;
      current.setAttribute('aria-current','location');
      if(current.offsetLeft < nav.scrollLeft || current.offsetLeft+current.offsetWidth > nav.scrollLeft+nav.clientWidth) {
        nav.scrollLeft=current.offsetLeft-(nav.clientWidth-current.offsetWidth)/2;
      }
    }
    function sync(){
      frame=0;
      if(landedAt===window.scrollY)return;
      landedAt=undefined;
      const line=clearance()+3;
      const atEnd=window.scrollY + window.innerHeight >= document.documentElement.scrollHeight-2;
      const index=atEnd ? items.length-1 : locations.findLastIndex(node=>node.getBoundingClientRect().top<=line);
      show(Math.max(0,index));
    }
    function queue(){ if(!frame) frame=requestAnimationFrame(sync); }
    items.forEach((item,i)=>item.addEventListener('click',()=>{
      locations[i].focus({preventScroll:true});
      window.scrollBy(0,locations[i].getBoundingClientRect().top-clearance());
      landedAt=window.scrollY;
      show(i);
    }));
    const size = new ResizeObserver(()=>{
      nav.style.top = `${top.offsetHeight}px`;
      document.documentElement.style.scrollPaddingTop = `${clearance()}px`;
      queue();
    });
    size.observe(top);
    size.observe(nav);
    window.addEventListener('scroll',queue,{passive:true});
    show(0);
    const target = concept && document.getElementById('concept-' + concept);
    const jumpFrame = target && requestAnimationFrame(() => {
      target.focus({ preventScroll: true });
      window.scrollBy(0, target.getBoundingClientRect().top - clearance() - 8);
    });
    return ()=>{
      if (jumpFrame) cancelAnimationFrame(jumpFrame);
      size.disconnect();window.removeEventListener('scroll',queue);
      document.documentElement.style.scrollPaddingTop='';
      cancelAnimationFrame(frame);unbind?.();
    };
  }

  window.NSCAChapterLayout = { render, bind };
})();
