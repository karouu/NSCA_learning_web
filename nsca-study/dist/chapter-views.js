(() => {
  const views = window.NSCAChapterViews ||= {};

  function section(host, {format, title, lead}, markup = '') {
    host.innerHTML = `<section class="sv-shell"><header class="sv-head"><p class="sv-format"></p><h2></h2><p class="sv-lead"></p></header><div class="sv-body">${markup}</div></section>`;
    host.querySelector('.sv-format').textContent = format;
    host.querySelector('h2').textContent = title;
    host.querySelector('.sv-lead').textContent = lead || '';
    return host.querySelector('.sv-body');
  }

  function motion(host, chapter, labels) {
    host.dataset.chapterId = chapter.id;
    return window.NSCAMotion.mount(host, window.NSCA_MOTIONS[chapter.id], labels);
  }

  function choiceGroup(root, buttons, update, initial = 0) {
    buttons.forEach((button, index) => {
      button.type = 'button';
      button.onclick = () => activate(index);
    });
    function activate(index) {
      buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
      update(index, root);
    }
    activate(initial);
  }

  // A concept map shows parallel relationships; examples attach to a branch.
  function motivation(host) {
    const branches = [
      ['动机来源', '自主选择 · 个人价值', '她说「同事都报名了，我也该跑」', '先问「这件事对你本人有什么意义？」她喜欢在户外有精力与家人同行，这就是可以围绕的个人价值。'],
      ['目标层次', '结果 · 表现 · 过程', '把「想在比赛中跑得好」改成能执行的计划', '名次是结果目标；跑出个人最好成绩是表现目标；本周二、周六按计划练习是过程目标。最后一项最便于客户直接掌控。'],
      ['自我效能', '成功经验 · 具体反馈', '她觉得自己总是坚持不了', '从她有把握完成的一次步行开始。完成后指出她如何安排时间、克服障碍，让信心建立在一次具体的成功上。'],
      ['依从与复盘', '自我监测 · 障碍预案', '加班打断了原定的周二训练', '一起记录发生了什么，约定可行的备选时段。下次咨询时比较计划和实际完成，调整目标。']
    ];
    const root = section(host, {format:'思维导图', title:'什么让客户愿意持续训练？', lead:'以备战第一次跑步比赛的客户为例。点选一个分支，查看教练可以怎样提问和回应。'},
      `<div class="sv-map"><div class="sv-map-core"><span>客户想做到的事</span><strong>持续参加训练</strong></div><div class="sv-branches">${branches.map(([title, sub])=>`<button><strong>${title}</strong><span>${sub}</span></button>`).join('')}</div></div><div class="sv-case-note" aria-live="polite"></div>`);
    choiceGroup(root, [...root.querySelectorAll('button')], i => {
      root.querySelector('.sv-case-note').innerHTML=`<span>咨询情境</span><h3>${branches[i][2]}</h3><p>${branches[i][3]}</p>`;
    });
  }

  function decision(meta, prompt, routes) {
    return host => {
      const root=section(host, meta, `<div class="sv-fork"><h3>${prompt}</h3><div class="sv-fork-options">${routes.map(([label])=>`<button>${label}</button>`).join('')}</div></div><div class="sv-decision" aria-live="polite"></div>`);
      choiceGroup(root,[...root.querySelectorAll('button')], i=>{
        const [, title, action, reason]=routes[i];
        root.querySelector('.sv-decision').innerHTML=`<div><small>当前决定</small><h3>${title}</h3></div><div><p>${action}</p><p class="sv-reason">${reason}</p></div>`;
      });
    };
  }

  function matrix(meta, columns, rows) {
    return host=>{ section(host,meta,`<div class="sv-table-wrap"><table class="sv-table"><thead><tr>${columns.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(([label,...cells])=>`<tr><th scope="row">${label}</th>${cells.map(s=>`<td>${s}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`); };
  }

  function notebook(meta, options, fields, initial = 0) {
    return host=>{
      const root=section(host, meta, `<div class="sv-notebook"><div class="sv-menu" aria-label="${meta.format}">${options.map(([name])=>`<button>${name}</button>`).join('')}</div><article class="sv-page" aria-live="polite"></article></div>`);
      choiceGroup(root,[...root.querySelectorAll('button')], i=>{
        const [name,scenario,...entries]=options[i];
        root.querySelector('article').innerHTML=`<p class="sv-tag">${name}</p><h3>${scenario}</h3><dl>${entries.map((entry,j)=>`<div><dt>${fields[j]}</dt><dd>${entry}</dd></div>`).join('')}</dl>`;
      }, initial);
    };
  }

  function enduranceSession(host) {
    const root=section(host,{format:'训练时间轴',title:'同样的总时长，可以怎样分配强度？',lead:'以下两堂示例课都是 30 分钟。比较每一段的时长、相对强度和恢复位置。'},
      '<div class="sv-switch"><button>持续训练</button><button>间歇训练</button></div><div class="sv-session" aria-live="polite"></div>');
    const sessions=[
      [['热身',5,'warm'],['持续工作',20,'steady'],['冷身',5,'warm']],
      [['热身',5,'warm'],['工作',3,'work'],['恢复',2,'rest'],['工作',3,'work'],['恢复',2,'rest'],['工作',3,'work'],['恢复',2,'rest'],['工作',3,'work'],['恢复',2,'rest'],['冷身',5,'warm']]
    ];
    choiceGroup(root,[...root.querySelectorAll('button')],i=>{
      const entries=sessions[i];
      const segments=entries.map(([name,time,kind])=>`<span class="sv-block ${kind}" style="flex-grow:${time}" title="${name} ${time} 分钟"><b>${time}</b></span>`).join('');
      root.querySelector('.sv-session').innerHTML=`<div class="sv-session-plot" aria-label="${entries.map(([n,t])=>n+t+'分钟').join('，')}">${segments}</div><div class="sv-axis"><span>0 分钟</span><span>30 分钟</span></div><p class="sv-key"><i class="warm"></i>热身 / 冷身 ${i?'<i class="work"></i>工作 <i class="rest"></i>恢复':'<i class="steady"></i>稳定工作'}</p><div class="sv-case-note"><span>读图要点</span><h3>${i?'4 轮工作与恢复交替':'中间连续工作 20 分钟'}</h3><p>${i?'每轮工作 3 分钟、主动恢复 2 分钟，工作段合计 12 分钟。分析间歇课时，同时看工作强度和恢复条件。':'热身和冷身各 5 分钟。中间工作段维持相对稳定的用力水平，可用心率或主观用力感监测。'}</p></div>`;
    });
  }

  function facility(host) {
    const zones=[
      ['入口通道','到达与转移','沿入口走到训练站，检查无障碍路线、通道宽度和绊倒物。'],
      ['自由重量区','动作与保护空间','在深蹲架和长凳周围留出保护与装卸空间，核查挡杆、配重片归位和地面。'],
      ['有氧器械区','使用与退出空间','按器材说明检查跑带后方及上下机空间，核实电线走向、紧急停止装置。'],
      ['急救点与出口','呼救、取物与疏散','从最远训练站走一遍到 AED 和出口的路线，核对通行与团队分工。']
    ];
    const root=section(host,{format:'场地平面图',title:'沿着客户的动线检查训练空间',lead:'点选平面图中的区域，查看该处的巡检任务。图中位置用于练习，不代表实际场馆尺寸。'},
      `<div class="sv-plan" aria-label="健身设施示意平面图">${zones.map(([z],i)=>`<button class="zone-${i}"><i aria-hidden="true"></i><strong>${z}</strong></button>`).join('')}</div><div class="sv-case-note" aria-live="polite"></div>`);
    choiceGroup(root,[...root.querySelectorAll('button')],i=>{const [,title,detail]=zones[i];root.querySelector('.sv-case-note').innerHTML=`<span>巡检任务</span><h3>${title}</h3><p>${detail}</p>`;});
  }

  function breakEven(host) {
    const root=section(host,{format:'经营测算',title:'每月多少节课能覆盖这项服务的成本？',lead:'用一个私人训练工作室的简化案例，调整月固定成本、每节课收入和变动成本，观察盈亏平衡点。'},
      `<div class="sv-calc"><div class="sv-fields">${[['固定成本（元 / 月）',6000],['课时收入（元 / 节）',300],['变动成本（元 / 节）',100]].map(([s,v])=>`<label>${s}<input type="number" required value="${v}" min="0" max="10000000" step="0.01"></label>`).join('')}</div><div class="sv-total" aria-live="polite"><span>每月盈亏平衡课时</span><strong></strong><p></p></div></div>`);
    const inputs=[...root.querySelectorAll('input')],out=root.querySelector('.sv-total strong'),explain=root.querySelector('.sv-total p');
    function update(){
      const [fixed,price,cost]=inputs.map(input=>Math.round(input.valueAsNumber*100));
      const contribution=price-cost;
      if(inputs.some(input=>!input.validity.valid)){out.textContent='待计算';explain.textContent='请为三项填写有效的非负金额，最多保留两位小数。';return;}
      if(fixed===0){out.textContent='0 节';explain.textContent=contribution<0?'固定成本为零，每多售一节课都会增加亏损。':'固定成本为零，零课时即可覆盖当前成本。';return;}
      if(contribution<=0){out.textContent='无法覆盖';explain.textContent='每节课贡献的金额必须为正，增加课时才能分摊固定成本。';return;}
      out.textContent=`${Math.ceil(fixed/contribution).toLocaleString('zh-CN')} 节`;
      explain.textContent=`每节课贡献 ${contribution/100} 元。用月固定成本除以每节课贡献，向上取整得到所需课时。`;
    }
    inputs.forEach(input=>input.addEventListener('input',update));update();
  }

  views[8]=motivation;
  views[9]=decision({format:'筛查决策树',title:'初次咨询后，该继续、补问还是转介？',lead:'从三次不同的面谈中选择一个分支，观察哪条信息改变了下一步决定。'},'客户在运动前筛查中提供了什么信息？',[
    ['资料齐全，符合开始条件','继续安排适当评估','确认目标、测试用途及知情同意，选择与客户情况匹配的项目。','判断依据来自完整的筛查工具、活动史、计划强度和机构流程。'],
    ['问卷有答案不明确','补问，再决定','请客户具体描述相关病史、症状与活动背景；按筛查表的后续问题核实。','记录原话与缺失信息，避免把空白或含糊回答当作阴性结果。'],
    ['报告近期运动时胸部不适','暂缓测试，转介评估','暂缓计划中的运动测试，按筛查程序寻求医疗评估。当前出现紧急症状时，按急救预案响应。','风险线索会改变行动优先级，知情同意不能替代医疗评估。']
  ]);
  views[10]=matrix({format:'测试设计对照',title:'两个结果相差 3 次，能说明客户进步了吗？',lead:'同一客户两次俯卧撑测试分别完成 12 次与 15 次。先审查两次测试是否可比，再解释差值。'},['判断维度','需要查证的条件','对结果的影响'],[
    ['效度','目标是否为上肢局部肌耐力？','测试任务须能代表要测的能力。'],
    ['可靠性','计数标准、测试者、动作幅度是否一致？','评分口径或动作幅度变化都可能改变次数。'],
    ['测试条件','热身、此前的训练疲劳和休息条件是否一致？','条件不一致时，3 次差异可能含有测量波动。'],
    ['反馈','能否结合历史记录及本次技术质量？','说明差异和测量条件，约定下一次标准化复测。']
  ]);
  views[12]=notebook({format:'动作进阶对照',title:'要改变练习难度，先选对变量',lead:'选择一个训练目的，比较起始动作、进阶方式和进入下一档的条件。'},[
    ['热身','准备接下来的下肢训练','低强度步行或骑车，逐步提高活动水平。','加入与主项相关的动态活动和轻负荷练习。','动作节奏、姿势和呼吸能配合目标任务。'],
    ['自重练习','用支撑高度调节俯卧撑','选择可保持完整控制的较高支撑面。','逐步降低手部支撑高度，观察全身是否保持对齐。','能用稳定幅度完成计划重复，躯干没有持续塌陷。'],
    ['稳定球','改变支撑条件练习躯干控制','先用稳定支撑面建立动作。','以更可控的幅度引入球，保留足够支撑。','客户能控制球与躯干，并保持自然呼吸。']
  ],['起点','调整','观察'],1);
  views[13]=(h,c)=>motion(h,c,{format:'动作分解',title:'深蹲的一次重复',lead:'切换到下降和底部，观察侧面图中髋膝屈曲、足部支撑与负重位置。'});
  views[14]=(h,c)=>motion(h,c,{format:'划船机技术',title:'从抓水到回程，看清发力顺序',lead:'对照驱动和回程两个方向，观察腿、躯干与手臂的衔接。'});
  views[15]=notebook({format:'处方设计对照',title:'同一个深蹲，三个不同的训练目标',lead:'比较目标改变后，负荷、工作量、间歇和进阶依据怎样一起改变。'},[
    ['最大力量','优先保持高力输出','在技术稳定的前提下使用较高相对负荷、较少重复。','留足组间恢复，并把优先动作排在疲劳较少时。','观察同一动作、相同技术标准下的举重表现。'],
    ['肌肥大','积累目标肌群可恢复的训练量','选择能以可控技术完成的负荷，记录有效工作组。','分配周组数，并观察恢复是否足以维持下次训练质量。','记录负荷、组次和主观费力；根据持续表现调节变量。'],
    ['局部肌耐力','保持较长时间的重复工作','以较轻负荷增加高质量重复。','按目标工作时间和实际技术表现安排间歇。','比较同负荷、同间歇下能稳定完成的重复次数。']
  ],['负荷与组次','组织安排','进阶线索']);
  views[16]=enduranceSession;
  views[17]=(h,c)=>motion(h,c,{format:'慢动作观察',title:'反向跳的拉长—缩短周期',lead:'对比离心制动、缓冲转换和向心蹬伸，留意转换时间与动作质量。'});
  views[18]=matrix({format:'人群对照',title:'同样是坐下再站起，教练关注什么？',lead:'用同一项功能动作，比较不同人群的目标和现场安排。具体选择仍由个人能力与筛查结果决定。'},['客户','训练重点','当场可调整的条件'],[
    ['青春期前儿童','学习协调和基本动作，使用清楚、简短的提示。','采用适合身高的支撑物，安排监督和有趣的练习。'],
    ['老年客户','把下肢力量、平衡与起身能力联系起来。','调整座面高度、扶持条件与恢复时间，观察稳定性。'],
    ['孕期客户','结合孕期进程、舒适度和医疗指导选择动作。','核对筛查结果与已知限制，按当日反应调整支撑与活动范围。']
  ]);
  views[19]=notebook({format:'客户案例',title:'从客户的诉求判断教练可以做什么',lead:'选择一个案例，比较能提供的训练支持以及需要交给专业团队的问题。'},[
    ['体重管理','客户希望开始活动，但长时间负重行走很不舒服。','了解既往活动、可耐受时长和器械偏好。','协商可行的低冲击活动并记录耐受变化。','出现持续症状或需要个体治疗饮食时转介。'],
    ['糖尿病','客户首次参加健身课，并已有个人血糖管理计划。','了解运动史、医护团队给出的计划与既往运动反应。','与客户核对准备事项，按个人计划和机构流程监测与记录。','药物剂量和个体化医疗调整由医疗团队决定。'],
    ['饮食失调线索','客户因进食而强烈自责，希望通过加练补偿。','私下倾听并记录具体言行，使用尊重的措辞。','优先关注安全，协商合适的专业支持。','将疑似饮食失调问题转介，不自行诊断或制订限制饮食。']
  ],['先了解','教练行动','专业协作']);
  views[20]=decision({format:'现场判断',title:'心肺疾病客户的当次反应如何改变安排？',lead:'以已有个体运动计划的客户为例，选择现场观察到的情境。'},'这堂课观察到什么？',[
    ['状态稳定，符合个人计划','按计划监测','核对医嘱、强度指标与当天反应，循序推进。','会影响心率反应的药物可能改变心率指标的解释。'],
    ['出现新的异常气短','立即停止并评估情况','依场馆预案和受训职责应对，视严重程度及时求助。','异常症状需要处理，记录当时的活动、症状与反应。'],
    ['胸部不适伴明显急症表现','启动应急预案','立即停止运动，呼叫急救并安排现场人员按受训职责协助。','完成交接和客观记录，复训应结合后续医疗指导。']
  ]);
  views[21]=matrix({format:'康复交接单',title:'接到康复团队的训练许可后，还要核对什么？',lead:'把书面限制、健身房动作和反馈记录放在同一张交接单上。'},['交接项目','训练前需要核实','训练后需要记录'],[
    ['允许的活动','获准的动作、负荷、活动范围及禁忌。','实际动作、负荷和完成范围。'],
    ['进阶标准','动作控制与耐受的具体要求。','是否达到约定标准，哪些动作需要退阶。'],
    ['症状变化','需要停止或联系康复团队的情形。','当时出现的症状、采取的行动和后续反馈。']
  ]);
  views[22]=notebook({format:'适应性训练案例',title:'从客户的能力出发安排训练环境',lead:'选择客户背景，观察准备工作、现场调整和沟通重点。'},[
    ['脊髓损伤','客户希望从轮椅转移到训练器械。','先问客户习惯的转移方式与所需支持。','核对通道、器械可达性、支撑与皮肤受压位置。','与客户及相关专业人员核实个体限制和异常信号。'],
    ['多发性硬化症','客户说今天比平时更容易疲劳。','了解热敏感、疲劳模式和当天状态。','调整环境温度、工作时长与恢复。','记录耐受和训练时段，作为后续调整依据。'],
    ['癫痫','客户已向教练提供书面发作应对计划。','核对预案、可能的诱因和求助职责。','安排合适监督，排除可能加重跌倒后果的环境风险。','确保相关人员知道如何按预案求助和记录。'],
    ['脑瘫','客户想提高站起与转身时的稳定性。','询问日常移动方式、偏好和功能目标。','视需要调整支撑面、幅度、器材和提示节奏。','与客户共同核实哪种动作安排最有帮助。']
  ],['了解','适配','协作']);
  views[23]=matrix({format:'赛季计划表',title:'把力量课放进运动员的赛历',lead:'沿一个训练年度阅读，比较各阶段要保留的能力和需要管理的疲劳。'},['阶段','力量训练的侧重点','计划时先核对'],[
    ['准备期','建立基础能力，逐步增加训练刺激。','项目需求、训练史和短板。'],
    ['临近比赛','提高专项相关性，调整量与强度。','关键比赛日期、技术课负荷与恢复。'],
    ['比赛期','在比赛间维持关键能力，管理疲劳。','本周比赛密度、出场时间和状态。'],
    ['过渡期','安排恢复、复盘与下一周期评估。','本赛季目标完成情况及未解决问题。']
  ]);
  views[24]=facility;
  views[25]=decision({format:'职业伦理案例',title:'面对同一份健康记录，谁可以看？',lead:'客户在咨询时提供了健康信息。选一个请求方，判断教练的下一步行动。'},'是谁在索取这份资料？',[
    ['同场训练的朋友','保护客户隐私','不披露记录，建议对方直接与客户沟通。','熟悉客户或一起训练，不等于得到客户授权。'],
    ['参与协作的康复人员','先核对授权与用途','依适用规定和机构流程核验身份、授权范围与必要信息，使用合适渠道交接。','专业协作仍然需要控制披露范围并留存记录。'],
    ['客户本人','按流程提供查阅','核验身份，说明记录内容，并按机构规定办理查阅。','记录使用可观察的事实和行动，避免推测性诊断。']
  ]);
  views[26]=breakEven;
  window.NSCAView={section,motion};
})();

