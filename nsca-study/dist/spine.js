(() => {
  'use strict';

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const scale3 = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = a => {
    const len = Math.hypot(a[0], a[1], a[2]) || 1;
    return [a[0] / len, a[1] / len, a[2] / len];
  };

  const ORDINALS = [
    'first', 'second', 'third', 'fourth', 'fifth', 'sixth',
    'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'
  ];

  // Regional teaching palette: distinct hues for C / T / L / S-Co vertebrae and spinal nerves.
  const REGIONS = {
    spine: {
      id: 'spine',
      short: '全脊柱概览',
      badge: '26 块椎骨 · 31 对脊神经',
      boneColor: [.93, .84, .64],
      nerveColor: [1.0, .88, .48],
      hex: '#e7f1a8',
      curve: '四个生理弯曲：颈曲前凸 · 胸曲后凸 · 腰曲前凸 · 骶曲后凸',
      osteology: '成人脊柱由 7 块颈椎、12 块胸椎、5 块腰椎、1 块骶骨（5 椎融合）与 1 块尾骨（3–4 椎融合）借 23 个椎间盘、关节突关节和韧带连结而成，缓冲轴向冲击并传递上下肢力量。',
      nerves: '椎管内容纳脊髓（成人终于 L1–L2 脊髓圆锥）及马尾；共发出 31 对脊神经（颈 8、胸 12、腰 5、骶 5、尾 1），在躯干外侧交织成颈丛、臂丛、肋间神经、腰丛与骶丛。',
      clinical: '抗阻与体能训练需维持脊柱自然生理弯曲，依靠髋、胸椎与肩胛活动分担动作，减少腰颈代偿。'
    },
    cervical: {
      id: 'cervical',
      short: '颈段 C1–C7',
      badge: '7 块颈椎 · 8 对颈神经 (C1–C8)',
      boneColor: [.58, .84, .96],
      nerveColor: [.30, .80, 1.0],
      hex: '#6fd4ff',
      curve: '颈曲（生理前凸）· 三平面高活动度',
      osteology: 'C1 寰椎无椎体与棘突，托颅骨完成屈伸点头；C2 枢椎具齿突，承担约半数头部旋转；C3–C6 棘突短小，横突具横突孔供椎动脉通行；C7 棘突长而明显，称隆椎，是体表计数标志。',
      nerves: '8 对颈神经中 C1–C7 自同序数颈椎上方穿出，C8 自 C7 与 T1 之间穿出。C1–C4 构成颈丛（C3–C5 发膈神经支配膈肌呼吸）；C5–T1 构成臂丛，发出腋、肌皮、桡、正中、尺神经支配肩带与上肢。',
      clinical: '深蹲背杠应置于斜方肌上束或三角肌后束肌腹，勿压迫 C7 棘突；推拉动作保持颈椎中立。高位颈髓损伤可同时影响上肢、躯干与呼吸功能。'
    },
    thoracic: {
      id: 'thoracic',
      short: '胸段 T1–T12',
      badge: '12 块胸椎 · 12 对胸神经 (T1–T12)',
      boneColor: [.52, .86, .69],
      nerveColor: [.28, .87, .60],
      hex: '#6ce5a8',
      curve: '胸曲（生理后凸）· 与肋骨和胸骨围成胸廓',
      osteology: '椎体侧面与横突具肋凹，与 12 对肋骨构成肋椎关节。棘突细长斜向后下呈叠瓦状以限制过伸；关节突关节面近似冠状位，有利于水平面轴向旋转。',
      nerves: '12 对胸神经均自同序数胸椎下方穿出。T1 大部入臂丛；T1–T11 前支为肋间神经，T12 为肋下神经，沿肋沟走行支配肋间肌与腹壁肌群（皮节标志：T4 乳头、T6 剑突、T10 脐）。T1–L2 发出交感神经节前纤维。',
      clinical: '胸椎伸展与旋转受限时，过顶推举与投掷易诱发盂肱关节或腰椎代偿。T6 及以上脊髓损伤者存在自主神经反射异常风险，且最大心率反应可能受交感流出改变影响。'
    },
    lumbar: {
      id: 'lumbar',
      short: '腰段 L1–L5',
      badge: '5 块腰椎 · 5 对腰神经 (L1–L5)',
      boneColor: [.98, .77, .33],
      nerveColor: [1.0, .74, .22],
      hex: '#ffc95c',
      curve: '腰曲（生理前凸）· 主要承重与矢状面屈伸段',
      osteology: '椎体粗大呈肾形，承受上半身重力与外加负荷；棘突宽厚水平后伸。关节突关节面近似矢状位，允许屈伸与侧屈，严格限制轴向旋转（每节仅约 1–2°）以保护纤维环。',
      nerves: '脊髓在 L1–L2 椎间水平收束为脊髓圆锥，下方椎管内为下行的马尾神经根。T12–L4 构成腰丛：股神经（L2–L4）支配屈髋与伸膝（膝跳反射 L3–L4），闭孔神经（L2–L4）穿闭孔支配大腿内收肌；L4–L5 合为腰骶干下行入骶丛。',
      clinical: '硬拉、深蹲与地面搬物时，负重越远离身体，腰骶部外力臂与伸肌负荷越大；应通过核心刚度与髋铰链维持腰椎可控中立，避免大幅弓背或末端腰椎过伸。'
    },
    sacrum: {
      id: 'sacrum',
      short: '骶尾 S1–Co',
      badge: '骶骨与尾骨 · 5 对骶神经 + 1 对尾神经',
      boneColor: [.95, .58, .50],
      nerveColor: [.99, .49, .43],
      hex: '#ff9385',
      curve: '骶曲（生理后凸）· 脊柱—骨盆传力枢纽',
      osteology: '骶骨由 S1–S5 融合呈倒三角形，上部岬向前突，两侧耳状面与髂骨构成稳固的骶髂关节，将躯干负荷分流至双侧髋臼；下端接 3–4 块融合的尾骨，为盆底肌与臀大肌部分纤维提供附着。',
      nerves: '骶神经经 4 对骶前/后孔与骶管裂孔穿出。L4–S4 构成骶丛，经坐骨大孔发出坐骨神经（L4–S3），下行分胫神经（支配腘绳肌、小腿后侧跖屈肌，跟腱反射 S1–S2）与腓总神经（绕腓骨颈支配踝背屈 L4–L5 与足外翻）；S2–S4 含盆腔副交感神经。',
      clinical: '臀推、弓步与单腿支撑依赖骨盆与腰骶协同控制；上升末端以伸髋到位为准，无需用骨盆过度前倾和腰骶过伸换取额外高度。'
    }
  };

  // Detailed clinical, myotome & biomechanics notes for individual vertebrae, discs, and neural tracts.
  const LEVEL_NOTES = {
    C1: ['C1 寰椎（第 1 颈椎）', '呈环形，无椎体和棘突；上关节凹承接枕骨髁（寰枕关节，主导点头屈伸），前弓后方与枢椎齿突成关节。C1 颈神经自枕骨与寰椎之间穿出，支配枕下肌群。'],
    C2: ['C2 枢椎（第 2 颈椎）', '椎体向上发出齿突，作为寰椎与头部水平旋转的枢轴（寰枢关节承担约 50% 转头幅度）。C2 颈神经自寰枢椎间穿出，分布至枕后皮肤（枕大神经）与颈深肌。'],
    C3: ['第 3 颈椎 (C3)', '典型颈椎起始节段，椎体较小、椎孔宽大呈三角形。C3 颈神经自 C2/C3 椎间孔穿出，参与颈丛并向膈神经（C3–C5）提供关键呼吸运动纤维。'],
    C4: ['第 4 颈椎 (C4)', '位于颈曲前凸顶点附近。C4 颈神经自 C3/C4 穿出，支配斜方肌与肩锁区皮节（锁骨上神经），并与 C3、C5 共同组成膈神经驱动膈肌收缩。'],
    C5: ['第 5 颈椎 (C5)', '下颈段活动度大。C5 颈神经自 C4/C5 穿出进入臂丛上干，主导三角肌肩外展与肱二头肌屈肘（肱二头肌反射 C5–C6），皮节覆盖肩外侧与上臂外侧。'],
    C6: ['第 6 颈椎 (C6)', '颈椎屈伸枢纽节段。C6 颈神经自 C5/C6 穿出，代表肌节为桡侧腕伸肌（伸腕）与旋前圆肌、肱桡肌（桡骨膜反射），皮节延伸至前臂外侧及拇指、食指。'],
    C7: ['C7 隆椎（第 7 颈椎）', '棘突长而末端不分叉，低头时在项背交界处皮下最易触及，是计数椎骨与安置高杠深蹲杠位的重要避让标志（杠铃应置于其下方斜方肌肌腹上）。C7 神经主导肱三头肌伸肘、屈腕与伸指，皮节达中指。'],
    C8: ['C8 颈神经根（C7/T1 椎间孔）', '第 8 对颈神经自 C7 颈椎与 T1 胸椎之间穿出，汇入臂丛下干及内侧束（尺神经、正中神经内侧根），主导指深屈肌屈指握力，皮节分布于环指、小指与前臂尺侧。'],
    T1: ['第 1 胸椎 (T1)', '胸廓入口首节，具完整上肋凹与第 1 肋成关节。T1 胸神经大部上行入臂丛下干，支配手内在肌（骨间肌、鱼际/小鱼际精细对掌），并发出第 1 肋间神经与头颈交感纤维。'],
    T2: ['第 2 胸椎 (T2)', '位于肩胛骨上角水平。T2 肋间神经沿第 2 肋沟走行，支配肋间肌并向腋窝与上臂内侧发出肋间臂神经皮支。'],
    T3: ['第 3 胸椎 (T3)', '约平肩胛冈内侧端水平。T3 肋间神经支配上胸壁肋间肌与前外侧胸壁皮肤，协助吸气时提肋扩胸。'],
    T4: ['第 4 胸椎 (T4)', '胸曲后凸渐显。T4 肋间神经对应乳头平面皮节标志，参与上胸廓稳定与呼吸运动。'],
    T5: ['第 5 胸椎 (T5)', '中胸段典型胸椎，棘突细长斜向后下。T5 肋间神经沿第 5 肋下缘走行，支配中胸壁肋间肌群。'],
    T6: ['第 6 胸椎 (T6)', '位于胸曲后凸中段，约平肩胛骨下角偏上。T6 皮节对应胸骨剑突平面；临床与特殊人群训练中，T6 及以上脊髓损伤客户需重点防范自主神经反射异常与心率调节受限。'],
    T7: ['第 7 胸椎 (T7)', '约平肩胛骨下角水平。T7 肋间神经自肋弓前方向腹壁延伸，开始参与腹直肌上部与腹外斜肌的节段神经支配。'],
    T8: ['第 8 胸椎 (T8)', '中下胸段旋转灵活度较高，对投掷、划船和转体动作至关重要。T8 肋间神经共同支配肋间肌与上腹壁肌群（腹壁上反射 T7–T8）。'],
    T9: ['第 9 胸椎 (T9)', '下胸段承重渐增。T9 肋间神经向前下斜行入腹壁，支配腹直肌中段及腹内外斜肌、腹横肌。'],
    T10: ['第 10 胸椎 (T10)', '仅有一对肋凹与第 10 肋相关节。T10 肋间神经对应肚脐平面皮节标志，支配脐周腹壁肌群（腹壁中反射 T9–T10）。'],
    T11: ['第 11 胸椎 (T11)', '与第 11 浮肋相关节，横突无肋凹，形态开始向腰椎过渡；椎管内正对应脊髓腰骶膨大。T11 肋间神经支配下腹壁肌群。'],
    T12: ['第 12 胸椎 (T12)', '胸腰交界枢纽：上关节突似胸椎（利旋转），下关节突转为腰椎矢状位（限旋转），受力集中。T12 神经称肋下神经，沿第 12 浮肋下缘支配下腹壁（耻骨上皮节）。'],
    L1: ['第 1 腰椎 (L1)', '腰段起始，成人脊髓圆锥通常在 L1 下缘至 L1/L2 椎间盘高度终止。L1 腰神经发出髂腹下神经与髂腹股沟神经，分布至腹股沟区与下腹壁肌。'],
    L2: ['第 2 腰椎 (L2)', '椎管内已由脊髓转为马尾神经束。L2 腰神经为腰丛核心根之一，参与股神经与闭孔神经，主导髂腰肌屈髋肌节，皮节覆盖大腿前上侧。'],
    L3: ['第 3 腰椎 (L3)', '位于腰曲前凸中心，横突较长，为腰大肌和腰方肌重要附着点。L3 腰神经经股神经与闭孔神经主导股四头肌伸膝与大腿内收（膝跳反射 L3–L4），皮节达大腿前内侧与膝前。'],
    L4: ['第 4 腰椎 (L4)', '双侧髂嵴最高点连线约平 L4 棘突，是重要体表定位点。L4 腰神经兼具股神经（伸膝）与腰骶干/腓深神经（胫骨前肌踝背屈）支配，皮节延伸至小腿内侧与内踝。'],
    L5: ['第 5 腰椎 (L5)', '椎体前高后低呈楔形，与骶骨形成腰骶角，承受显著剪切与屈伸力矩。L5 腰神经经腰骶干入坐骨神经/腓总神经，主导长伸肌与趾长伸肌（伸趾、背屈）及臀中肌髋外展，皮节达足背与第 1–3 趾。'],
    S1: ['骶骨与尾骨 (S1–S5 · Co)', '5 块骶椎融合成骶骨，借耳状面与髋骨构成骶髂关节传递躯干负荷；下连融合的尾骨。S1–S2 神经主导臀大肌伸髋、腘绳肌屈膝及腓肠肌/比目鱼肌跖屈（跟腱反射），皮节覆盖足跟、足底与足外侧缘。'],
    NR_S1: ['S1 第 1 骶神经根', '自第 1 骶孔穿出，为坐骨神经核心运动根：主导臀大肌伸髋、腓肠肌与比目鱼肌踝跖屈（跟腱反射 S1–S2）及腓骨肌足外翻，皮节覆盖小腿后外侧、足外侧缘与小趾。'],
    S2: ['S2 第 2 骶神经根', '自第 2 骶孔穿出，参与坐骨神经（胫神经）支配腘绳肌、小腿后群与足底内在肌，并发出盆内脏神经（S2–S4 副交感纤维），皮节分布于大腿与小腿后侧。'],
    S3: ['S3 第 3 骶神经根', '自第 3 骶孔穿出，参与骶丛下部与阴部神经、盆内脏神经（S2–S4），协同维持盆底肌张力与括约肌功能，皮节分布于坐骨结节及臀内侧区。'],
    S4: ['S4 第 4 骶神经根', '自第 4 骶孔穿出，主要汇入阴部神经、盆内脏神经与肛尾神经，支配提肛肌、盆底支持结构及会阴部感觉。'],
    S5: ['S5 第 5 骶神经根', '自骶管裂孔穿出，与 S4、Co1 交织为尾丛，分布至尾骨肌及尾骨周围皮肤。'],
    Co1: ['Co1 尾神经根（第 31 对脊神经）', '人类最末一对（第 31 对）脊神经，自骶管裂孔沿尾骨背侧穿出，参与构成尾丛，分布于尾骨尖后方皮肤。'],
    SP_CORD: ['脊髓与脊髓圆锥 (C1–L2)', '属中枢神经系统，自枕骨大孔延续脑干下行于椎管内。具颈膨大（C4–T1，支配上肢）和腰骶膨大（对应 T10–T12 椎骨高度，发出下肢神经），成人终于 L1–L2 椎间水平的脊髓圆锥。'],
    SP_CAUDA: ['马尾与终丝 (L2–Co)', '因脊髓短于椎管，L2 以下的腰、骶、尾神经根在穿出各自椎间孔或骶孔前，于下腰段和骶管内近似垂直聚集成束下行，形似马尾；中央由终丝向下锚定于尾骨背侧。'],
    NP_CERVICAL: ['颈丛与膈神经 (C1–C5)', '由 C1–C4 前支在胸锁乳突肌深面交织成颈丛，支配颈部深浅肌与头颈皮肤；由 C3–C5（以 C4 为主）合为膈神经经胸廓入口下行支配膈肌，维持腹式与胸腹联合呼吸。'],
    NP_BRACHIAL: ['臂丛与上肢神经干 (C5–T1)', '由 C5–C8 及 T1 前支经斜角肌间隙穿锁骨后下方入腋窝，分腋神经（三角肌）、肌皮神经（肱二头肌）、桡神经（肱三头肌与伸腕伸指）、正中神经（旋前、屈腕屈指与拇对掌）及尺神经（尺侧屈腕与手内在肌）。'],
    NP_INTERCOSTAL: ['胸神经 · 肋间与肋下神经 (T1–T12)', 'T1–T11 前支沿第 1–11 肋下缘肋沟前行，T12 沿第 12 肋下缘称肋下神经；节段性支配肋间内外肌与腹直肌、腹内外斜肌、腹横肌，维持呼吸泵与核心腹内压。'],
    NP_FEMORAL: ['腰丛 · 股神经与皮支 (L1–L4)', '腰丛位于腰大肌深面：上部发出髂腹下、髂腹股沟（L1）及股外侧皮神经（L2–L3）；主干股神经（L2–L4）经腹股沟韧带深面入股前区，支配髂腰肌与股四头肌，并续为隐神经伴胫骨内侧下行。'],
    NP_OBTURATOR: ['腰丛 · 闭孔神经 (L2–L4)', '自腰丛内侧缘发出，沿小骨盆侧壁前行穿髋骨闭孔进入大腿内侧，支配长收肌、短收肌、大收肌、股薄肌与闭孔外肌，负责髋内收与下肢额状面稳定。'],
    NP_SCIATIC: ['骶丛 · 坐骨神经主干 (L4–S3)', '由腰骶干（L4–L5）与 S1–S3 前支在骶骨前方汇合，经坐骨大孔穿出骨盆行于臀大肌深面、股骨后方，沿途发出臀上/臀下神经（L4–S2 支配臀肌群）及股后肌支（腘绳肌与大收肌坐骨部）。'],
    NP_CRURAL: ['胫神经与腓总神经 (L4–S3)', '坐骨神经至腘窝上方分为二干：胫神经直下小腿后侧支配腓肠肌、比目鱼肌与足底肌（踝跖屈）；腓总神经贴腓骨颈外侧绕行，分腓深神经（胫骨前肌踝背屈）与腓浅神经（腓骨长短肌足外翻）。']
  };

  // Discs measured from BodyParts3D atlas (above vertebra -> y, anterior/posterior z, canal z).
  const DISC_ANCHORS = [
    ['C2', 'C3', 7.231, -0.060, -0.136, 0.055],
    ['C3', 'C4', 7.150, -0.045, -0.125, 0.055],
    ['C4', 'C5', 7.070, -0.036, -0.107, 0.056],
    ['C5', 'C6', 6.989, -0.032, -0.101, 0.060],
    ['C6', 'C7', 6.909, -0.040, -0.114, 0.062],
    ['C7', 'T1', 6.830, -0.056, -0.137, 0.066],
    ['T1', 'T2', 6.741, -0.080, -0.166, 0.068],
    ['T2', 'T3', 6.641, -0.115, -0.208, 0.068],
    ['T3', 'T4', 6.535, -0.156, -0.250, 0.066],
    ['T4', 'T5', 6.422, -0.189, -0.274, 0.068],
    ['T5', 'T6', 6.299, -0.203, -0.298, 0.070],
    ['T6', 'T7', 6.166, -0.208, -0.309, 0.072],
    ['T7', 'T8', 6.035, -0.194, -0.310, 0.073],
    ['T8', 'T9', 5.910, -0.169, -0.295, 0.075],
    ['T9', 'T10', 5.774, -0.142, -0.272, 0.078],
    ['T10', 'T11', 5.637, -0.106, -0.242, 0.080],
    ['T11', 'T12', 5.500, -0.065, -0.202, 0.082],
    ['T12', 'L1', 5.351, -0.022, -0.150, 0.085],
    ['L1', 'L2', 5.203, 0.017, -0.105, 0.088],
    ['L2', 'L3', 5.035, 0.036, -0.087, 0.092],
    ['L3', 'L4', 4.860, 0.018, -0.117, 0.094],
    ['L4', 'L5', 4.711, -0.032, -0.185, 0.098],
    ['L5', 'S1', 4.547, -0.088, -0.225, 0.100]
  ];

  // All 31 pairs of spinal nerve exits: [code, label, region, cordY, cordZ, foramenX, foramenY, foramenZ, tipX, tipY, tipZ]
  // Measured directly against BodyParts3D vertebral canal & intervertebral/sacral foramina.
  const NERVE_ROOTS = [
    ['C1', 'C1 第 1 颈神经根', 'cervical', 7.405, -0.120, 0.062, 7.392, -0.118, 0.125, 7.382, -0.105],
    ['C2', 'C2 第 2 颈神经根', 'cervical', 7.330, -0.128, 0.058, 7.308, -0.124, 0.122, 7.290, -0.098],
    ['C3', 'C3 第 3 颈神经根', 'cervical', 7.248, -0.134, 0.056, 7.216, -0.115, 0.126, 7.185, -0.082],
    ['C4', 'C4 第 4 颈神经根', 'cervical', 7.172, -0.124, 0.056, 7.152, -0.102, 0.132, 7.110, -0.066],
    ['C5', 'C5 第 5 颈神经根', 'cervical', 7.095, -0.108, 0.058, 7.072, -0.078, 0.142, 7.018, -0.054],
    ['C6', 'C6 第 6 颈神经根', 'cervical', 7.015, -0.102, 0.060, 6.982, -0.092, 0.152, 6.922, -0.055],
    ['C7', 'C7 第 7 颈神经根', 'cervical', 6.938, -0.114, 0.062, 6.898, -0.080, 0.162, 6.835, -0.062],
    ['C8', 'C8 第 8 颈神经根', 'cervical', 6.862, -0.136, 0.066, 6.822, -0.095, 0.172, 6.755, -0.075],

    ['T1', 'T1 第 1 胸神经根', 'thoracic', 6.780, -0.162, 0.066, 6.732, -0.138, 0.158, 6.695, -0.102],
    ['T2', 'T2 第 2 胸神经根', 'thoracic', 6.685, -0.202, 0.066, 6.628, -0.170, 0.150, 6.605, -0.142],
    ['T3', 'T3 第 3 胸神经根', 'thoracic', 6.582, -0.244, 0.064, 6.528, -0.226, 0.148, 6.508, -0.205],
    ['T4', 'T4 第 4 胸神经根', 'thoracic', 6.472, -0.270, 0.066, 6.435, -0.275, 0.152, 6.408, -0.256],
    ['T5', 'T5 第 5 胸神经根', 'thoracic', 6.355, -0.294, 0.068, 6.306, -0.305, 0.154, 6.275, -0.292],
    ['T6', 'T6 第 6 胸神经根', 'thoracic', 6.230, -0.307, 0.070, 6.178, -0.316, 0.156, 6.142, -0.312],
    ['T7', 'T7 第 7 胸神经根', 'thoracic', 6.105, -0.310, 0.070, 6.054, -0.278, 0.154, 6.012, -0.298],
    ['T8', 'T8 第 8 胸神经根', 'thoracic', 5.985, -0.296, 0.072, 5.930, -0.246, 0.152, 5.882, -0.274],
    ['T9', 'T9 第 9 胸神经根', 'thoracic', 5.862, -0.274, 0.074, 5.792, -0.216, 0.150, 5.742, -0.244],
    ['T10', 'T10 第 10 胸神经根', 'thoracic', 5.735, -0.245, 0.076, 5.656, -0.188, 0.152, 5.600, -0.214],
    ['T11', 'T11 第 11 胸神经根', 'thoracic', 5.610, -0.206, 0.078, 5.515, -0.152, 0.154, 5.458, -0.182],
    ['T12', 'T12 第 12 胸神经根', 'thoracic', 5.490, -0.160, 0.080, 5.348, -0.148, 0.158, 5.290, -0.162],

    // Lumbar & sacral roots originate near the lumbosacral enlargement / conus (y ≈ 5.45..5.16) and descend in cauda equina before exiting!
    ['L1', 'L1 第 1 腰神经根', 'lumbar', 5.410, -0.132, 0.082, 5.218, -0.072, 0.168, 5.155, -0.075],
    ['L2', 'L2 第 2 腰神经根', 'lumbar', 5.355, -0.118, 0.085, 5.048, -0.082, 0.175, 4.972, -0.078],
    ['L3', 'L3 第 3 腰神经根', 'lumbar', 5.305, -0.108, 0.088, 4.846, -0.072, 0.182, 4.768, -0.082],
    ['L4', 'L4 第 4 腰神经根', 'lumbar', 5.260, -0.104, 0.092, 4.720, -0.172, 0.188, 4.635, -0.155],
    ['L5', 'L5 第 5 腰神经根', 'lumbar', 5.220, -0.104, 0.095, 4.535, -0.185, 0.192, 4.455, -0.178],

    ['S1', 'S1 第 1 骶神经根', 'sacrum', 4.620, -0.232, 0.128, 4.445, -0.220, 0.185, 4.385, -0.205],
    ['S2', 'S2 第 2 骶神经根', 'sacrum', 4.500, -0.278, 0.120, 4.355, -0.258, 0.178, 4.300, -0.236],
    ['S3', 'S3 第 3 骶神经根', 'sacrum', 4.400, -0.326, 0.108, 4.278, -0.305, 0.164, 4.228, -0.275],
    ['S4', 'S4 第 4 骶神经根', 'sacrum', 4.310, -0.365, 0.096, 4.208, -0.348, 0.142, 4.165, -0.322],
    ['S5', 'S5 第 5 骶神经根', 'sacrum', 4.220, -0.392, 0.072, 4.138, -0.382, 0.112, 4.102, -0.365],
    ['Co1', 'Co1 尾神经根', 'sacrum', 4.150, -0.405, 0.050, 4.065, -0.398, 0.078, 4.025, -0.385]
  ];

  // Measured inferior rib costal-groove trajectories (Left side; mirrored automatically for Right).
  const RIB_PATHS = [
    [[0.158, 6.695, -0.102], [0.227, 6.700, -0.061], [0.289, 6.598, 0.034], [0.254, 6.536, 0.155], [0.195, 6.555, 0.195]],
    [[0.150, 6.605, -0.142], [0.225, 6.670, -0.152], [0.378, 6.572, -0.075], [0.422, 6.448, 0.077], [0.339, 6.372, 0.248], [0.245, 6.352, 0.342]],
    [[0.148, 6.508, -0.205], [0.283, 6.568, -0.233], [0.469, 6.434, -0.123], [0.504, 6.314, 0.081], [0.405, 6.240, 0.288], [0.292, 6.204, 0.394]],
    [[0.152, 6.408, -0.256], [0.324, 6.415, -0.292], [0.508, 6.275, -0.151], [0.551, 6.158, 0.091], [0.472, 6.072, 0.304], [0.345, 6.042, 0.448]],
    [[0.154, 6.275, -0.292], [0.354, 6.236, -0.336], [0.549, 6.118, -0.189], [0.606, 5.978, 0.070], [0.538, 5.878, 0.325], [0.428, 5.845, 0.472]],
    [[0.156, 6.142, -0.312], [0.355, 6.092, -0.381], [0.569, 5.956, -0.213], [0.640, 5.796, 0.044], [0.575, 5.700, 0.310], [0.476, 5.672, 0.458]],
    [[0.154, 6.012, -0.298], [0.343, 5.916, -0.382], [0.558, 5.782, -0.254], [0.646, 5.642, 0.017], [0.593, 5.514, 0.315], [0.495, 5.495, 0.422]],
    [[0.152, 5.882, -0.274], [0.301, 5.768, -0.380], [0.512, 5.634, -0.272], [0.618, 5.496, -0.023], [0.611, 5.358, 0.261], [0.525, 5.340, 0.365]],
    [[0.150, 5.742, -0.244], [0.256, 5.620, -0.332], [0.470, 5.485, -0.312], [0.599, 5.320, -0.087], [0.606, 5.228, 0.155], [0.515, 5.185, 0.285]],
    [[0.152, 5.600, -0.214], [0.245, 5.485, -0.316], [0.415, 5.318, -0.305], [0.565, 5.170, -0.121], [0.585, 5.095, 0.095], [0.495, 5.040, 0.235]],
    [[0.154, 5.458, -0.182], [0.235, 5.365, -0.305], [0.345, 5.175, -0.268], [0.465, 5.048, -0.125], [0.530, 5.012, 0.035]],
    [[0.158, 5.290, -0.162], [0.235, 5.265, -0.252], [0.325, 5.160, -0.285], [0.425, 5.055, -0.165], [0.485, 4.965, -0.015]]
  ];

  function classifySpinePart(range) {
    if (range.layer !== 'bone' || range.id !== 'spine') return null;
    const n = (range.name || '').toLowerCase().trim();
    if (n === 'atlas') return { region: 'cervical', level: 'C1', order: 1, kind: 'vertebra', label: 'C1 寰椎（第 1 颈椎）' };
    if (n === 'axis') return { region: 'cervical', level: 'C2', order: 2, kind: 'vertebra', label: 'C2 枢椎（第 2 颈椎）' };
    if (n === 'sacrum') return { region: 'sacrum', level: 'S1', order: 50, kind: 'vertebra', label: '骶骨与尾骨 (S1–S5 · Co)' };
    if (n === 'intervertebral disk of axis') {
      return { region: 'cervical', level: 'C2', order: 2.5, kind: 'disc', label: 'C2/C3 椎间盘' };
    }
    if (n === 'intervertebral disk') {
      return { region: 'thoracic', level: 'T12', order: 29.5, kind: 'disc', label: 'T12/L1 椎间盘' };
    }
    const vert = n.match(/^(\w+) (cervical|thoracic|lumbar) vertebra$/);
    if (vert) {
      const idx = ORDINALS.indexOf(vert[1]) + 1;
      const sec = vert[2];
      const prefix = sec === 'cervical' ? 'C' : sec === 'thoracic' ? 'T' : 'L';
      const base = sec === 'cervical' ? 0 : sec === 'thoracic' ? 10 : 30;
      const cn = sec === 'cervical' ? '颈椎' : sec === 'thoracic' ? '胸椎' : '腰椎';
      const extra = prefix === 'C' && idx === 7 ? ' · 隆椎' : '';
      return {
        region: sec,
        level: prefix + idx,
        order: base + idx,
        kind: 'vertebra',
        label: `第 ${idx} ${cn} (${prefix}${idx}${extra})`
      };
    }
    const disc = n.match(/^intervertebral disk of (\w+) (cervical|thoracic|lumbar) vertebra$/);
    if (disc) {
      const idx = ORDINALS.indexOf(disc[1]) + 1;
      const sec = disc[2];
      const prefix = sec === 'cervical' ? 'C' : sec === 'thoracic' ? 'T' : 'L';
      const base = sec === 'cervical' ? 0 : sec === 'thoracic' ? 10 : 30;
      let next = prefix + (idx + 1);
      if (prefix === 'C' && idx === 7) next = 'T1';
      else if (prefix === 'T' && idx === 12) next = 'L1';
      else if (prefix === 'L' && idx === 5) next = 'S1';
      return {
        region: sec,
        level: prefix + idx,
        order: base + idx + 0.5,
        kind: 'disc',
        label: `${prefix}${idx}/${next} 椎间盘`
      };
    }
    return null;
  }

  // Catmull-Rom spline sampler for smooth organic 3D nerve trunks and rootlets.
  function sampleSpline(controlPoints, subdivisions = 4) {
    if (controlPoints.length <= 2) return controlPoints.slice();
    const out = [];
    for (let i = 0; i < controlPoints.length - 1; i++) {
      const p0 = controlPoints[Math.max(0, i - 1)];
      const p1 = controlPoints[i];
      const p2 = controlPoints[i + 1];
      const p3 = controlPoints[Math.min(controlPoints.length - 1, i + 2)];
      const steps = i === controlPoints.length - 2 ? subdivisions : subdivisions;
      for (let s = 0; s < steps; s++) {
        const t = s / steps;
        const t2 = t * t, t3 = t2 * t;
        out.push([0, 1, 2].map(k => {
          const a = p0[k], b = p1[k], c = p2[k], d = p3[k];
          return 0.5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
        }));
      }
    }
    out.push(controlPoints[controlPoints.length - 1].slice());
    return out;
  }

  // Extrude tubular geometry into local vertex + local triangle arrays.
  function neuralCollector() {
    const parts = [];
    let current = null;

    function begin(meta) {
      current = { meta, points: [], faces: [] };
      parts.push(current);
    }

    function addTube(nodes, radii, sides = 8, hint = [0, 0, 1]) {
      const baseVertex = current.points.length / 6;
      const count = nodes.length;
      const tangents = nodes.map((_, i) => norm(sub(nodes[Math.min(count - 1, i + 1)], nodes[Math.max(0, i - 1)])));
      let prevAxis = null;
      const rings = nodes.map((pt, i) => {
        const tan = tangents[i];
        let axis = prevAxis ? sub(prevAxis, scale3(tan, prevAxis[0] * tan[0] + prevAxis[1] * tan[1] + prevAxis[2] * tan[2])) : cross(tan, hint);
        if (Math.hypot(axis[0], axis[1], axis[2]) < 0.02) axis = cross(tan, [1, 0, 0]);
        if (Math.hypot(axis[0], axis[1], axis[2]) < 0.02) axis = cross(tan, [0, 1, 0]);
        axis = norm(axis);
        prevAxis = axis;
        const bi = norm(cross(tan, axis));
        const r = typeof radii === 'function' ? radii(i / Math.max(1, count - 1), i) : (Array.isArray(radii) ? radii[i] : radii);
        const rx = Array.isArray(r) ? r[0] : r;
        const rz = Array.isArray(r) ? r[1] : r;
        return Array.from({ length: sides }, (_, s) => {
          const th = (s / sides) * Math.PI * 2;
          const c = Math.cos(th), sn = Math.sin(th);
          const nrm = norm(add(scale3(axis, c * rz), scale3(bi, sn * rx)));
          const pos = add(pt, add(scale3(axis, c * rx), scale3(bi, sn * rz)));
          return { pos, nrm };
        });
      });

      for (let r = 0; r < count; r++) {
        for (let s = 0; s < sides; s++) {
          const { pos, nrm } = rings[r][s];
          current.points.push(pos[0], pos[1], pos[2], nrm[0], nrm[1], nrm[2]);
        }
      }
      for (let r = 0; r < count - 1; r++) {
        for (let s = 0; s < sides; s++) {
          const next = (s + 1) % sides;
          const a = baseVertex + r * sides + s;
          const b = baseVertex + (r + 1) * sides + s;
          const c = baseVertex + r * sides + next;
          const d = baseVertex + (r + 1) * sides + next;
          current.faces.push(a, b, c, c, b, d);
        }
      }
    }

    function addBilateralSpline(controlPts, radiusFn, subdivisions = 4, sides = 8) {
      const leftNodes = sampleSpline(controlPts, subdivisions);
      addTube(leftNodes, radiusFn, sides);
      const rightNodes = leftNodes.map(([x, y, z]) => [-x, y, z]);
      addTube(rightNodes, radiusFn, sides);
    }

    return { parts, begin, addTube, addBilateralSpline };
  }

  function buildNeuralParts() {
    const gen = neuralCollector();

    // 1. Central Spinal Cord (Foramen magnum y=7.42 down to Conus medullaris at L1/L2 y=5.15)
    const cordControl = [
      [0, 7.425, -0.118], [0, 7.350, -0.126], [0, 7.230, -0.135], [0, 7.090, -0.108],
      [0, 6.970, -0.105], [0, 6.835, -0.138], [0, 6.720, -0.172], [0, 6.550, -0.244],
      [0, 6.320, -0.296], [0, 6.100, -0.310], [0, 5.900, -0.292], [0, 5.710, -0.252],
      [0, 5.520, -0.204], [0, 5.350, -0.150], [0, 5.230, -0.112], [0, 5.145, -0.102]
    ];
    const cordNodes = sampleSpline(cordControl, 4);
    gen.begin({
      code: 'SP_CORD',
      name: '脊髓与脊髓圆锥 (C1–L2)',
      nerveRegion: 'cord',
      nerveKind: 'cord',
      level: 'SP_CORD',
      order: 0.1,
      color: [1.0, .91, .56]
    });
    gen.addTube(cordNodes, (_, idx) => {
      const y = cordNodes[idx][1];
      // Cervical enlargement (C4-T1: y ~ 7.08..6.74) & lumbosacral enlargement (T10-T12: y ~ 5.66..5.34)
      const cerv = Math.exp(-(((y - 6.94) / 0.17) ** 2)) * 0.0055;
      const lumb = Math.exp(-(((y - 5.48) / 0.16) ** 2)) * 0.0052;
      const conus = y < 5.26 ? clamp((y - 5.14) / 0.12, 0.14, 1) : 1;
      const r = (0.0175 + cerv + lumb) * conus;
      return [r * 1.16, r * 0.90];
    }, 14);

    // 2. Cauda Equina & Filum Terminale (L1/L2 down through lumbar & sacral canal to coccyx)
    gen.begin({
      code: 'SP_CAUDA',
      name: '马尾与终丝 (L2–Co)',
      nerveRegion: 'lumbar',
      nerveKind: 'cord',
      level: 'SP_CAUDA',
      order: 35.8,
      color: [.99, .83, .45]
    });
    const caudaCenter = [
      [0, 5.17, -0.105], [0, 5.02, -0.088], [0, 4.85, -0.118], [0, 4.69, -0.186],
      [0, 4.53, -0.226], [0, 4.39, -0.315], [0, 4.24, -0.382], [0, 4.10, -0.405], [0, 3.98, -0.388]
    ];
    // Central filum terminale
    gen.addTube(sampleSpline(caudaCenter, 3), t => 0.0048 * (1 - 0.45 * t), 7);
    // Fanning paired cauda equina root bundles inside lumbar & sacral canal
    for (const [spreadX, zBias, stopIdx] of [[0.012, 0.006, 7], [0.023, -0.004, 6], [0.033, 0.003, 5]]) {
      const strand = caudaCenter.slice(0, stopIdx).map(([_, y, z], i) => {
        const flare = Math.sin(Math.min(1, i / (stopIdx - 1)) * Math.PI * 0.85);
        return [spreadX * (0.35 + 0.65 * flare), y, z + zBias];
      });
      gen.addBilateralSpline(strand, t => 0.0052 * (1 - 0.25 * t), 3, 7);
    }

    // 3. 31 Pairs of Spinal Nerve Roots + Dorsal Root Ganglia (C1..Co1)
    NERVE_ROOTS.forEach(([code, label, region, cy, cz, fx, fy, fz, tx, ty, tz], index) => {
      const reg = REGIONS[region];
      gen.begin({
        code: 'NR_' + code,
        name: label,
        nerveRegion: region,
        nerveKind: 'root',
        level: code,
        order: index + 0.2,
        color: reg.nerveColor
      });
      const midX = fx * 0.52;
      const midY = cy * 0.55 + fy * 0.45;
      const midZ = cz * 0.55 + fz * 0.45;
      const drgX = fx * 0.65 + tx * 0.35;
      const drgY = fy * 0.65 + ty * 0.35;
      const drgZ = fz * 0.65 + tz * 0.35;
      const rootPts = [
        [0.010, cy, cz],
        [midX, midY, midZ],
        [fx, fy, fz],
        [drgX, drgY, drgZ],
        [tx, ty, tz]
      ];
      const baseR = region === 'lumbar' || code === 'S1' || code === 'S2' ? 0.0076
        : region === 'cervical' && code >= 'C5' ? 0.0070 : 0.0056;
      // Dorsal root ganglion bulge right near the intervertebral foramen (t ~ 0.68)
      gen.addBilateralSpline(rootPts, t => {
        const drg = 1 + 0.52 * Math.exp(-(((t - 0.68) / 0.14) ** 2));
        return baseR * drg * (1 - 0.12 * t);
      }, 3, 8);
    });

    // 4. Cervical Plexus & Phrenic Nerve (C1-C5)
    gen.begin({
      code: 'NP_CERVICAL',
      name: '颈丛与膈神经 (C1–C5)',
      nerveRegion: 'cervical',
      nerveKind: 'plexus',
      level: 'NP_CERVICAL',
      order: 8.4,
      color: REGIONS.cervical.nerveColor
    });
    // Cervical plexus ansa/loops along lateral neck
    gen.addBilateralSpline([
      [0.125, 7.382, -0.105], [0.155, 7.285, -0.082], [0.168, 7.175, -0.058], [0.172, 7.080, -0.045]
    ], 0.0052, 3, 7);
    // Phrenic nerve (C3-C5) descending through superior thoracic aperture toward diaphragm
    gen.addBilateralSpline([
      [0.132, 7.110, -0.066], [0.155, 6.960, -0.015], [0.162, 6.760, 0.055],
      [0.175, 6.480, 0.095], [0.205, 6.180, 0.105], [0.228, 5.880, 0.090]
    ], t => 0.0050 * (1 - 0.2 * t), 4, 7);

    // 5. Brachial Plexus & Major Upper-Limb Nerves (C5-T1)
    gen.begin({
      code: 'NP_BRACHIAL',
      name: '臂丛与上肢神经干 (C5–T1)',
      nerveRegion: 'cervical',
      nerveKind: 'plexus',
      level: 'NP_BRACHIAL',
      order: 8.6,
      color: [.36, .84, 1.0]
    });
    // Upper, middle, and lower trunks converging through subclavicular corridor into axilla
    gen.addBilateralSpline([
      [0.142, 7.018, -0.054], [0.245, 6.845, -0.038], [0.405, 6.665, -0.025], [0.595, 6.535, -0.030], [0.755, 6.415, -0.048]
    ], 0.0076, 3, 8);
    gen.addBilateralSpline([
      [0.162, 6.835, -0.062], [0.275, 6.745, -0.048], [0.430, 6.625, -0.032], [0.615, 6.500, -0.038], [0.765, 6.385, -0.055]
    ], 0.0072, 3, 8);
    gen.addBilateralSpline([
      [0.158, 6.695, -0.102], [0.280, 6.665, -0.068], [0.445, 6.585, -0.042], [0.625, 6.470, -0.046], [0.775, 6.355, -0.062]
    ], 0.0070, 3, 8);
    // Axillary nerve (C5-C6) wrapping posterior surgical neck of humerus
    gen.addBilateralSpline([
      [0.755, 6.415, -0.048], [0.835, 6.370, -0.135], [0.935, 6.355, -0.125], [0.965, 6.380, -0.035]
    ], t => 0.0058 * (1 - 0.3 * t), 3, 7);
    // Musculocutaneous nerve (C5-C7) down anterior arm
    gen.addBilateralSpline([
      [0.755, 6.415, -0.048], [0.875, 6.150, -0.010], [0.955, 5.820, 0.005], [1.025, 5.450, -0.020], [1.115, 5.120, 0.010]
    ], t => 0.0056 * (1 - 0.25 * t), 3, 7);
    // Radial nerve (C5-T1) spiraling posterior humerus -> lateral epicondyle -> posterior/lateral forearm
    gen.addBilateralSpline([
      [0.765, 6.385, -0.055], [0.895, 6.080, -0.140], [1.035, 5.740, -0.165],
      [1.125, 5.360, -0.095], [1.205, 4.980, -0.020], [1.265, 4.580, 0.015], [1.315, 4.180, 0.095]
    ], t => 0.0068 * (1 - 0.30 * t), 4, 8);
    // Median nerve (C6-T1) medial humerus -> cubital fossa -> mid-forearm -> carpal tunnel
    gen.addBilateralSpline([
      [0.765, 6.385, -0.055], [0.890, 5.960, -0.055], [0.975, 5.520, -0.065],
      [1.075, 5.170, -0.040], [1.165, 4.780, 0.005], [1.225, 4.380, 0.085], [1.265, 4.050, 0.145]
    ], t => 0.0068 * (1 - 0.26 * t), 4, 8);
    // Ulnar nerve (C8-T1) medial arm -> behind medial epicondyle -> along ulna -> ulnar wrist
    gen.addBilateralSpline([
      [0.775, 6.355, -0.062], [0.885, 5.920, -0.105], [0.960, 5.480, -0.155],
      [0.985, 5.190, -0.195], [1.075, 4.780, -0.085], [1.135, 4.360, 0.045], [1.185, 4.040, 0.125]
    ], t => 0.0064 * (1 - 0.26 * t), 4, 8);

    // 6. Thoracic Intercostal & Subcostal Nerves (T1-T12) along inferior rib borders
    gen.begin({
      code: 'NP_INTERCOSTAL',
      name: '胸神经 · 肋间与肋下神经 (T1–T12)',
      nerveRegion: 'thoracic',
      nerveKind: 'plexus',
      level: 'NP_INTERCOSTAL',
      order: 22.8,
      color: REGIONS.thoracic.nerveColor
    });
    for (const ribTrack of RIB_PATHS) {
      gen.addBilateralSpline(ribTrack, t => 0.0050 * (1 - 0.28 * t), 4, 7);
    }

    // 7. Lumbar Plexus — Femoral, Saphenous & Upper Lumbar Branches (L1-L4)
    gen.begin({
      code: 'NP_FEMORAL',
      name: '腰丛 · 股神经与皮支 (L1–L4)',
      nerveRegion: 'lumbar',
      nerveKind: 'plexus',
      level: 'NP_FEMORAL',
      order: 36.2,
      color: REGIONS.lumbar.nerveColor
    });
    // Iliohypogastric / ilioinguinal (L1) sweeping above iliac crest
    gen.addBilateralSpline([
      [0.168, 5.155, -0.075], [0.315, 4.985, -0.115], [0.515, 4.835, -0.065], [0.645, 4.685, 0.110]
    ], t => 0.0052 * (1 - 0.28 * t), 3, 7);
    // Lateral femoral cutaneous (L2-L3) crossing iliac fossa to ASIS / lateral thigh
    gen.addBilateralSpline([
      [0.175, 4.972, -0.078], [0.335, 4.745, -0.055], [0.545, 4.515, 0.085],
      [0.625, 4.240, 0.145], [0.635, 3.720, 0.105]
    ], t => 0.0052 * (1 - 0.30 * t), 3, 7);
    // Lumbar plexus roots uniting into Femoral nerve (L2-L4) -> anterior thigh -> Saphenous nerve
    gen.addBilateralSpline([
      [0.175, 4.972, -0.078], [0.225, 4.760, -0.055], [0.295, 4.490, 0.015], [0.385, 4.195, 0.135],
      [0.455, 3.780, 0.135], [0.445, 3.220, 0.115], [0.375, 2.620, 0.115],
      [0.275, 2.020, 0.055], [0.265, 1.380, 0.055], [0.265, 0.720, 0.035]
    ], t => (t < 0.45 ? 0.0085 : 0.0058) * (1 - 0.22 * t), 4, 8);
    gen.addBilateralSpline([
      [0.188, 4.635, -0.155], [0.245, 4.560, -0.065], [0.295, 4.490, 0.015]
    ], 0.0068, 3, 7);

    // 8. Lumbar Plexus — Obturator Nerve (L2-L4) threading through the obturator foramen
    gen.begin({
      code: 'NP_OBTURATOR',
      name: '腰丛 · 闭孔神经 (L2–L4)',
      nerveRegion: 'lumbar',
      nerveKind: 'plexus',
      level: 'NP_OBTURATOR',
      order: 36.4,
      color: [.98, .66, .24]
    });
    gen.addBilateralSpline([
      [0.182, 4.768, -0.082], [0.205, 4.460, -0.055], [0.215, 4.160, 0.010],
      [0.210, 3.940, 0.065], [0.245, 3.620, 0.055], [0.265, 3.180, 0.035], [0.265, 2.760, 0.025]
    ], t => 0.0066 * (1 - 0.28 * t), 4, 8);

    // 9. Sacral Plexus & Sciatic Nerve Trunk (L4-S3) exiting greater sciatic notch
    gen.begin({
      code: 'NP_SCIATIC',
      name: '骶丛 · 坐骨神经主干 (L4–S3)',
      nerveRegion: 'sacrum',
      nerveKind: 'plexus',
      level: 'NP_SCIATIC',
      order: 52.2,
      color: REGIONS.sacrum.nerveColor
    });
    // Lumbosacral trunk (L4-L5) descending over sacral ala to join S1-S3
    gen.addBilateralSpline([
      [0.192, 4.455, -0.178], [0.205, 4.355, -0.195], [0.238, 4.245, -0.242]
    ], 0.0078, 3, 8);
    gen.addBilateralSpline([
      [0.185, 4.385, -0.205], [0.215, 4.305, -0.225], [0.238, 4.245, -0.242]
    ], 0.0076, 3, 8);
    // Superior gluteal branch (L4-S1) curving over posterior ilium
    gen.addBilateralSpline([
      [0.238, 4.265, -0.242], [0.345, 4.345, -0.275], [0.465, 4.385, -0.235]
    ], t => 0.0056 * (1 - 0.3 * t), 3, 7);
    // Main Sciatic Nerve trunk (thickest nerve in the body!) down posterior thigh to popliteal division
    gen.addBilateralSpline([
      [0.164, 4.228, -0.275], [0.238, 4.245, -0.242], [0.335, 4.105, -0.235],
      [0.405, 3.820, -0.215], [0.435, 3.380, -0.135], [0.415, 2.860, -0.095],
      [0.375, 2.400, -0.095], [0.365, 2.140, -0.125]
    ], t => 0.0112 * (0.85 + 0.15 * Math.sin(t * Math.PI)), 4, 10);

    // 10. Tibial & Common Fibular (Peroneal) Nerves (L4-S3) below knee
    gen.begin({
      code: 'NP_CRURAL',
      name: '胫神经与腓总神经 (L4–S3)',
      nerveRegion: 'sacrum',
      nerveKind: 'plexus',
      level: 'NP_CRURAL',
      order: 52.5,
      color: [.98, .56, .46]
    });
    // Tibial nerve straight down posterior leg to medial malleolus
    gen.addBilateralSpline([
      [0.365, 2.140, -0.125], [0.365, 1.760, -0.145], [0.375, 1.280, -0.115],
      [0.365, 0.760, -0.095], [0.335, 0.280, -0.105], [0.305, 0.040, -0.075]
    ], t => 0.0080 * (1 - 0.28 * t), 4, 8);
    // Common fibular nerve wrapping lateral neck of fibula -> deep & superficial fibular nerves
    gen.addBilateralSpline([
      [0.365, 2.140, -0.125], [0.465, 1.940, -0.145], [0.555, 1.735, -0.125],
      [0.515, 1.460, -0.045], [0.455, 1.020, 0.015], [0.415, 0.520, 0.025], [0.385, 0.120, 0.045]
    ], t => 0.0070 * (1 - 0.30 * t), 4, 8);
    // Superficial fibular branch along lateral fibula
    gen.addBilateralSpline([
      [0.555, 1.735, -0.125], [0.545, 1.320, -0.115], [0.515, 0.780, -0.115], [0.475, 0.260, -0.085]
    ], t => 0.0052 * (1 - 0.28 * t), 3, 7);

    return gen.parts;
  }

  // Precompute per-vertex ambient occlusion (crevice & joint contact shading) and longitudinal bone relief.
  function computeBoneShading(model) {
    const { points, ranges, materials } = model;
    const boneRanges = ranges.filter(r => r.layer === 'bone' && !r.isNerve);
    const cell = 0.026;
    const bins = new Map();
    const hash = (x, y, z) =>
      (Math.floor(x / cell) * 73856093) ^ (Math.floor(y / cell) * 19349663) ^ (Math.floor(z / cell) * 83492791);

    // Subsample every 2nd bone vertex into spatial grid for fast (~12 ms) crevice AO lookup.
    for (const r of boneRanges) {
      const tag = r.number;
      for (let i = r.pointStart; i < r.pointEnd; i += 12) {
        const k = hash(points[i], points[i + 1], points[i + 2]);
        let list = bins.get(k);
        if (!list) {
          list = [];
          bins.set(k, list);
        }
        if (list.length < 20) list.push(i, tag);
      }
    }

    for (const r of boneRanges) {
      const span = [r.max[0] - r.min[0], r.max[1] - r.min[1], r.max[2] - r.min[2]];
      const dom = span[0] > span[1] && span[0] > span[2] ? 0 : span[2] > span[1] ? 2 : 1;
      const mid = (r.min[dom] + r.max[dom]) / 2;
      const half = Math.max(0.015, span[dom] / 2);
      const isDisc = r.tissue === 'cartilage';
      const cx = (r.min[0] + r.max[0]) / 2, cz = (r.min[2] + r.max[2]) / 2;
      const radMax = Math.max(0.015, Math.hypot(span[0], span[2]) / 2);

      for (let i = r.pointStart; i < r.pointEnd; i += 6) {
        const px = points[i], py = points[i + 1], pz = points[i + 2];
        const nx = points[i + 3], ny = points[i + 4], nz = points[i + 5];
        // Probe slightly outside the vertex along its surface normal to detect facing joint/crevice walls.
        const qx = px + nx * 0.015, qy = py + ny * 0.015, qz = pz + nz * 0.015;
        const bx = Math.floor(qx / cell), by = Math.floor(qy / cell), bz = Math.floor(qz / cell);
        let occ = 0;
        for (let dx = -1; dx <= 1; dx++) {
          for (let dy = -1; dy <= 1; dy++) {
            for (let dz = -1; dz <= 1; dz++) {
              const list = bins.get(((bx + dx) * 73856093) ^ ((by + dy) * 19349663) ^ ((bz + dz) * 83492791));
              if (!list) continue;
              for (let m = 0; m < list.length; m += 2) {
                const j = list[m], otherTag = list[m + 1];
                const vx = points[j] - px, vy = points[j + 1] - py, vz = points[j + 2] - pz;
                const d2 = vx * vx + vy * vy + vz * vz;
                if (d2 < 1e-6 || d2 > cell * cell) continue;
                const d = Math.sqrt(d2);
                const facing = (vx * nx + vy * ny + vz * nz) / d;
                if (otherTag !== r.number) {
                  if (facing > -0.15) occ = Math.max(occ, (1 - d / cell) * (0.55 + 0.45 * Math.max(0, facing)));
                } else if (facing > 0.28) {
                  occ = Math.max(occ, (1 - d / cell) * facing * 0.85);
                }
              }
            }
          }
        }
        const mIdx = i / 3;
        materials[mIdx] = Math.min(0.44, occ * 0.48);
        if (isDisc) {
          // Concentric annulus fibrosus rings for intervertebral discs and costal cartilages.
          const radial = Math.hypot(px - cx, pz - cz) / radMax;
          materials[mIdx + 1] = -10 - radial * 18;
        } else {
          const along = clamp((points[i + dom] - mid) / half, -1, 1);
          materials[mIdx + 1] = along;
        }
      }
    }
  }

  // Upgrade spine ranges, append 3D spinal cord & 31-pair nerve meshes, and compute bone AO.
  function prepare(model) {
    // 1. Classify existing spine vertebrae & intervertebral discs into cervical / thoracic / lumbar / sacrum.
    for (const range of model.ranges) {
      const info = classifySpinePart(range);
      if (!info) continue;
      range.inSpine = true;
      range.spineRegion = info.region;
      range.id = info.region;
      range.level = info.level;
      range.spineOrder = info.order;
      range.spineKind = info.kind;
      range.cnName = info.label;
      if (info.kind === 'disc') range.color = [.56, .77, .79];
    }

    if (!model.atlas) return;

    // 2. Build 3D Spinal Cord, Cauda Equina, 31 pairs of Nerve Roots, and Peripheral Nerve Plexuses.
    const neural = buildNeuralParts();
    const extraPoints = neural.reduce((sum, p) => sum + p.points.length, 0);
    const extraFaces = neural.reduce((sum, p) => sum + p.faces.length, 0);

    const oldPoints = model.points;
    const oldElements = model.elements;
    const oldIndices = model.indices;

    const nextPoints = new Float32Array(oldPoints.length + extraPoints);
    nextPoints.set(oldPoints, 0);
    const nextElements = new Uint16Array(oldElements.length + extraFaces);
    nextElements.set(oldElements, 0);
    const nextIndices = new Uint32Array(oldIndices.length + extraFaces);
    nextIndices.set(oldIndices, 0);

    let pOffset = oldPoints.length;
    let fOffset = oldElements.length;

    for (const part of neural) {
      const pointStart = pOffset;
      const pointEnd = pOffset + part.points.length;
      const first = fOffset;
      const count = part.faces.length;
      nextPoints.set(part.points, pointStart);
      for (let k = 0; k < count; k++) {
        nextElements[first + k] = part.faces[k];
        nextIndices[first + k] = pointStart + 6 * part.faces[k];
      }
      const min = [Infinity, Infinity, Infinity];
      const max = [-Infinity, -Infinity, -Infinity];
      for (let i = 0; i < part.points.length; i += 6) {
        for (let axis = 0; axis < 3; axis++) {
          min[axis] = Math.min(min[axis], part.points[i + axis]);
          max[axis] = Math.max(max[axis], part.points[i + axis]);
        }
      }
      model.ranges.push({
        layer: 'bone',
        id: 'spinalNerves',
        side: '',
        tissue: 'nerve',
        isNerve: true,
        nerveRegion: part.meta.nerveRegion,
        nerveKind: part.meta.nerveKind,
        level: part.meta.level,
        spineOrder: part.meta.order,
        code: part.meta.code,
        name: part.meta.name,
        cnName: part.meta.name,
        number: model.ranges.length,
        color: part.meta.color,
        pointStart,
        pointEnd,
        first,
        count,
        min,
        max
      });
      pOffset = pointEnd;
      fOffset += count;
    }

    model.points = nextPoints;
    model.elements = nextElements;
    model.indices = nextIndices;
    const nextMaterials = new Float32Array(nextPoints.length / 3);
    if (model.materials) nextMaterials.set(model.materials, 0);
    model.materials = nextMaterials;

    // 3. Compute cortical crevice AO & epiphyseal gradients for all 271 bones.
    computeBoneShading(model);
  }

  // Callout landmarks in 3D BodyParts3D coordinates for overview and segment close-ups.
  const OVERVIEW_MARKS = [
    { side: 'left', region: 'cervical', text: '颈椎 C1–C7', sub: '颈曲前凸', at: [0, 7.10, -0.22] },
    { side: 'left', region: 'thoracic', text: '胸椎 T1–T12', sub: '胸曲后凸', at: [0, 6.08, -0.40] },
    { side: 'left', region: 'lumbar', text: '腰椎 L1–L5', sub: '腰曲前凸', at: [0, 4.92, -0.26] },
    { side: 'left', region: 'sacrum', text: '骶尾骨 S1–Co', sub: '骶曲后凸', at: [0, 4.30, -0.42] },
    { side: 'right', region: 'cervical', text: '颈神经 C1–C8 · 臂丛', at: [0.42, 6.66, -0.04], nerve: true },
    { side: 'right', region: 'thoracic', text: '胸神经 T1–T12 · 肋间', at: [0.56, 5.96, -0.18], nerve: true },
    { side: 'right', region: 'lumbar', text: '腰丛 L1–L4 · 股/闭孔', at: [0.39, 4.18, 0.12], nerve: true },
    { side: 'right', region: 'sacrum', text: '骶丛 L4–S4 · 坐骨神经', at: [0.38, 3.60, -0.18], nerve: true }
  ];

  const CANAL_MARKS = [
    { side: 'left', region: 'cervical', text: '颈膨大 (C4–T1)', at: [0, 6.95, -0.11] },
    { side: 'left', region: 'thoracic', text: '腰骶膨大 (T10–T12)', at: [0, 5.50, -0.20] },
    { side: 'right', region: 'lumbar', text: '脊髓圆锥 (L1–L2)', at: [0, 5.16, -0.10] },
    { side: 'right', region: 'sacrum', text: '马尾 (L2–S5)', at: [0, 4.70, -0.19] }
  ];

  const DECK_LEVELS = {
    spine: [
      ['', '全脊柱'],
      ['SP_CORD', '脊髓·圆锥'],
      ['SP_CAUDA', '马尾'],
      ['NP_CERVICAL', '颈丛·膈神经'],
      ['NP_BRACHIAL', '臂丛·上肢'],
      ['NP_INTERCOSTAL', '肋间神经'],
      ['NP_FEMORAL', '腰丛·股神经'],
      ['NP_OBTURATOR', '闭孔神经'],
      ['NP_SCIATIC', '坐骨神经'],
      ['NP_CRURAL', '胫/腓总神经']
    ],
    cervical: [
      ['', '颈段全貌'],
      ['C1', 'C1 寰椎'], ['C2', 'C2 枢椎'], ['C3', 'C3'], ['C4', 'C4'],
      ['C5', 'C5'], ['C6', 'C6'], ['C7', 'C7 隆椎'], ['NR_C8', 'C8 神经根'],
      ['NP_CERVICAL', '颈丛·膈神经'], ['NP_BRACHIAL', '臂丛·上肢']
    ],
    thoracic: [
      ['', '胸段全貌'],
      ['T1', 'T1'], ['T2', 'T2'], ['T3', 'T3'], ['T4', 'T4 乳头'],
      ['T5', 'T5'], ['T6', 'T6 剑突'], ['T7', 'T7'], ['T8', 'T8'],
      ['T9', 'T9'], ['T10', 'T10 脐'], ['T11', 'T11'], ['T12', 'T12'],
      ['NP_INTERCOSTAL', '肋间神经']
    ],
    lumbar: [
      ['', '腰段全貌'],
      ['L1', 'L1'], ['L2', 'L2'], ['L3', 'L3'], ['L4', 'L4 髂嵴'], ['L5', 'L5'],
      ['SP_CORD', '脊髓圆锥'], ['SP_CAUDA', '马尾'],
      ['NP_FEMORAL', '股神经'], ['NP_OBTURATOR', '闭孔神经']
    ],
    sacrum: [
      ['', '骶尾全貌'],
      ['S1', '骶骨·尾骨'],
      ['NR_S1', 'S1 神经'], ['NR_S2', 'S2 神经'], ['NR_S3', 'S3 神经'], ['NR_S4', 'S4 神经'],
      ['NP_SCIATIC', '坐骨神经'], ['NP_CRURAL', '胫/腓总神经']
    ]
  };

  function fitCanvas(canvas) {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    if (!w || !h) return null;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
    }
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, w, h);
    return { ctx, w, h };
  }

  function paintCallouts(canvas, geometry, state, frame) {
    const surface = fitCanvas(canvas);
    if (!surface) return;
    const { ctx, w, h } = surface;
    const cx = Math.cos(state.pitch), sx = Math.sin(state.pitch);
    const cy = Math.cos(state.yaw), sy = Math.sin(state.yaw);
    const scale = h * frame.scale / 2;

    function project([px, py, pz]) {
      const x = px - frame.center[0], y = py - frame.center[1], z = pz - frame.center[2];
      const depth = cy * z - sy * x;
      return [w / 2 + scale * (cy * x + sy * z), h / 2 - scale * (cx * y - sx * depth), sx * y + cx * depth];
    }

    const items = [];
    const spineFocus = ['spine', 'cervical', 'thoracic', 'lumbar', 'sacrum', 'spinalNerves'].includes(state.active);
    const regional = ['cervical', 'thoracic', 'lumbar', 'sacrum'].includes(state.active);
    // Bilateral nerves exist on both +x and -x; pick the side that projects to the right half of the screen.
    const rightSign = cy >= 0 ? 1 : -1;

    if (regional && (state.mode !== 'whole' || state.zoom > 1.28)) {
      // Close-up on a specific vertebral segment: vertebrae on the left, spinal nerve roots on the right.
      const verts = geometry.ranges
        .filter(r => r.layer === 'bone' && r.spineKind === 'vertebra' && r.spineRegion === state.active)
        .sort((a, b) => a.spineOrder - b.spineOrder);
      const vStep = verts.length > 9 ? 2 : 1;
      verts.forEach((v, idx) => {
        const active = state.element === v.code || state.spineLevel === v.level;
        if (idx % vStep !== 0 && !active && idx !== verts.length - 1) return;
        const center = v.min.map((lo, k) => (lo + v.max[k]) / 2);
        items.push({
          column: 'left',
          text: v.level === 'C1' ? 'C1 寰椎' : v.level === 'C2' ? 'C2 枢椎' : v.level === 'C7' ? 'C7 隆椎'
            : v.level === 'S1' ? '骶骨与尾骨' : v.level + ' 椎骨',
          color: REGIONS[v.spineRegion].hex,
          emphasis: active,
          anchor: project(center)
        });
      });
      if (state.nerveMode !== 'none') {
        const roots = NERVE_ROOTS.filter(n => n[2] === state.active);
        const step = roots.length > 8 ? 2 : 1;
        roots.forEach((n, idx) => {
          const emphasize = state.spineLevel === n[0] || state.element === 'NR_' + n[0];
          if (idx % step !== 0 && !emphasize && idx !== roots.length - 1) return;
          items.push({
            column: 'right',
            text: n[0] + ' 脊神经',
            color: REGIONS[n[2]].hex,
            emphasis: emphasize,
            anchor: project([rightSign * n[8], n[9], n[10]])
          });
        });
      }
    } else {
      // Overview callouts: vertebral segments on left, bilateral nerve plexuses on right.
      for (const m of OVERVIEW_MARKS) {
        if (m.nerve && state.nerveMode === 'none') continue;
        if (m.nerve && state.nerveMode === 'roots') continue;
        const active = state.active === m.region;
        const pt = m.side === 'right' ? [rightSign * Math.abs(m.at[0]), m.at[1], m.at[2]] : m.at;
        items.push({
          column: m.side,
          text: m.text,
          color: REGIONS[m.region].hex,
          emphasis: active,
          anchor: project(pt)
        });
      }
      if (state.canalSeeThrough && state.nerveMode !== 'none') {
        for (const m of CANAL_MARKS) {
          items.push({
            column: m.side,
            text: m.text,
            color: '#fff0a6',
            emphasis: (m.text.includes('圆锥') && state.element === 'SP_CORD') ||
              (m.text.includes('马尾') && state.element === 'SP_CAUDA'),
            anchor: project(m.at)
          });
        }
      }
      if (state.element && spineFocus) {
        const sel = geometry.ranges.find(r => r.code === state.element);
        if (sel) {
          const center = sel.min.map((lo, k) => (lo + sel.max[k]) / 2);
          items.push({
            column: 'right',
            text: sel.cnName || sel.name,
            color: '#dff789',
            emphasis: true,
            anchor: project([sel.isNerve ? rightSign * Math.abs(center[0]) : center[0], center[1], center[2]])
          });
        }
      }
    }

    // Filter to in-viewport anchors and lay out left/right columns without overlap.
    ctx.font = '600 11px -apple-system, "PingFang SC", "Noto Sans SC", system-ui, sans-serif';
    const topSafe = 82, bottomSafe = h - 58;
    for (const column of ['left', 'right']) {
      const group = items
        .filter(it => {
          const [ax, ay] = it.anchor;
          return it.column === column && ay >= 20 && ay <= h - 20 && ax >= 12 && ax <= w - 12;
        })
        .sort((a, b) => a.anchor[1] - b.anchor[1]);

      if (!group.length) continue;
      const gap = 23;
      let yCursor = topSafe;
      for (const it of group) {
        it.boxY = Math.max(yCursor, Math.min(bottomSafe, it.anchor[1]));
        yCursor = it.boxY + gap;
      }
      for (let i = group.length - 1; i >= 0; i--) {
        const lim = i === group.length - 1 ? bottomSafe : group[i + 1].boxY - gap;
        if (group[i].boxY > lim) group[i].boxY = Math.max(topSafe, lim);
      }

      for (const it of group) {
        const [ax, ay] = it.anchor;
        const padW = ctx.measureText(it.text).width + 14;
        const padH = 20;
        const marginX = column === 'left'
          ? Math.max(10, Math.min(ax - padW - 18, w * 0.24 - padW / 2))
          : Math.min(w - padW - 10, Math.max(ax + 18, w * 0.76 - padW / 2));
        const edgeX = column === 'left' ? marginX + padW : marginX;
        const elbowX = column === 'left' ? edgeX + 10 : edgeX - 10;

        // Leader line + anchor dot
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(elbowX, it.boxY);
        ctx.lineTo(edgeX, it.boxY);
        ctx.strokeStyle = it.emphasis ? '#dff789' : it.color;
        ctx.globalAlpha = it.emphasis ? 0.95 : 0.68;
        ctx.lineWidth = it.emphasis ? 1.6 : 1.15;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(ax, ay, it.emphasis ? 3.2 : 2.3, 0, Math.PI * 2);
        ctx.fillStyle = it.emphasis ? '#dff789' : it.color;
        ctx.globalAlpha = 0.95;
        ctx.fill();

        // Tag pill
        const top = it.boxY - padH / 2;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(marginX, top, padW, padH, 10);
        else ctx.rect(marginX, top, padW, padH);
        ctx.globalAlpha = 1;
        ctx.fillStyle = it.emphasis ? 'rgba(42, 58, 20, 0.93)' : 'rgba(9, 25, 22, 0.84)';
        ctx.fill();
        ctx.strokeStyle = it.emphasis ? '#dff789' : it.color;
        ctx.globalAlpha = it.emphasis ? 1 : 0.68;
        ctx.lineWidth = it.emphasis ? 1.5 : 1;
        ctx.stroke();

        ctx.globalAlpha = 1;
        ctx.fillStyle = it.emphasis ? '#f4fcd6' : it.color;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(it.text, marginX + padW / 2, it.boxY + 0.5);
      }
    }
    ctx.globalAlpha = 1;
  }

  function mount(root, geometry, state, callbacks) {
    const { draw, framing, choose } = callbacks;
    const stage = root.querySelector('.na-stage');
    const marks = document.createElement('canvas');
    marks.className = 'na-flow na-spine-marks';
    marks.hidden = true;
    marks.setAttribute('aria-hidden', 'true');
    stage.querySelector('.na-canvas').after(marks);

    const legend = document.createElement('div');
    legend.className = 'spine-legend';
    legend.hidden = true;
    legend.setAttribute('aria-hidden', 'true');
    legend.innerHTML = `
      <span data-seg="cervical"><i></i>颈 C1–C7 / 8对</span>
      <span data-seg="thoracic"><i></i>胸 T1–T12 / 12对</span>
      <span data-seg="lumbar"><i></i>腰 L1–L5 / 5对</span>
      <span data-seg="sacrum"><i></i>骶尾 S1–Co / 6对</span>`;
    marks.after(legend);

    const deck = document.createElement('section');
    deck.className = 'spine-deck';
    deck.hidden = true;
    deck.setAttribute('aria-label', '脊柱节段与脊神经分布');
    stage.after(deck);

    deck.innerHTML = `
      <div class="spine-controls">
        <div class="spine-nerve-modes" role="group" aria-label="脊神经显示方式">
          <button type="button" data-nerve-mode="all">脊柱与脊神经</button>
          <button type="button" data-nerve-mode="roots">仅脊髓与神经根</button>
          <button type="button" data-nerve-mode="none">仅看骨骼</button>
        </div>
        <div class="spine-toggles" role="group" aria-label="椎管透视与标注">
          <button type="button" class="spine-toggle" data-canal aria-pressed="false">透视椎管</button>
          <button type="button" class="spine-toggle" data-spine-labels aria-pressed="true">标注</button>
        </div>
      </div>
      <div class="spine-segments" role="group" aria-label="脊柱与脊神经节段">
        <button type="button" data-seg-btn="spine">全脊柱<span>31 对</span></button>
        <button type="button" data-seg-btn="cervical">颈段<span>C1–C7 · 8对</span></button>
        <button type="button" data-seg-btn="thoracic">胸段<span>T1–T12 · 12对</span></button>
        <button type="button" data-seg-btn="lumbar">腰段<span>L1–L5 · 5对</span></button>
        <button type="button" data-seg-btn="sacrum">骶尾<span>S1–Co · 6对</span></button>
      </div>
      <div class="spine-levels" role="group" aria-label="具体椎骨与神经丛定位"></div>
      <div class="spine-cards">
        <div class="spine-card">
          <span class="spine-card-eyebrow" data-osteology-tag></span>
          <p data-osteology-copy></p>
        </div>
        <div class="spine-card">
          <span class="spine-card-eyebrow" data-nerve-tag></span>
          <p data-nerve-copy></p>
        </div>
      </div>`;

    let annotate = true;
    let renderedRegion = '';
    const modeButtons = [...deck.querySelectorAll('[data-nerve-mode]')];
    const segButtons = [...deck.querySelectorAll('[data-seg-btn]')];
    const canalBtn = deck.querySelector('[data-canal]');
    const labelBtn = deck.querySelector('[data-spine-labels]');
    const levelBar = deck.querySelector('.spine-levels');
    const osteoTag = deck.querySelector('[data-osteology-tag]');
    const osteoCopy = deck.querySelector('[data-osteology-copy]');
    const nerveTag = deck.querySelector('[data-nerve-tag]');
    const nerveCopy = deck.querySelector('[data-nerve-copy]');
    const cards = deck.querySelector('.spine-cards');
    const compact = root.classList.contains('nsca-anatomy--compact');
    if (!compact) root.querySelector('.na-related').before(cards);

    state.nerveMode ??= 'all';
    state.canalSeeThrough ??= false;

    function activeSegmentKey() {
      if (['cervical', 'thoracic', 'lumbar', 'sacrum'].includes(state.active)) return state.active;
      if (state.element) {
        const r = geometry.ranges.find(x => x.code === state.element);
        if (r?.spineRegion) return r.spineRegion;
        if (r?.nerveRegion && REGIONS[r.nerveRegion]) return r.nerveRegion;
      }
      return 'spine';
    }

    function selectLevelToken(token) {
      const seg = activeSegmentKey();
      if (!token) {
        state.spineLevel = '';
        choose(seg, { faceStructure: false });
        return;
      }
      // Token may be a neural code (SP_CORD, NP_BRACHIAL, NR_C8) or a vertebral level (C1..S1).
      const direct = geometry.ranges.find(r => r.code === token);
      if (direct) {
        state.spineLevel = direct.level || '';
        if (token === 'SP_CORD' || token === 'SP_CAUDA') state.canalSeeThrough = true;
        if (state.nerveMode === 'none') state.nerveMode = 'all';
        choose(direct.id, { piece: direct, faceStructure: false });
        return;
      }
      const vert = geometry.ranges.find(r => r.layer === 'bone' && r.spineKind === 'vertebra' && r.level === token);
      if (vert) {
        state.spineLevel = token;
        choose(vert.id, { piece: vert, faceStructure: false });
      }
    }

    function rebuildLevelPills(segKey) {
      const list = DECK_LEVELS[segKey] || DECK_LEVELS.spine;
      levelBar.replaceChildren(...list.map(([token, text]) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.dataset.levelToken = token;
        btn.textContent = text;
        return btn;
      }));
    }

    modeButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        state.nerveMode = btn.dataset.nerveMode;
        if (state.nerveMode === 'none') {
          state.canalSeeThrough = false;
          if (state.active === 'spinalNerves') state.active = 'spine';
        }
        draw();
      });
    });

    canalBtn.addEventListener('click', () => {
      state.canalSeeThrough = !state.canalSeeThrough;
      if (state.canalSeeThrough && state.nerveMode === 'none') state.nerveMode = 'all';
      draw();
    });

    labelBtn.addEventListener('click', () => {
      annotate = !annotate;
      labelBtn.setAttribute('aria-pressed', String(annotate));
      draw();
    });

    segButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const seg = btn.dataset.segBtn;
        state.spineLevel = '';
        if (state.nerveMode === 'none') state.nerveMode = 'all';
        // Face dorsal-oblique view if coming from a non-spine front view so spine & roots are immediately clear.
        const shouldTurn = Math.cos(state.yaw) > 0.55;
        choose(seg, { faceStructure: shouldTurn });
      });
    });

    levelBar.addEventListener('click', event => {
      const btn = event.target.closest('[data-level-token]');
      if (!btn) return;
      selectLevelToken(btn.dataset.levelToken);
    });

    function updateOverlay() {
      const active = state.layer === 'bone';
      root.classList.toggle('na-bone', active);
      deck.hidden = cards.hidden = !active;
      if (!active) {
        marks.hidden = true;
        legend.hidden = true;
        return;
      }

      const segKey = activeSegmentKey();
      const reg = REGIONS[segKey] || REGIONS.spine;
      if (renderedRegion !== segKey) {
        renderedRegion = segKey;
        rebuildLevelPills(segKey);
      }

      modeButtons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.nerveMode === state.nerveMode)));
      canalBtn.setAttribute('aria-pressed', String(!!state.canalSeeThrough));
      canalBtn.disabled = state.nerveMode === 'none';
      labelBtn.setAttribute('aria-pressed', String(annotate));

      const inSpineContext = ['spine', 'cervical', 'thoracic', 'lumbar', 'sacrum', 'spinalNerves'].includes(state.active);
      segButtons.forEach(b => {
        const pressed = inSpineContext && (
          b.dataset.segBtn === state.active ||
          (state.active === 'spinalNerves' && b.dataset.segBtn === segKey && state.element)
        );
        b.setAttribute('aria-pressed', String(pressed));
      });

      const selectedRange = state.element && geometry.ranges.find(r => r.code === state.element);
      const currentToken = selectedRange
        ? (selectedRange.isNerve ? selectedRange.code : (selectedRange.spineKind === 'vertebra' ? selectedRange.level : selectedRange.code))
        : '';
      levelBar.querySelectorAll('button').forEach(b => {
        const tok = b.dataset.levelToken;
        b.setAttribute('aria-pressed', String(tok ? tok === currentToken : (!currentToken && inSpineContext)));
      });

      // Populate dual osteology & spinal-nerve summary cards.
      const noteKey = selectedRange && (LEVEL_NOTES[selectedRange.code] ? selectedRange.code : LEVEL_NOTES[selectedRange.level] ? selectedRange.level : '');
      if (!compact) {
        cards.hidden = !inSpineContext;
        osteoTag.parentElement.hidden = !!noteKey;
      }
      if (noteKey) {
        const [heading, detail] = LEVEL_NOTES[noteKey];
        osteoTag.textContent = `${reg.short} · ${heading}`;
        osteoCopy.textContent = compact ? detail : '';
        nerveTag.textContent = `${reg.badge} · 训练与临床提示`;
        nerveCopy.textContent = reg.clinical;
      } else {
        osteoTag.textContent = `骨骼节段 · ${reg.curve}`;
        osteoCopy.textContent = reg.osteology;
        nerveTag.textContent = `脊神经段分布 · ${reg.badge}`;
        nerveCopy.textContent = `${reg.nerves} ${reg.clinical}`;
      }

      const showMarks = annotate && (state.nerveMode !== 'none' || inSpineContext);
      marks.hidden = !showMarks;
      legend.hidden = !(state.nerveMode !== 'none' || inSpineContext);
      stage.querySelector('.na-caption').lastChild.textContent = inSpineContext
        ? (selectedRange ? (selectedRange.cnName || selectedRange.name) : reg.short)
        : '骨骼与脊神经模型';

      if (showMarks && marks.clientHeight) {
        paintCallouts(marks, geometry, state, framing(state, marks.clientWidth / marks.clientHeight));
      }
    }

    return {
      updateOverlay,
      regions: REGIONS,
      levelNote(range) {
        if (!range) return null;
        if (LEVEL_NOTES[range.code]) return LEVEL_NOTES[range.code];
        if (range.spineKind === 'disc') {
          return [
            range.cnName,
            `${range.cnName}位于相邻椎体之间，外周为坚韧的同心圆纤维环、中央为富水弹性的髓核，负责缓冲轴向压缩并允许椎骨间受控活动。负重屈腰伴旋转时纤维环后外侧应力显著升高。`
          ];
        }
        if (LEVEL_NOTES[range.level]) return LEVEL_NOTES[range.level];
        return null;
      },
      dispose() {
        marks.remove();
        legend.remove();
        deck.remove();
      }
    };
  }

  window.NSCASpine = { prepare, mount, REGIONS, LEVEL_NOTES };
})();
