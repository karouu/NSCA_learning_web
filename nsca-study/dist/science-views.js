(() => {
  'use strict';

  function energySystems(host) {
    const examples = [
      { task: '一次最大纵跳', focus: 0, reason: '起跳的瞬时功率很高。已储存的 ATP 被迅速使用，磷酸肌酸可以快速补充 ATP。' },
      { task: '30 秒全力骑行', focus: 1, reason: '高功率持续数十秒时，磷酸肌酸储量下降，快速糖酵解成为重要来源，有氧系统也在贡献。' },
      { task: '30 分钟稳定慢跑', focus: 2, reason: '保持可持续的配速时，线粒体内的氧化代谢提供大部分 ATP，底物包括碳水化合物和脂肪。' },
    ];
    const systems = [
      ['磷酸原系统', '磷酸肌酸', '极快', '很小'],
      ['糖酵解系统', '葡萄糖、肌糖原', '快', '中等'],
      ['氧化系统', '碳水化合物、脂肪等', '相对较慢', '大'],
    ];
    const body = NSCAView.section(host, {
      format: '运动情境对照', title: '不同运动怎样再合成 ATP？',
      lead: '三套系统从运动开始就共同供能。选择任务，比较它对供能速率和容量的要求。',
    }, `<div class="sc-choices" role="group" aria-label="运动情境">${examples.map((x,i)=>`<button type="button" data-scenario="${i}">${x.task}</button>`).join('')}</div>
      <div class="sc-energy">${systems.map(([name,source,rate,capacity],i)=>`<article data-system="${i}"><h3>${name}</h3><dl><dt>底物</dt><dd>${source}</dd><dt>供能速率</dt><dd>${rate}</dd><dt>供能容量</dt><dd>${capacity}</dd></dl></article>`).join('')}</div>
      <p class="sc-insight" aria-live="polite"></p>`);
    const choose = index => {
      const item = examples[index];
      body.querySelectorAll('[data-scenario]').forEach((button,i)=>button.setAttribute('aria-pressed', String(index === i)));
      body.querySelectorAll('[data-system]').forEach((card,i)=>card.classList.toggle('sc-emphasis', item.focus === i));
      body.querySelector('.sc-insight').textContent = `${systems[item.focus][0]} · ${item.reason}`;
    };
    body.querySelectorAll('[data-scenario]').forEach((button,i)=>button.onclick=()=>choose(i));
    choose(0);
  }

  function torque(host) {
    const body = NSCAView.section(host, {
      format: '力矩实验', title: '同一负重，为什么前臂水平时更费力？',
      lead: '以肘为转轴，只计算手中负重产生的重力矩。固定重力 50 N、肘到负重点的距离 0.30 m，改变前臂与竖直向下方向的夹角。',
    }, `<div class="sc-lever"><canvas class="sc-lever-scene" role="img" aria-label="肘轴、前臂、重力作用线与垂直力臂示意"></canvas>
      <div class="sc-lever-values"><label for="sc-arm-angle">前臂与竖直方向的夹角 <output data-angle for="sc-arm-angle"></output></label>
      <input id="sc-arm-angle" type="range" min="0" max="90" step="1" value="45">
      <div class="sc-range-ends"><span>0° 垂下</span><span>90° 水平</span></div>
      <dl><dt>垂直力臂</dt><dd data-distance></dd><dt>外力矩大小</dt><dd data-moment></dd></dl>
      <p data-formula></p></div></div>`);
    const canvas = body.querySelector('canvas'), context = canvas.getContext('2d');
    const input = body.querySelector('input');
    const axisDistance = 0.3, gravity = 50;
    function draw() {
      const angle = Number(input.value), radians = angle * Math.PI / 180;
      const arm = axisDistance * Math.sin(radians), moment = gravity * arm;
      body.querySelector('[data-angle]').textContent = `${angle}°`;
      input.setAttribute('aria-valuetext', `${angle} 度，垂直力臂 ${(arm*100).toFixed(1)} 厘米，外力矩 ${moment.toFixed(1)} 牛米`);
      body.querySelector('[data-distance]').textContent = `${(arm * 100).toFixed(1)} cm`;
      body.querySelector('[data-moment]').textContent = `${moment.toFixed(1)} N·m`;
      body.querySelector('[data-formula]').textContent = `垂直力臂 = 0.30 × sin ${angle}° ≈ ${arm.toFixed(3)} m。外力矩 = 50 N × 垂直力臂。`;
      if (!context || !canvas.clientWidth || !canvas.clientHeight) return;
      const width = canvas.clientWidth, height = canvas.clientHeight;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
      }
      const ctx = context, left = width * .25, top = height * .25;
      const length = Math.min(height * .46, width * .40);
      const handX = left + Math.sin(radians) * length, handY = top + Math.cos(radians) * length;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      function line(x1,y1,x2,y2,color,lineWidth=2,dash=[]) {
        ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=lineWidth;ctx.setLineDash(dash);
        ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();ctx.setLineDash([]);
      }
      function point(x,y,r,color) { ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill(); }
      function label(text,x,y,align='left',color='#eff5e8'){
        ctx.fillStyle=color;ctx.font='600 14px system-ui,sans-serif';ctx.textAlign=align;ctx.fillText(text,x,y);
      }
      line(left,top-32,left,top,'#8cb19d',12);
      line(left,top,left,top+length+26,'#88a99a',1,[3,5]);
      line(handX,top-14,handX,height-18,'#e7a78f',1.5,[4,4]);
      line(left,top,handX,handY,'#d8e7cd',9);
      point(left,top,6,'#e2f277');point(handX,handY,9,'#f5b398');
      const arrowBottom = handY + 31;
      line(handX,handY+6,handX,arrowBottom,'#f5b398',2.5);
      line(handX,arrowBottom,handX-4,arrowBottom-6,'#f5b398',2);
      line(handX,arrowBottom,handX+4,arrowBottom-6,'#f5b398',2);
      const baseline = height-17;
      line(left,baseline,handX,baseline,'#e2f277',2.5);
      for(const x of [left,handX]) line(x,baseline-4,x,baseline+4,'#e2f277');
      label('肘轴',left-11,top+3,'right');
      label('重力 50 N',handX+12,arrowBottom-2,'left','#ffc0a7');
      label(`力臂 ${(arm*100).toFixed(1)} cm`,(left+handX)/2,baseline-9,'center','#e2f277');
    }
    input.addEventListener('input', draw);
    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    draw();
    return () => observer.disconnect();
  }

  function adaptation(host) {
    const records = [
      ['训练当次', '最后一组比第一组少做两次，运动后局部肌肉胀起。', '急性反应', '疲劳和暂时充血都能在一节课内出现。单次围度变化不足以判断肌肥大。'],
      ['数次练习后', '相同动作更熟练，完成负荷增加，体围还没有明显变化。', '技术与神经适应', '协调、募集和放电特征都可能改善力量表现。用同一动作标准复测，减少熟悉测试的影响。'],
      ['持续训练后', '在一致的测量条件下，多次复测发现目标肌肉横截面积持续增加。', '结构适应', '这类长期记录支持肌肥大。肌力也受神经因素影响，骨与肌腱的适应速度又有差异。'],
    ];
    NSCAView.section(host, {
      format:'训练日志判读', title:'训练后哪些变化能算作适应？',
      lead:'按观察时间阅读三条记录，先判断可能的机制，再展开解释。',
    }, `<div class="sc-log">${records.map(([time,observation,concept,reason])=>`<div class="sc-log-entry"><strong class="sc-log-time">${time}</strong><div><p class="sc-record">${observation}</p><details><summary>解释这条记录</summary><p><b>${concept}</b>　${reason}</p></details></div></div>`).join('')}</div>`);
  }

  function endurance(host) {
    NSCAView.section(host, {
      format:'配对数据判读', title:'同一功率下，心率下降意味着什么？',
      lead:'同一位骑行者在类似环境下以相同的亚最大功率达到稳态。用两次示例读数推算心输出量。',
    }, `<div class="sc-pair"><table><caption>相同工作负荷下的两次测试 · 教学示例</caption>
      <thead><tr><th scope="col">指标</th><th scope="col">训练前</th><th scope="col">一段耐力训练后</th></tr></thead>
      <tbody><tr><th scope="row">骑行功率</th><td>100 W</td><td>100 W</td></tr>
      <tr><th scope="row">心率</th><td>120 次/分</td><td><strong>100 次/分</strong></td></tr>
      <tr><th scope="row">每搏量</th><td>80 mL/次</td><td><strong>96 mL/次</strong></td></tr></tbody></table></div>
      <details class="sc-derivation"><summary>核对推算与解释</summary><div><p><b>训练前</b>　120 × 80 = 9,600 mL/分</p><p><b>训练后</b>　100 × 96 = 9,600 mL/分</p>
      <p class="sc-explain">本例两次均为 9.6 L/分。每搏量增加，可以弥补心率降低。实际比较还要核对功率、体位和测量条件，两次结果也可能并不相等。</p></div></details>`);
  }

  function nutrition(host) {
    const nutrients = [
      {name:'碳水化合物', grams:30, factor:4,role:'支持运动供能与糖原补充'},
      {name:'蛋白质', grams:7, factor:4,role:'提供组织合成和修复所需的氨基酸'},
      {name:'脂肪', grams:8, factor:9,role:'提供能量、必需脂肪酸并帮助吸收脂溶性维生素'},
    ];
    const body = NSCAView.section(host, {
      format:'营养标签读图', title:'一份食物的能量怎样估算？',
      lead:'用一张示例标签练习把克数换算成千卡。切换食用份数，观察各营养素的能量贡献。',
    }, `<div class="sc-nutrition"><div class="sc-label">
      <h3>示例营养成分</h3><p>每份</p><dl>${nutrients.map(n=>`<div><dt>${n.name}</dt><dd>${n.grams} g</dd></div>`).join('')}</dl></div>
      <div class="sc-nutrient-values"><label>食用份数 <select aria-label="食用份数"><option value="0.5">半份</option><option value="1" selected>1 份</option><option value="2">2 份</option></select></label>
      <p class="sc-kcal"><output></output> <span>kcal</span></p>
      <div class="sc-nutri-list">${nutrients.map(n=>`<div><div class="sc-nutri-caption"><strong>${n.name}</strong><span data-contribution></span></div><p>${n.role}</p></div>`).join('')}</div></div></div>`);
    const select = body.querySelector('select'), result = body.querySelector('output');
    function recalculate(){
      const portions=Number(select.value);
      const total=nutrients.reduce((sum,n)=>sum+n.grams*n.factor*portions,0);
      result.value=`约 ${total}`;
      body.querySelectorAll('[data-contribution]').forEach((label,i)=>{
        const n=nutrients[i], grams=n.grams*portions;
        label.textContent=`${grams} g × ${n.factor} kcal/g = ${grams*n.factor} kcal`;
      });
    }
    select.addEventListener('change',recalculate);
    recalculate();
  }

  const assessments = [
    ['心肺耐力','亚最大功率车测试','记录各级工作负荷与心率，再按相应协议估测有氧能力。','复测沿用相同踏频、负荷分级和终止条件。'],
    ['肌力','标准化最大力量测试','在适合测试的客户中，记录按规定技术与活动幅度完成的最大负荷。','固定器械、动作标准、热身与尝试间的休息。'],
    ['爆发力','纵跳测试','记录跳跃高度。需要推算功率时，采用协议规定的公式。','统一摆臂规则、起跳姿势及测量装置。'],
    ['肌耐力','俯卧撑重复测试','以规定动作标准记录完成的有效次数。','统一动作幅度、技术终止标准和所选测试版本。'],
    ['柔韧性','关节活动范围测量','记录指定关节在特定动作中的角度。','固定测量体位、解剖定位和评估者。'],
    ['身体成分','皮褶测量','记录规定部位的皮褶厚度，可用适用于受测人群的公式估测身体成分。','统一测量位置、仪器及操作技术。'],
    ['生命体征','静息血压','记录收缩压和舒张压，并注明体位和测量条件。','复核静息状态、袖带尺寸、手臂支撑与仪器。'],
  ];
  function assessmentsView(host, chapter){
    const body=NSCAView.section(host,{
      format:'体适能测试选择器',title:'想评估哪一种能力？',
      lead:'按评估目的对照代表性测试、可记录的结果和复测条件。',
    }, `<div class="sc-choices" role="group" aria-label="评估目的">${assessments.map(([name],i)=>`<button type="button" data-assessment="${i}">${name}</button>`).join('')}</div>
      <div class="sc-protocol" aria-live="polite"></div><div class="sc-cuff-demo" data-chapter-id="11" hidden></div>`);
    const protocol = body.querySelector('.sc-protocol'), demo = body.querySelector('.sc-cuff-demo');
    let stopDemo;
    function choose(index){
      stopDemo?.(); stopDemo = undefined;
      demo.hidden=true;demo.replaceChildren();
      const [purpose,method,readout,conditions]=assessments[index];
      body.querySelectorAll('[data-assessment]').forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
      protocol.innerHTML=`<h3>${method}</h3><dl><div><dt>记录什么</dt><dd>${readout}</dd></div><div><dt>怎样复测</dt><dd>${conditions}</dd></div></dl>`;
      if(purpose==='生命体征'){
        demo.hidden=false;
        stopDemo=NSCAView.motion(demo,chapter,{format:'测量演示',title:'听诊读数与袖带压力',lead:'观察袖带逐渐放气时，柯氏音首次出现和消失对应的两个压力。图中读数为一个示例。'});
      }
    }
    body.querySelectorAll('[data-assessment]').forEach((button,i)=>button.onclick=()=>choose(i));
    choose(0);
    return ()=>stopDemo?.();
  }

  Object.assign(window.NSCAChapterViews ||= {},{
    1: (host,c)=>NSCAView.motion(host,c,{format:'肌节机制图',title:'神经信号怎样使肌节缩短？',lead:'沿运动神经末梢、肌纤维膜和肌节追踪信号。观察收缩时两条 Z 线的间距以及粗、细肌丝的重叠。'}),
    2: (host,c)=>NSCAView.motion(host,c,{format:'双循环路径图',title:'一份血液怎样完成肺循环与体循环？',lead:'从右心出发，追踪血液经过肺、左心和周围组织的路径。留意肺动脉与肺静脉各自的血流方向。'}),
    3:energySystems,4:torque,5:adaptation,6:endurance,7:nutrition,11:assessmentsView,
  });
})();

