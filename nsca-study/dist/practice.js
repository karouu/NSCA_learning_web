(() => {
  'use strict';

  const formats = {
    choice: '概念辨析', case: '教练案例', order: '步骤排序', match: '概念配对',
    number: '计算填空', chart: '图表判读', motion: '动作观察'
  };
  let serial = 0;
  const escape = value => String(value ?? '').replace(/[&<>"']/g, char =>
    ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[char]));
  const formatName = question => formats[question[4]?.kind] || formats.choice;
  const numericOptions = /^([\d]+(?:\.\d+)?)\s*(千卡|kg|次|组|厘米|次\/分钟|分钟)?$/i;

  function enrichOriginal(question) {
    if (question[4]) return;
    const [stem, options, correct] = question;
    const numbers = options.map(option => option.trim().match(numericOptions));
    if (numbers.every(Boolean) && numbers.every(n => n[2] === numbers[0][2])
      && new Set(numbers.map(n => Number(n[1]))).size === options.length
      && /多少|应是|约为/.test(stem)) {
      question[4] = {kind: 'number', value: Number(numbers[correct][1]), unit: numbers[correct][2] || ''};
      return;
    }
    const end = stem.lastIndexOf('。');
    if (end > 8 && end < stem.length - 3 && /客户|会员|学员|教练|训练者|运动员/.test(stem.slice(0, end))) {
      question[4] = {kind: 'case', history: stem.slice(0, end+1), prompt: stem.slice(end+1)};
    }
  }

  function enrich(bank) {
    for (const [id, additions] of Object.entries(window.NSCA_PRACTICE_ITEMS || {})) {
      const items = bank[id];
      if (!items) continue;
      items.forEach(enrichOriginal);
      for (const q of additions) {
        if (items.some(item => item[0] === q[0])) continue;
        q[4].supplement = true;
        items.push(q);
      }
    }
    return bank;
  }

  function order(questions) {
    const original = [], supplemental = [];
    questions.forEach((q, index) => (q[4]?.supplement ? supplemental : original).push(index));
    return [...supplemental, ...original];
  }

  function shuffledIndices(n, seed) {
    const indices = Array.from({length:n}, (_,i) => i);
    for (let i = n-1; i>0; i--) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const j = seed % (i+1);
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    return indices;
  }

  function mixIndices(n, seedText) {
    let seed = 2166136261;
    for (const ch of seedText) seed = Math.imul(seed ^ ch.charCodeAt(0), 16777619) >>> 0;
    const indices = shuffledIndices(n, seed);
    if (n > 1 && indices.every((x,i) => x === i)) indices.push(indices.shift());
    return indices;
  }

  function caseEvidence(meta) {
    if (!meta.history) return '';
    return `<aside class="pr-case"><span class="pr-case-rule" aria-hidden="true"></span><div>
      ${meta.setting ? `<h3>${escape(meta.setting)}</h3>` : ''}
      <p>${escape(meta.history)}</p></div></aside>`;
  }

  function chartEvidence(meta) {
    const max = Math.max(...meta.series.map(([,value]) => value));
    return `<figure class="pr-chart"><figcaption>${escape(meta.title)}<small>${escape(meta.unit)}</small></figcaption>
      <ul>${meta.series.map(([label,value]) => `<li><span>${escape(label)}</span>
      <i aria-hidden="true"><b style="width:${100 * value / max}%"></b></i><strong>${escape(value)}</strong></li>`).join('')}</ul></figure>`;
  }

  function factEvidence(meta) {
    if (!meta.facts) return '';
    return `<dl class="pr-facts">${meta.facts.map(([label,value]) =>
      `<div><dt>${escape(label)}</dt><dd>${escape(value)}</dd></div>`).join('')}</dl>`;
  }

  // Frame interpolation is driven by the learner's transport controls and scrubber.
  const clips = {
    curl: {name:'哑铃弯举 · 侧面', stages:['起始','前臂上举','上方停顿','缓慢下放','回到起点'],
      desc:'上臂贴近躯干，前臂带动手中的负重靠近肩部，再回到起始位。'},
    squat: {name:'深蹲 · 侧面', stages:['站立','下降','最低位置','上升','站立结束'],
      desc:'脚掌保持支撑，骨盆下降并后移，膝部随之移动；随后身体回到站立。'},
    row: {name:'划船机 · 驱动与回程', stages:['抓水位','推蹬中段','拉至结束位','送手回程','回到抓水位'],
      desc:'开始时手臂伸直、膝部弯曲，座椅向后滑行，在驱动后段手柄拉近下胸。'},
    jump: {name:'反向跳 · 制动与蹬伸', stages:['预备','达到低点','蹬伸','腾空','受控落地'],
      desc:'身体先下降，在低位迅速反向，双腿伸展后双足腾空，落地时再次屈曲缓冲。'}
  };

  function clipEvidence(name, uid) {
    const clip = clips[name];
    return `<figure class="pr-clip"><figcaption>${escape(clip.name)}<span class="pr-frame-name"></span></figcaption>
      <canvas width="640" height="230" role="img" aria-label="${escape(clip.desc)}"></canvas>
      <div class="pr-transport"><button type="button" data-clip-play aria-pressed="false">播放动作</button>
      <label for="${uid}-scrub">逐帧观察</label><input type="range" id="${uid}-scrub" min="0" max="100" step="1" value="0" aria-label="动作进度"></div></figure>`;
  }

  function mountClip(host, name) {
    const canvas = host.querySelector('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      canvas.replaceWith(document.createTextNode(clips[name].desc));
      host.querySelector('.pr-transport').hidden = true;
      return () => {};
    }
    const slider = host.querySelector('input'), play = host.querySelector('[data-clip-play]');
    const stageLabel = host.querySelector('.pr-frame-name');
    const radians = deg => deg * Math.PI / 180;
    const point = ([x,y], dx, dy) => [x+dx,y+dy];
    const line = (a,b,color,width) => {
      ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke();
    };
    const dot = (p,size,color) => {
      ctx.fillStyle=color;ctx.beginPath();ctx.arc(...p,size,0,2*Math.PI);ctx.fill();
    };
    function interpolateFrames(keys, t) {
      const step = t * (keys.length-1), a=Math.floor(step), b=Math.min(keys.length-1,a+1);
      const f = (1-Math.cos(Math.PI*(step-a)))/2;
      return keys[a]*(1-f)+keys[b]*f;
    }
    let progress = 0, playing = false, frameId = 0;
    function draw() {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.round(rect.width*dpr), h = Math.round(rect.height*dpr);
      if(canvas.width !== w || canvas.height !== h) {canvas.width=w;canvas.height=h;}
      ctx.resetTransform();ctx.clearRect(0,0,w,h);
      const scale = Math.min(w/330,h/190);
      ctx.setTransform(scale,0,0,scale,w/2-165*scale,h/2-95*scale);
      ctx.lineJoin='round';ctx.lineCap='round';
      const leaf='#d8edb2', bone='#b9d2c5', joint='#f2c66d', gear='#76a196';
      line([22,167],[308,167],gear,1);
      let ankle,knee,hip,shoulder,elbow,hand;
      let toe=14;
      if (name === 'row') {
        const drive = interpolateFrames([0,.64,1,.7,0], progress);
        const bodyLean = interpolateFrames([-.28,-.18,.27,-.17,-.28], progress);
        ankle=[107,151];hip=[149+45*drive,132];
        const dx=hip[0]-ankle[0],dy=hip[1]-ankle[1],distance=Math.hypot(dx,dy);
        const height=Math.sqrt(Math.max(0,46*46-distance*distance/4));
        knee=[(ankle[0]+hip[0])/2+dy/distance*height,(ankle[1]+hip[1])/2-dx/distance*height];
        shoulder=point(hip,40*bodyLean,-44);const pull=interpolateFrames([0,0,1,0,0],progress);
        hand=point(shoulder,-52+45*pull,15);elbow=point(shoulder,-26+44*pull,14+13*pull);
        line([99,150],[236,150],gear,5);line(point(hip,-10,6),point(hip,11,6),gear,6);
        dot([75,138],14,gear);dot([75,138],9,'#264a40');line([75,132],hand,gear,2);
        toe=-13;
      } else {
        const depth = interpolateFrames(name==='jump'?[0,1,.02,0,.63]:name==='curl'?[0,0]:[0,.52,1,.52,0],progress);
        const lift = name==='jump'?interpolateFrames([0,0,0,27,0],progress):0;
        ankle=[167,160-lift];
        const shin=radians(7+25*depth), thigh=radians(5+74*depth), torso=radians(5+25*depth);
        knee=point(ankle,40*Math.sin(shin),-40*Math.cos(shin));
        hip=point(knee,-43*Math.sin(thigh),-43*Math.cos(thigh));
        shoulder=point(hip,42*Math.sin(torso),-42*Math.cos(torso));
        if(name==='curl'){
          const angle=radians(16+121*interpolateFrames([0,.55,1,.6,0],progress));
          elbow=point(shoulder,0,31);hand=point(elbow,27*Math.sin(angle),27*Math.cos(angle));
          line(point(hand,-8,-4),point(hand,8,4),gear,6);
          dot(point(hand,-8,-4),5,joint);dot(point(hand,8,4),5,joint);
        } else {elbow=point(shoulder,17,14);hand=point(elbow,16,-7);}
      }
      const head=point(shoulder,1,-13);
      line(hip,shoulder,bone,13);line(shoulder,head,bone,7);dot(head,10,leaf);
      line(hip,knee,leaf,9);line(knee,ankle,bone,8);line(ankle,point(ankle,toe,4),bone,5);
      line(shoulder,elbow,bone,7);line(elbow,hand,leaf,6);
      for(const p of [hip,knee,elbow,shoulder])dot(p,3,joint);
      const stage=clips[name].stages[Math.round(progress*4)];
      stageLabel.textContent=stage;
      slider.value=String(Math.round(100*progress));
      slider.setAttribute('aria-valuetext', stage+'，'+slider.value+'%');
    }
    function stop() {
      cancelAnimationFrame(frameId);playing=false;play.textContent=progress>=1?'重播动作':'播放动作';
      play.setAttribute('aria-pressed','false');
    }
    play.onclick=()=>{
      if(playing){stop();return;}
      playing=true;if(progress>=1)progress=0;
      const initial=performance.now()-progress*4200;
      play.textContent='暂停';play.setAttribute('aria-pressed','true');
      function tick(now){progress=Math.min(1,(now-initial)/4200);draw();if(progress>=1)stop();else frameId=requestAnimationFrame(tick);}
      frameId=requestAnimationFrame(tick);
    };
    slider.oninput=()=>{progress=Number(slider.value)/100;stop();draw();};
    const size=new ResizeObserver(draw);size.observe(canvas);draw();
    return ()=>{stop();size.disconnect();};
  }

  function inputArea(question, params, uid) {
    const [stem, options, correct, , meta={}] = question;
    if (params.answered && ['number','order','match'].includes(meta.kind)) {
      return `<div class="pr-reply"><small>你的作答</small><p>${escape(params.replyText || options[params.choice])}</p></div>`;
    }
    if (meta.kind==='number') {
      const unit=meta.unit ? `<span>${escape(meta.unit)}</span>` : '';
      return `<label class="pr-field-label" for="${uid}-number">你的计算结果</label>
        <div class="pr-number"><input id="${uid}-number" type="text" inputmode="decimal" autocomplete="off" maxlength="32" placeholder="输入数值">${unit}</div>`;
    }
    if(meta.kind==='order'){
      return `<p class="pr-instruction">按先后顺序点选操作。</p><div class="pr-order-pool">
        ${mixIndices(meta.steps.length,stem).map(i=>`<button type="button" data-seq="${i}">${escape(meta.steps[i])}</button>`).join('')}</div>
        <ol class="pr-order-list" aria-label="已选操作顺序"></ol><div class="pr-order-tools">
        <span class="pr-order-count" role="status"></span><button type="button" data-seq-undo disabled>撤销上一步</button></div>`;
    }
    if(meta.kind==='match'){
      const optionsHtml=mixIndices(meta.pairs.length,stem).map(i=>`<option value="${i}">${escape(meta.pairs[i][1])}</option>`).join('');
      return `<p class="pr-instruction">为每条记录选择对应项，每项使用一次。</p><div class="pr-pairs">
        ${meta.pairs.map(([label],i)=>`<label><span>${escape(label)}</span><select data-pair="${i}"><option value="">选择对应项</option>${optionsHtml}</select></label>`).join('')}</div>`;
    }
    const displayOrder = params.optionOrder || (params.optionSeed === undefined
      ? options.map((_, i) => i)
      : shuffledIndices(options.length, params.optionSeed));
    return `<div class="pr-choices" role="radiogroup" aria-labelledby="${uid}-stem">${displayOrder.map((i,at)=>{
      const selected=params.answered && params.choice===i;
      const state=params.answered && i===correct?' pr-is-correct':selected?' pr-is-wrong':'';
      return `<label class="pr-option${state}"><input name="${uid}-answer" type="radio" value="${i}" ${selected?'checked':''} ${params.answered?'disabled':''}>
        <span class="pr-letter" aria-hidden="true">${String.fromCharCode(65+at)}</span><span>${escape(options[i])}</span>
        ${state?`<small>${i===correct?'正确':'你的选择'}</small>`:''}</label>`;
    }).join('')}</div>`;
  }

  function render(host, params) {
    const {question, answered, cursor, total, choice}=params;
    const [stem, options, correct, explanation, meta={}] = question;
    const uid='practice-'+(++serial), kind=meta.kind||'choice';
    const evidence = caseEvidence(meta) + factEvidence(meta)
      + (kind==='chart' ? chartEvidence(meta) : '')
      + (kind==='motion' ? clipEvidence(meta.motion, uid) : '');
    const status=choice===correct?'答对了':'需要再看一次';
    const selectedInfo=answered?`<div class="pr-feedback ${choice===correct?'is-right':'is-wrong'}" role="status">
      <strong>${status}</strong><p class="pr-key">正确答案 · ${escape(options[correct])}</p><p>${escape(explanation)}</p></div>`:'';
    host.innerHTML=`<section class="pr-card" data-format="${kind}"><div class="pr-progress">
      <span class="pr-format"><i aria-hidden="true"></i>${escape(formatName(question))}</span>
      <span class="pr-count">第 <b>${cursor+1}</b> / ${total} 题</span></div>
      <progress aria-label="本次练习进度" value="${cursor+(answered?1:0)}" max="${total}"></progress>
      <div class="pr-content">${evidence}<h2 id="${uid}-stem" class="pr-stem">${escape(meta.prompt||stem)}</h2>
      <form novalidate>${inputArea(question,params,uid)}
      <p class="pr-error" role="status" hidden></p>${selectedInfo}
      <div class="pr-footer"><div class="pr-secondary">
      ${cursor>0?'<button type="button" class="pr-back" data-back>上一题</button>':''}
      </div>
      ${answered?`<button type="button" class="pr-submit" data-next>${cursor===total-1?'查看成绩':'下一题'}</button>`:'<button type="submit" class="pr-submit">核对答案</button>'}</div></form></div></section>`;
    const $=selector=>host.querySelector(selector);
    const error=$('.pr-error'), form=$('form');
    const selected=[];
    function notify(message){error.hidden=!message;error.textContent=message;}
    function syncSequence(){
      $('.pr-order-list').innerHTML=selected.map(i=>`<li>${escape(meta.steps[i])}</li>`).join('');
      $('.pr-order-count').textContent=`已排 ${selected.length} / ${meta.steps.length} 项`;
      $('[data-seq-undo]').disabled=selected.length===0;
      host.querySelectorAll('[data-seq]').forEach(b=>{b.disabled=selected.includes(Number(b.dataset.seq));});
    }
    if(!answered && kind==='order'){
      host.querySelectorAll('[data-seq]').forEach(b=>b.onclick=()=>{selected.push(Number(b.dataset.seq));syncSequence();notify('');});
      $('[data-seq-undo]').onclick=()=>{selected.pop();syncSequence();notify('');};syncSequence();
    }
    if($('[data-back]'))$('[data-back]').onclick=()=>params.onStep(-1);
    if($('[data-next]'))$('[data-next]').onclick=()=>params.onStep(1);
    form.oninput=()=>notify('');
    form.onsubmit=event=>{
      event.preventDefault();
      if(answered || form.dataset.submitted) return;
      let index, reply;
      const wrongIndex=correct===0?1:0;
      if(kind==='number'){
        const raw=$('.pr-number input').value.normalize('NFKC').trim();
        if(!/^-?(?:\d+(?:\.\d+)?|\.\d+)$/.test(raw)){notify('请输入一个有效数值。');$('.pr-number input').focus();return;}
        const number=Number(raw);
        const match=options.findIndex(option=>Number(option.match(numericOptions)?.[1] || NaN)===number);
        index=Math.abs(number-meta.value)<1e-8?correct:match>=0?match:wrongIndex;
        reply=raw+(meta.unit?' '+meta.unit:'');
      } else if (kind==='order'){
        if(selected.length!==meta.steps.length){notify('请先为全部操作排序。');return;}
        index=selected.every((v,i)=>v===i)?correct:wrongIndex;
        reply=selected.map(i=>meta.steps[i]).join(' → ');
      } else if (kind==='match'){
        const controls=Array.from(host.querySelectorAll('[data-pair]'));
        const blank=controls.find(s=>s.value==='');
        if(blank){notify('请为每条记录选择对应项。');blank.focus();return;}
        const values=controls.map(s=>Number(s.value));
        if(new Set(values).size!==values.length){notify('每个对应项只能使用一次，请检查配对。');return;}
        index=values.every((v,i)=>v===i)?correct:wrongIndex;
        reply=values.map((v,i)=>meta.pairs[i][0]+'：'+meta.pairs[v][1]).join('；');
      } else {
        const radio=form.querySelector('input[type=radio]:checked');
        if(!radio){notify('请选择一个答案。');form.querySelector('input[type=radio]')?.focus();return;}
        index=Number(radio.value);
      }
      form.dataset.submitted='true';params.onAnswer(index,reply);
    };
    return kind==='motion'?mountClip($('.pr-clip'),meta.motion):()=>{};
  }

  window.NSCAPractice={enrich,order,formatName,render};
})();
