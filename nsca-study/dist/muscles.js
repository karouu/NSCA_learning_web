(() => {
  'use strict';

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const smoothstep = (e0, e1, x) => {
    const t = clamp((x - e0) / (e1 - e0 || 1), 0, 1);
    return t * t * (3 - 2 * t);
  };
  const mix = (a, b, t) => a + (b - a) * t;
  const mixColor = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = a => {
    const len = Math.hypot(a[0], a[1], a[2]) || 1;
    return [a[0] / len, a[1] / len, a[2] / len];
  };

  // Disambiguate BodyParts3D entries that share identical English names within the same group & side.
  const DUPLICATE_CN_NAMES = {
    FJ1472: '右尺侧腕伸肌肱骨头',
    FJ1472M: '左尺侧腕伸肌肱骨头',
    FJ1517: '右尺侧腕伸肌尺骨头',
    FJ1517M: '左尺侧腕伸肌尺骨头',
    FJ1475: '右指浅屈肌肱尺头',
    FJ1475M: '左指浅屈肌肱尺头',
    FJ1499: '右指浅屈肌桡骨头',
    FJ1499M: '左指浅屈肌桡骨头',
    FJ1555: '左二腹肌前腹',
    FJ1556: '右二腹肌前腹',
    FJ1560: '左二腹肌中间腱',
    FJ1581: '右二腹肌中间腱',
    FJ1578: '左二腹肌后腹',
    FJ1579: '右二腹肌后腹'
  };

  // Superficial envelope muscles that turn translucent in "深层透视" (deep peel) mode
  // or when an underlying deep target muscle is selected.
  const SUPERFICIAL_CANONICAL = new Set([
    'platysma', 'sternocleidomastoid',
    'acromial part of deltoid', 'clavicular part of deltoid', 'spinal part of deltoid',
    'clavicular part of pectoralis major', 'sternocostal part of pectoralis major', 'abdominal part of pectoralis major',
    'descending part of trapezius', 'transverse part of trapezius', 'ascending part of trapezius',
    'latissimus dorsi',
    'long head of biceps brachii', 'short head of biceps brachii',
    'long head of triceps brachii', 'lateral head of triceps brachii',
    'brachioradialis', 'humeral head of pronator teres', 'flexor carpi radialis', 'palmaris longus',
    'humeral head of flexor carpi ulnaris', 'flexor digitorum superficialis', 'extensor digitorum',
    'extensor digiti minimi', 'extensor carpi radialis longus', 'extensor carpi ulnaris',
    'external oblique',
    'gluteus maximus', 'tensor fasciae latae', 'iliotibial tract',
    'sartorius', 'rectus femoris', 'gracilis', 'adductor longus',
    'long head of biceps femoris', 'semitendinosus',
    'medial head of gastrocnemius', 'lateral head of gastrocnemius'
  ]);

  // Map deep groups to the superficial groups that directly overlie them for automatic reveal.
  const OVERLYING_GROUPS = {
    cuff: new Set(['shoulder', 'back', 'chest']),
    spine: new Set(['back', 'lats']),
    deepHip: new Set(['hip', 'quadriceps', 'adductors']),
    popliteus: new Set(['calf', 'hamstrings']),
    adductors: new Set(['sartorius', 'quadriceps'])
  };

  // Optimal 3D camera angles [yaw, pitch] per muscle group so lateral/posterior/plantar groups face the viewer cleanly.
  const GROUP_ANGLES = {
    neck: [-0.28, 0.04],
    shoulder: [-0.62, 0.05],
    cuff: [Math.PI - 0.64, 0.08],
    chest: [-0.22, 0.03],
    serratus: [-0.94, 0.04],
    back: [Math.PI - 0.22, 0.06],
    lats: [Math.PI - 0.44, 0.05],
    biceps: [-0.34, 0.02],
    triceps: [Math.PI - 0.42, 0.04],
    forearm: [-0.46, 0.05],
    intrinsicHand: [-0.30, 0.10],
    core: [-0.20, 0.02],
    spine: [Math.PI - 0.30, 0.05],
    hip: [Math.PI - 0.36, 0.05],
    deepHip: [-0.84, 0.06],
    adductors: [-0.32, 0.03],
    sartorius: [-0.34, 0.02],
    quadriceps: [-0.24, 0.03],
    hamstrings: [Math.PI - 0.24, 0.03],
    popliteus: [Math.PI - 0.16, 0.04],
    calf: [Math.PI - 0.28, 0.04],
    shin: [-0.36, 0.06],
    intrinsicFoot: [-0.48, 0.30]
  };

  // Body-region filter tabs for the right-hand structure list.
  const REGION_FILTERS = [
    { key: 'all', label: '全部肌群', groups: null },
    { key: 'trunk', label: '头颈胸腹', groups: ['neck', 'chest', 'serratus', 'core', 'spine'] },
    { key: 'backShoulder', label: '肩背肌群', groups: ['shoulder', 'cuff', 'back', 'lats'] },
    { key: 'upper', label: '上肢与手', groups: ['biceps', 'triceps', 'forearm', 'intrinsicHand'] },
    { key: 'thighHip', label: '臀髋大腿', groups: ['hip', 'deepHip', 'adductors', 'sartorius', 'quadriceps', 'hamstrings'] },
    { key: 'lowerLeg', label: '膝小腿足', groups: ['popliteus', 'calf', 'shin', 'intrinsicFoot'] }
  ];

  // Rich NSCA-CPT anatomical & coaching metadata for all 23 muscle groups.
  const GROUP_DETAILS = {
    neck: {
      arch: '带状平行肌与斜行深肌',
      depth: '浅深复合层',
      joints: '寰枕、寰枢与下颈椎关节',
      origin: '胸骨柄、锁骨内侧端及颈胸椎横突/棘突',
      insertion: '颞骨乳突、枕骨上项线、舌骨及第 1–2 肋',
      action: '双侧收缩控制头颈屈伸与稳定；单侧胸锁乳突肌使头向同侧屈、向对侧旋转，斜角肌辅助吸气提肋。',
      coaching: '深蹲、硬拉与过顶推举应维持「收下颌、颈椎延展中立」，避免仰头看镜或过度低头造成颈椎代偿受压。'
    },
    shoulder: {
      arch: '前/后束梭形扇状 · 中束多羽状肌',
      depth: '浅层肌',
      joints: '盂肱关节',
      origin: '锁骨外侧 1/3（前束）、肩峰（中束）、肩胛冈（后束）',
      insertion: '肱骨体中段外侧三角肌粗隆',
      action: '前束肩屈曲、水平内收与内旋；中束（多羽状高生理横截面积）主导肩外展；后束肩伸展、水平外展与外旋。',
      coaching: '侧平举在肩胛平面（向前约 30°）上抬更贴合关节盂方向；推类训练量较大者需针对性强化三角肌后束以平衡肩前倾。'
    },
    cuff: {
      arch: '扇形与多羽状深层稳定肌',
      depth: '深层肌（SITS 四肌）',
      joints: '盂肱关节',
      origin: '肩胛骨冈上窝（冈上肌）、冈下窝（冈下肌）、外侧缘（小圆肌）及肩胛下窝（肩胛下肌）',
      insertion: '肱骨大结节上/中/下压迹（前三肌）及肱骨小结节（肩胛下肌）',
      action: '产生动态向心压缩力把肱骨头稳定在浅小的关节盂内；冈上肌启动外展，冈下肌与小圆肌外旋，肩胛下肌内旋。',
      coaching: '外展与过顶推举时，肩袖向下压住肱骨头以平衡三角肌向上的剪切力，防止肩峰下撞击；热身宜用弹力带轻负荷激活内外旋。'
    },
    chest: {
      arch: '辐射扇形肌（肌纤维于止点扭转汇合）',
      depth: '浅层（胸大肌）+ 深层（胸小肌/锁骨下肌）',
      joints: '盂肱关节与肩胛胸壁连接',
      origin: '锁骨内侧半（锁骨部）、胸骨与第 1–6 肋软骨（胸肋部）、腹直肌鞘前层（腹部）；胸小肌起自第 3–5 肋',
      insertion: '肱骨大结节嵴（胸大肌）；肩胛骨喙突（胸小肌）',
      action: '胸大肌主导肩水平内收、内旋与内收，锁骨部协助肩屈曲；胸小肌使肩胛骨前倾、下沉与下回旋。',
      coaching: '卧推下放时肩外展约 45°–75° 并保持肩胛后缩下沉，可兼顾胸大肌预拉长与盂肱关节前囊安全；胸小肌过紧易导致圆肩与肩胛前倾。'
    },
    serratus: {
      arch: '多指锯齿状扁肌',
      depth: '胸廓侧壁中浅层',
      joints: '肩胛胸壁关节',
      origin: '上 8–9 根肋骨外侧面肌齿',
      insertion: '肩胛骨内侧缘（脊柱缘）及下角前面',
      action: '使肩胛骨前伸（外展）、紧贴胸壁防翼状肩胛，并与斜方肌上、下束组成力偶驱动肩胛骨上回旋。',
      coaching: '过顶推举能顺利举过头顶依赖约 2:1 的肱骨—肩胛节律；可在俯卧撑顶点加入「前伸推高（Push-up Plus）」强化前锯肌控制。'
    },
    back: {
      arch: '辐射扇形肌（斜方肌）与平行扁肌（菱形肌）',
      depth: '浅层（斜方肌）+ 深层（大/小菱形肌、肩胛提肌）',
      joints: '肩胛胸壁关节与头颈段',
      origin: '枕外隆突、项韧带及 C7–T12 棘突',
      insertion: '锁骨外侧 1/3、肩峰与肩胛冈（斜方肌）；肩胛骨内侧缘（肩胛提肌与大、小菱形肌）',
      action: '斜方肌上束提肩胛与上回旋，中束与菱形肌后缩肩胛，下束下沉与上回旋肩胛；菱形肌协同下回旋。',
      coaching: '划船动作起始先启动肩胛后缩下沉再屈肘拉近，避免斜方肌上束耸肩代偿；高杠深蹲杠铃应稳置于斜方肌中上束肌腹。'
    },
    lats: {
      arch: '全身最宽大的辐射扇形肌 + 胸腰筋膜',
      depth: '浅层肌',
      joints: '盂肱关节与胸腰骨盆连接',
      origin: 'T7–L5 棘突、胸腰筋膜、骶正中嵴、髂嵴后部及下 3–4 肋',
      insertion: '肌束向外上方扭转止于肱骨结节间沟底（大圆肌起自肩胛下角止于结节间沟内侧唇）',
      action: '强力肩伸展、肩内收与肩内旋；上肢固定时可上提躯干（引体向上），并借胸腰筋膜与对侧臀大肌构成后斜链传递核心张力。',
      coaching: '引体向上与高位下拉想象「手肘朝髋口袋下压」以充分募集背阔肌；硬拉起始收紧背阔肌（压住腋下）可缩短杠铃到腰骶的力臂。'
    },
    biceps: {
      arch: '双头梭形肌（肱二头肌）+ 深层宽梭形（肱肌）',
      depth: '浅层（肱二头肌）+ 深层（肱肌、喙肱肌）',
      joints: '盂肱关节、肘关节与桡尺近侧关节',
      origin: '肩胛骨盂上结节（长头）、喙突（短头与喙肱肌）；肱骨体下半前面（肱肌）',
      insertion: '桡骨粗隆及前臂筋膜（肱二头肌）；尺骨粗隆（肱肌，纯屈肘肌）',
      action: '肱二头肌强力屈肘、前臂旋后并协助肩屈；肱肌止于尺骨，不受前臂旋前/旋后影响，在所有握法下均为屈肘主力。',
      coaching: '反手（旋后）弯举使肱二头肌力臂与募集最佳；正手（旋前）弯举时肱二头肌机械效率下降，负荷更多由深层肱肌与肱桡肌承担。'
    },
    triceps: {
      arch: '三头羽状/梭形汇合肌',
      depth: '浅层（长头、外侧头）+ 深层（内侧头、肘肌）',
      joints: '肘关节与盂肱关节（仅长头跨双关节）',
      origin: '肩胛骨盂下结节（长头）、桡神经沟上方（外侧头）与下方（内侧头）',
      insertion: '三头合为宽厚公共肌腱止于尺骨鹰嘴',
      action: '所有头共同强力伸肘（卧推、推举锁定主力）；长头跨肩关节，额外参与肩伸展与内收并辅助盂肱下方稳定。',
      coaching: '仰卧或过顶臂屈伸通过屈肩预拉长肱三头肌长头，利用长度—张力关系提升长头募集；下压动作需固定上臂避免肩部借力摆动。'
    },
    forearm: {
      arch: '多肌束单羽状/梭形肌 + 腕远端长肌腱',
      depth: '浅层与深层前后肌群',
      joints: '肘、桡尺、桡腕及掌指/指间关节',
      origin: '肱骨内上髁（屈肌总腱）、肱骨外上髁（伸肌总腱）及桡尺骨骨干与骨间膜',
      insertion: '经腕管与伸肌支持带化为长肌腱，止于桡尺骨、掌骨底及各指中/远节指骨',
      action: '前群负责屈腕、屈指与前臂旋前；后外侧群负责伸腕、伸指、旋后及中立锤式握屈肘（肱桡肌）。',
      coaching: '硬拉、划船与推举握杠时，腕伸肌群必须强力等长协同以维持手腕中立（避免屈腕折腕漏力），推类动作握杠落于掌根靠近尺桡骨轴线。'
    },
    intrinsicHand: {
      arch: '精密短梭形与羽状骨间肌',
      depth: '手掌浅深层',
      joints: '腕掌、掌指与指间关节',
      origin: '腕骨、屈肌支持带及各掌骨体侧面',
      insertion: '拇指、小指近节指骨及指背腱膜',
      action: '鱼际肌完成拇指对掌、外展与短屈（锁握关键）；小鱼际控制小指；蚓状肌屈掌指伸指间，掌侧收指、背侧展指。',
      coaching: '大重量推拉采用全握（拇指环绕锁紧杠铃）以调用鱼际对掌肌群防滑脱；抓举/硬拉钩握可减轻指屈肌疲劳但需循序适应。'
    },
    core: {
      arch: '分段带状肌（含 3–4 条腱划）+ 斜行宽扁肌与腱膜鞘',
      depth: '浅层（腹外斜肌与鞘前层）+ 中深层（腹直肌）',
      joints: '胸腰段脊柱与骨盆',
      origin: '耻骨联合与耻骨嵴（腹直肌）；下 8 肋外侧面（腹外斜肌，肌纤维斜向内下如插兜方向）',
      insertion: '剑突与第 5–7 肋软骨（腹直肌）；腹白线、耻骨结节与髂嵴前部（腹外斜肌）',
      action: '腹直肌使脊柱屈曲或骨盆后倾（抗腰椎过伸）；腹外斜肌双侧协同屈躯干并增高腹内压，单侧使躯干同侧屈、向对侧旋转。',
      coaching: '大负荷深蹲、硬拉与推举中，核心首要任务是通过 360° 腹内压支撑实现「抗伸展、抗侧屈、抗旋转」刚性传力，而非反复大幅弯腰。'
    },
    spine: {
      arch: '纵行多裂节段肌柱（髂肋肌、最长肌、棘肌与横突棘肌）',
      depth: '深层轴向肌群（胸腰筋膜深面）',
      joints: '全脊柱椎间关节与头颈关节',
      origin: '骶骨背面、髂嵴后部、腰胸椎棘突及各椎骨横突',
      insertion: '自外向内分段止于肋角（髂肋肌）、胸颈椎横突与乳突（最长肌）、上位棘突（棘肌、半棘肌、回旋肌）',
      action: '双侧向心收缩伸展脊柱与头颈，俯身动作中等长/离心抗屈维持自然生理弯曲；单侧收缩协助同侧屈与旋转控制。',
      coaching: '髋铰链（罗马尼亚硬拉、俯身划船）中，竖脊肌承担高额等长抗剪切/抗屈负荷，应由臀肌与腘绳肌驱动髋屈伸，切勿用腰椎屈伸拉起重量。'
    },
    hip: {
      arch: '粗大肌束扇形肌（臀大肌、臀中肌、臀小肌）',
      depth: '浅层（臀大肌）+ 中深层（臀中肌、臀小肌）',
      joints: '髋关节',
      origin: '髂骨翼外面、骶尾骨背面及骶结节韧带（臀大肌）；髂骨翼臀前/后/下线之间（臀中、小肌）',
      insertion: '股骨臀肌粗隆与髂胫束（臀大肌）；股骨大转子外侧与前面（臀中肌、臀小肌）',
      action: '臀大肌是最强伸髋与髋外旋肌；臀中肌与臀小肌主导髋外展（前部内旋），单腿支撑时拉住骨盆防对侧下沉（Trendelenburg 征）。',
      coaching: '深蹲、弓步与单腿落地若出现「膝内扣（动态膝外翻）」，常与臀中肌/臀大肌外展外旋控制不足有关；臀推顶点应靠伸髋夹臀而非顶腰过伸。'
    },
    deepHip: {
      arch: '梭形肌（髂腰肌）+ 梨状深外旋六肌 + 致密髂胫束',
      depth: '深层髋前/后肌群与外侧深筋膜',
      joints: '腰椎—骨盆—髋—膝外侧链',
      origin: 'T12–L5 椎体横突（腰大肌）与髂窝（髂肌）；骶骨前面与坐骨孔周（梨状肌、闭孔肌、孖肌、股方肌）；髂前上棘（阔筋膜张肌）',
      insertion: '股骨小转子（髂腰肌）；股骨大转子内侧与转子间嵴（深外旋群）；经髂胫束止于胫骨外侧髁 Gerdy 结节',
      action: '髂腰肌是核心屈髋肌（下肢固定时前倾骨盆）；阔筋膜张肌屈髋、外展并张紧髂胫束；梨状肌等深层短肌外旋并动态居中股骨头。',
      coaching: '仰卧举腿若髂腰肌强力牵拉而腹肌失控，易把腰椎拉成明显前凸；久坐髂腰肌紧张会限制伸髋，促使跑步或深蹲起身时腰椎代偿过伸。'
    },
    adductors: {
      arch: '三角形扇状肌群（耻骨肌、短/长/大收肌）+ 带状股薄肌',
      depth: '大腿内侧浅、中、深三层',
      joints: '髋关节（股薄肌兼跨膝关节）',
      origin: '耻骨上下支及坐骨支、坐骨结节（大收肌坐骨部）',
      insertion: '股骨粗线内侧唇全长、收肌结节（大收肌）及胫骨近端内侧鹅足（股薄肌）',
      action: '共同完成髋内收与额状面骨盆稳定；长/短收肌协助屈髋，而大收肌后部（坐骨结节部）在深蹲底部具有强大的伸髋力臂！',
      coaching: '宽站距深蹲与相扑硬拉中，大收肌在髋深屈位是极重要的「第四伸髋主力」；变向切入运动员需重视哥本哈根内收肌离心强化以防拉伤。'
    },
    sartorius: {
      arch: '人体最长的平行带状肌',
      depth: '大腿前表浅层',
      joints: '髋关节与膝关节（双关节肌）',
      origin: '髂骨髂前上棘（ASIS）',
      insertion: '斜向内下绕膝内侧止于胫骨上端内侧面（与股薄肌、半腱肌共组「鹅足腱」）',
      action: '长肌纤维提供大收缩行程：同时参与屈髋、髋外展、髋外旋以及屈膝、屈膝位胫骨内旋（盘腿动作）。',
      coaching: '平行长肌纤维体现「高缩短速度与大关节活动幅度、相对较小横截面积力输出」的构筑规律，鹅足滑囊区需注意跑跳负荷循序渐进。'
    },
    quadriceps: {
      arch: '双羽状肌（股直肌）+ 大体积单羽状肌（股外/内/中间肌）',
      depth: '浅层三肌 + 深层（股中间肌）',
      joints: '膝关节（股直肌兼跨髋关节）',
      origin: '髂前下棘（股直肌）；股骨粗线外侧唇/内侧唇及股骨体前面（股外侧肌、股内侧肌、股中间肌）',
      insertion: '四头汇合成股四头肌腱包绕髌骨，续为髌韧带止于胫骨粗隆',
      action: '人体体积最大的伸膝动力源（离心控制下蹲与落地缓冲，向心驱动起立与蹬伸）；股直肌兼司屈髋，股内侧肌斜头（VMO）维持髌骨轨迹。',
      coaching: '髋伸展位（如跪姿后仰/西西深蹲）能充分拉长双关节股直肌，而屈髋深蹲时股外侧肌、股内侧肌与股中间肌承担更纯粹的伸膝力矩。'
    },
    hamstrings: {
      arch: '半羽状/梭形长肌群',
      depth: '大腿后侧层',
      joints: '髋关节与膝关节（股二头肌短头仅跨膝关节）',
      origin: '坐骨结节（股二头肌长头、半腱肌、半膜肌）；股骨粗线外侧唇下半（股二头肌短头）',
      insertion: '腓骨头（股二头肌外侧止点）；胫骨上端内侧鹅足（半腱肌）与胫骨内侧髁后面（半膜肌）',
      action: '双关节三肌共同主导伸髋（髋铰链主力）与屈膝；屈膝位半腱/半膜肌使小腿内旋，股二头肌使小腿外旋，并协同前交叉韧带限制胫骨前移。',
      coaching: '罗马尼亚硬拉（微屈膝髋铰链）侧重伸髋拉长募集，腿弯举侧重屈膝募集（覆盖单关节股二头肌短头）；高速冲刺摆腿末期需极高离心抗拉能力。'
    },
    popliteus: {
      arch: '三角形短扁斜肌',
      depth: '膝关节囊后方深层',
      joints: '膝关节',
      origin: '股骨外侧髁外侧面及外侧半月板后角',
      insertion: '胫骨比目鱼肌线以上的后面',
      action: '「解锁膝关节之钥」：非负重时使胫骨内旋并微屈膝；站立负重锁膝时使股骨相对胫骨外旋，解开膝完全伸直的螺旋扣锁机制。',
      coaching: '下蹲启动瞬间依赖腘肌率先解锁伸直的膝关节，并向后牵引外侧半月板避免挤压；深蹲准备位保持膝微屈软锁更利于顺畅启动。'
    },
    calf: {
      arch: '高羽状角双头肌（腓肠肌）+ 宽厚多羽耐力肌（比目鱼肌）+ 跟腱',
      depth: '浅层（腓肠肌）+ 深层（比目鱼肌、跖肌）',
      joints: '踝关节与距下关节（腓肠肌与跖肌兼跨膝关节）',
      origin: '股骨内、外侧髁后面（腓肠肌，快肌比例较高）；胫腓骨后面上部（比目鱼肌，以 I 型慢肌为主）',
      insertion: '合为人体最粗强的跟腱（Calcaneal tendon）止于跟骨结节',
      action: '强力踝跖屈（走跑蹬地与跳跃三关节伸展末端主力），腓肠肌兼助屈膝；跟腱在跑跳落地时储存并释放大量弹性应变能（SSC）。',
      coaching: '站姿直膝提踵同时募集腓肠肌与比目鱼肌；坐姿屈膝 90° 提踵使跨膝的腓肠肌主动不足松弛，从而精准隔离强化深层比目鱼肌与跟腱耐力。'
    },
    shin: {
      arch: '窄长羽状肌 + 踝部支持带下长肌腱',
      depth: '小腿前群、外侧群与后深群',
      joints: '踝关节、距下关节及跖趾/趾间关节',
      origin: '胫骨外侧面（胫骨前肌）、腓骨外侧面（腓骨长/短肌）及胫腓骨后面与骨间膜（胫骨后肌、趾/踇长屈伸肌）',
      insertion: '经踝伸肌/屈肌/腓骨肌支持带化为长腱，分止于内侧楔骨、第 1/5 跖骨底及各趾远节趾骨',
      action: '前群（胫骨前肌等）主导踝背屈与抗足下垂；外侧群（腓骨长短肌）主导足外翻防崴脚；后深群（胫骨后肌等）跖屈、内翻并悬吊内侧纵弓。',
      coaching: '跑步着地与跳箱落地前，胫骨前肌需预先激活完成踝背屈以准备弹性缓冲；胫骨后肌与腓骨长肌形成「马镫肌腱环」动态支撑足弓。'
    },
    intrinsicFoot: {
      arch: '足底四层短羽状/梭形肌群',
      depth: '足背浅层与足底四层',
      joints: '跗横、跖趾与趾间关节',
      origin: '跟骨结节、足底腱膜深面及各跖骨底与骨干',
      insertion: '踇趾、小趾及第 2–5 趾近节趾骨与趾背腱膜',
      action: '如足底主动张力拉索，协同足底筋膜维持内、外侧纵弓与横弓刚度，精细控制足趾抓地、展收与蹬离推进稳定性。',
      coaching: '深蹲、硬拉与单腿平衡强调「三点足底扎根」（第一跖骨头、第五跖骨头与跟骨均匀压地），唤醒足内在肌拱起足弓以稳定下肢力线。'
    }
  };

  // Specific notes for high-value individual muscles when picked on canvas or selected in dropdown.
  const ELEMENT_NOTES = {
    'acromial part of deltoid': ['三角肌肩峰部（中束）', '典型多羽状构筑，生理横截面积大、力量输出强，是盂肱关节额状面/肩胛平面外展的核心原动肌。'],
    'clavicular part of deltoid': ['三角肌锁骨部（前束）', '起自锁骨外侧 1/3，主导肩屈曲、水平内收与内旋，在卧推、上斜推举和前平举中与胸大肌锁骨部高度协同。'],
    'spinal part of deltoid': ['三角肌肩胛冈部（后束）', '起自肩胛冈下唇，主导肩水平外展、伸展与外旋，在反向飞鸟、面拉（Face Pull）与宽距划船中对抗圆肩前倾。'],
    supraspinatus: ['冈上肌（肩袖 SITS 之一）', '起自肩胛冈上窝经肩峰下间隙止于肱骨大结节上部；启动肩外展前 30° 并把肱骨头拉紧于关节盂，最易在肩峰下受撞击。'],
    'infraspinatus muscle': ['冈下肌（肩袖主力外旋肌）', '覆盖冈下窝止于肱骨大结节中部，与小圆肌共同负责盂肱外旋并在推举、投掷减速期牵制肱骨头前移。'],
    'teres minor': ['小圆肌（肩袖外旋稳定肌）', '起自肩胛外侧缘上部止于大结节下部，与冈下肌协同外旋肩关节并维持后关节囊动态张力。'],
    subscapularis: ['肩胛下肌（肩袖前壁唯一内旋肌）', '位于肩胛骨前面（肩胛下窝）止于肱骨小结节，是肩袖中体积最大的内旋肌，防止外展外旋时肱骨头向前脱位。'],
    'clavicular part of pectoralis major': ['胸大肌锁骨部（上胸）', '起自锁骨内侧半斜向外下，兼具肩屈曲与水平内收力臂；30°–45° 上斜卧推可显著提高该束募集。'],
    'sternocostal part of pectoralis major': ['胸大肌胸肋部（中下胸主力）', '扇形大肌束起自胸骨与第 1–6 肋软骨，平板卧推、俯卧撑与双杠臂屈伸中承担最大水平内收力矩。'],
    'pectoralis minor': ['胸小肌（深层肩胛前倾肌）', '位于胸大肌深面，起自第 3–5 肋止于肩胛骨喙突；缩短过紧会使肩胛骨前倾与下回旋，缩小肩峰下空间。'],
    'latissimus dorsi': ['背阔肌（含胸腰筋膜）', '起自 T7–L5 棘突、胸腰筋膜、髂嵴与下肋，止于肱骨结节间沟；引体向上、下拉与划船头号原动肌，并借胸腰筋膜连接腰盆与上肢。'],
    'teres major': ['大圆肌（「背阔肌的小助手」）', '起自肩胛骨下角背面止于肱骨结节间沟内侧唇，功能与背阔肌一致（肩内收、内旋、伸展），但仅跨肩胛—肱骨。'],
    'descending part of trapezius': ['斜方肌上束（降部）', '上提肩胛骨并与前锯肌、斜方肌下束协同完成肩胛上回旋；推拉动作中需防其过度代偿导致耸肩颈紧。'],
    'transverse part of trapezius': ['斜方肌中束（横部）', '水平走行于颈胸交界与肩峰/肩胛冈之间，与深面菱形肌共同强力后缩肩胛骨，是划船与水平拉的核心稳定肌。'],
    'ascending part of trapezius': ['斜方肌下束（升部）', '自中下胸椎棘突斜向外上止于肩胛冈内侧，负责肩胛下沉、后倾与上回旋，是过顶推举肩胛健康的关键薄弱束。'],
    'rhomboid major': ['大菱形肌（深层肩胛后缩肌）', '位于斜方肌深面，起自 T2–T5 棘突止于肩胛骨内侧缘下半，主导肩胛后缩、上提与下回旋。'],
    'long head of biceps brachii': ['肱二头肌长头', '长腱经结节间沟穿肩关节囊起自盂上结节，跨肩肘双关节，屈肘旋后同时协助稳定肱骨头上方。'],
    'short head of biceps brachii': ['肱二头肌短头', '与喙肱肌共起自肩胛骨喙突，位于上臂前内侧，屈肘旋后并协助盂肱关节前屈与内收。'],
    brachialis: ['肱肌（深层纯屈肘主力）', '位于肱二头肌深面止于尺骨粗隆，不参与前臂旋转，无论正手、反手还是对握弯举均稳定输出大屈肘力矩。'],
    brachioradialis: ['肱桡肌（锤式弯举主力）', '起自肱骨外上髁上方止于桡骨茎突，在前臂中立位（拇指朝上锤式握）时具有极长的屈肘内力臂。'],
    'long head of triceps brachii': ['肱三头肌长头（双关节头）', '唯一起自肩胛骨盂下结节的头，跨过肩关节与肘关节；屈肩位（过顶臂屈伸）可充分预拉长该头以提升张力。'],
    'rectus abdominis': ['腹直肌（含腱划）', '位于腹直肌鞘内，被 3–4 条横行胶原腱划分隔成对称肌腹；主导脊柱屈曲、骨盆后倾及过顶动作中的抗腰椎过伸。'],
    'external oblique': ['腹外斜肌（含腹直肌鞘前层）', '腹壁最浅宽扁肌，外侧肌腹斜向内下，内侧移行为致密腹直肌鞘前层汇入腹白线；单侧使躯干向对侧旋转。'],
    'linea alba': ['腹白线（腹壁正中胶原腱索）', '自胸骨剑突延伸至耻骨联合，由双侧腹外斜肌、腹内斜肌与腹横肌腱膜在中线交织而成，传递左右核心张力。'],
    'gluteus maximus': ['臀大肌（强力伸髋与外旋核心）', '人体单块体积名列前茅的大肌，在髋深屈起立（深蹲、硬拉、臀推、冲刺蹬地）中提供最大伸髋与抗髋内旋力矩。'],
    'gluteus medius': ['臀中肌（单腿骨盆稳定核心）', '扇形覆盖髂骨外侧止于大转子，步态单腿支撑、弓步与落地时强力拉住骨盆并抑制股骨内收内旋（防膝内扣）。'],
    'psoas major': ['腰大肌（脊柱直连股骨的屈髋肌）', '直接起自 T12–L5 椎体侧面与横突止于股骨小转子；屈髋同时对腰椎施加轴向压缩与前凸剪切，需腹壁核心协同平衡。'],
    'iliotibial tract': ['髂胫束（大腿外侧纵向深筋膜带）', '上接阔筋膜张肌与臀大肌浅层纤维、下止胫骨外侧髁，站立与跑跳中像外侧张力拉索抵抗股骨弯曲应力。'],
    'adductor magnus': ['大收肌（内收兼强力伸髋肌）', '前部内收屈髋，后部（坐骨结节至收肌结节）由坐骨神经支配，在深蹲底部髋深屈位具有极佳的伸髋力臂。'],
    'rectus femoris': ['股直肌（双羽状跨髋膝双关节肌）', '起自髂前下棘，兼具屈髋与伸膝功能；若髋与膝同时大幅屈曲或伸展，易体现双关节肌的主动/被动不足规律。'],
    'vastus lateralis': ['股外侧肌（股四头肌最大头）', '单羽状大肌腹覆盖大腿前外侧，是深蹲、蹬腿与跳跃落地缓冲中贡献最大横截面积的纯伸膝头。'],
    'vastus medialis': ['股内侧肌（含远端斜头 VMO）', '远端肌纤维近水平斜向外下附着于髌骨内侧缘，与股外侧肌动态平衡，确保屈伸膝时髌骨在股骨滑车沟居中滑行。'],
    'vastus intermedius': ['股中间肌（深层纯伸膝肌）', '深藏于股直肌下方贴附股骨体前面（开启「深层透视」可直接观察），在全幅度伸膝中持续提供稳定张力。'],
    'long head of biceps femoris': ['股二头肌长头', '大腿后外侧双关节腘绳肌，起自坐骨结节止于腓骨头，冲刺摆腿末期承受极高离心制动张力，是常见拉伤关注部位。'],
    'short head of biceps femoris': ['股二头肌短头（单关节屈膝头）', '起自股骨粗线而非坐骨结节，仅跨膝关节（由腓总神经支配）；只有包含主动屈膝的腿弯举才能完整刺激该头。'],
    'medial head of gastrocnemius': ['腓肠肌内侧头（双关节快肌优势）', '起自股骨内侧髁后面，直膝位（站姿提踵、冲刺蹬离、反向跳）被充分拉长，爆发性跖屈功率输出高。'],
    soleus: ['比目鱼肌（深层单关节慢肌耐力泵）', '位于腓肠肌深面起自胫腓骨而不跨膝，慢肌纤维占比高；站立姿态稳定与屈膝位（坐姿提踵、深蹲踝控制）的跖屈主力。'],
    'calcaneal tendon': ['跟腱（人体最粗强的储能肌腱）', '承接腓肠肌与比目鱼肌张力止于跟骨结节，跑跳牵张—缩短循环（SSC）中像高刚度弹簧储存并回弹机械能。'],
    'tibialis anterior': ['胫骨前肌（踝背屈与足落地缓冲主力）', '贴胫骨外侧下行止于内侧楔骨与第 1 跖骨底，主导踝背屈与足内翻，行走摆动期防足尖拖地、落地期离心控足拍地。']
  };

  // 7 Foundational NSCA-CPT Compound Movement Recruitment Maps (Agonists, Synergists/Stabilizers, Antagonists).
  const TRAINING_ACTIONS = {
    squat: {
      name: '背杠深蹲',
      badge: '下肢三关节协同伸展 · 轴向核心刚性',
      yaw: -0.58,
      pitch: 0.05,
      agonists: ['quadriceps', 'hip'],
      agonistCodes: ['FJ1403', 'FJ1403M'], // adductor magnus posterior hip extension role
      synergists: ['calf', 'core', 'spine', 'hamstrings', 'back'],
      antagonists: ['shin'],
      antagonistCodes: ['FJ1431', 'FJ1431M', 'FJ1422', 'FJ1422M'], // psoas major & iliacus
      chain: '向心起立期：股四头肌强力伸膝，臀大肌与大收肌后部强力伸髋，腓肠肌/比目鱼肌踝跖屈控胫骨前移；下落期同群肌肉离心缓冲。',
      coaching: '腹壁肌群与竖脊肌通过 360° 腹内压维持脊柱中立刚度，斜方肌中上束托杠；臀中肌外展外旋稳住股骨，防止底部与起立瞬间出现动态膝内扣。',
      callouts: [
        { side: 'left', role: 'agonist', text: '股四头肌 · 伸膝原动', at: [-0.46, 3.05, 0.24] },
        { side: 'right', role: 'agonist', text: '臀大肌/大收肌 · 伸髋原动', at: [0.38, 4.18, -0.22] },
        { side: 'left', role: 'synergist', text: '腹壁与竖脊肌 · 轴向抗屈', at: [-0.26, 5.10, 0.36] },
        { side: 'right', role: 'synergist', text: '小腿三头肌 · 踝稳定', at: [0.38, 1.38, -0.20] },
        { side: 'left', role: 'antagonist', text: '胫骨前肌 · 背屈配对', at: [-0.42, 1.10, 0.12] }
      ]
    },
    deadlift: {
      name: '传统硬拉',
      badge: '髋铰链主导拉类 · 后侧链张力传导',
      yaw: Math.PI - 0.56,
      pitch: 0.06,
      agonists: ['hip', 'hamstrings'],
      agonistCodes: ['FJ1403', 'FJ1403M'], // adductor magnus
      synergists: ['spine', 'lats', 'back', 'quadriceps', 'forearm', 'core', 'calf'],
      antagonists: ['deepHip'],
      chain: '离地启动由股四头肌协同蹬地破惯性，过膝后臀大肌、腘绳肌与大收肌主导强力髋伸展直至髋膝同步锁定。',
      coaching: '竖脊肌全程等长抗屈抵抗重力矩，背阔肌借胸腰筋膜压紧杠铃贴腿上行（减小腰骶外力臂），斜方肌/菱形肌抗肩带前引，前臂屈伸肌锁死握力。',
      callouts: [
        { side: 'left', role: 'agonist', text: '臀大肌 · 伸髋核心', at: [0.35, 4.22, -0.28] },
        { side: 'left', role: 'agonist', text: '腘绳肌 · 髋铰链原动', at: [0.36, 3.10, -0.22] },
        { side: 'right', role: 'synergist', text: '竖脊肌 · 等长抗弯矩', at: [-0.14, 5.15, -0.36] },
        { side: 'right', role: 'synergist', text: '背阔肌与胸腰筋膜 · 贴杠传力', at: [-0.45, 5.55, -0.34] },
        { side: 'left', role: 'synergist', text: '前臂肌群 · 握持锁定', at: [1.20, 4.75, -0.04] }
      ]
    },
    bench: {
      name: '杠铃卧推',
      badge: '上肢水平推 · 肩胛稳定底座',
      yaw: -0.44,
      pitch: 0.05,
      agonists: ['chest', 'triceps'],
      agonistCodes: ['FJ1468', 'FJ1468M'], // clavicular deltoid (anterior deltoid)
      synergists: ['serratus', 'cuff', 'forearm', 'core', 'hip'],
      antagonists: ['back', 'biceps'],
      antagonistCodes: ['FJ1513', 'FJ1513M'], // spinal part of deltoid (posterior deltoid)
      chain: '推起期：胸大肌与三角肌前束驱动盂肱水平内收与屈曲，肱三头肌强力伸肘锁定；下放期同群肌离心控制杠铃落向胸骨下段。',
      coaching: 'NSCA 五点接触支撑下，斜方肌中下束与菱形肌将肩胛骨后缩下沉钉稳凳面，肩袖动态居中肱骨头，前臂伸屈肌维持手腕笔直垂直地面传力。',
      callouts: [
        { side: 'left', role: 'agonist', text: '胸大肌 · 水平内收原动', at: [-0.30, 6.22, 0.34] },
        { side: 'right', role: 'agonist', text: '三角肌前束 · 屈肩协同', at: [0.76, 6.46, 0.16] },
        { side: 'right', role: 'agonist', text: '肱三头肌 · 伸肘锁定', at: [1.02, 5.75, -0.10] },
        { side: 'left', role: 'synergist', text: '前锯肌与肩袖 · 盂肱稳定', at: [-0.56, 5.82, 0.16] },
        { side: 'right', role: 'antagonist', text: '肱二头肌与后束 · 拮抗配对', at: [0.98, 5.72, 0.14] }
      ]
    },
    ohp: {
      name: '过顶推举',
      badge: '上肢垂直推 · 肩胛上回旋力偶',
      yaw: -0.66,
      pitch: 0.05,
      agonists: ['shoulder', 'triceps'],
      agonistCodes: ['FJ1447', 'FJ1447M'], // clavicular part of pectoralis major
      synergists: ['serratus', 'back', 'cuff', 'core', 'spine', 'hip'],
      antagonists: ['lats'],
      chain: '三角肌前束、中束与胸大肌锁骨部驱动盂肱屈曲外展，肱三头肌伸肘将负荷推至头顶正上方支撑位。',
      coaching: '前锯肌与斜方肌上、下束构成经典「上回旋力偶」转动肩胛骨为肱骨让出肩峰空间；腹直肌、腹斜肌与臀大肌收紧防止肋骨外翻与腰椎代偿过伸。',
      callouts: [
        { side: 'right', role: 'agonist', text: '三角肌前/中束 · 推举原动', at: [0.84, 6.32, 0.04] },
        { side: 'right', role: 'agonist', text: '肱三头肌 · 过顶伸肘', at: [1.04, 5.72, -0.11] },
        { side: 'left', role: 'synergist', text: '前锯肌 + 斜方肌 · 上回旋力偶', at: [-0.58, 5.88, 0.12] },
        { side: 'left', role: 'synergist', text: '腹壁与臀肌 · 抗腰椎过伸', at: [-0.18, 5.18, 0.42] },
        { side: 'right', role: 'antagonist', text: '背阔肌 · 垂直拉拮抗', at: [0.54, 5.62, -0.24] }
      ]
    },
    pullup: {
      name: '引体下拉',
      badge: '上肢垂直拉 · 肩伸内收与肩胛下回旋',
      yaw: Math.PI - 0.48,
      pitch: 0.05,
      agonists: ['lats', 'biceps'],
      synergists: ['back', 'cuff', 'forearm', 'core'],
      synergistCodes: ['FJ1456', 'FJ1456M'], // pectoralis minor downward rotation assist
      antagonists: ['shoulder', 'triceps'],
      chain: '背阔肌与大圆肌驱动强力肩内收与肩伸展，肱二头肌、肱肌与肱桡肌协同屈肘将胸部拉向横杠（或将横杠拉至上胸）。',
      coaching: '起始先由斜方肌下束与菱形肌完成「沉肩（肩胛下沉与下回旋）」再启动屈肘下拉；核心腹直肌收紧维持微空体姿态，避免甩腿和腰椎反弓借力。',
      callouts: [
        { side: 'left', role: 'agonist', text: '背阔肌与大圆肌 · 垂直拉原动', at: [0.52, 5.75, -0.32] },
        { side: 'right', role: 'agonist', text: '肱二头肌与肱肌 · 屈肘协同', at: [-0.98, 5.76, 0.12] },
        { side: 'left', role: 'synergist', text: '斜方肌中下束/菱形肌 · 沉肩回旋', at: [0.24, 6.26, -0.46] },
        { side: 'left', role: 'synergist', text: '前臂屈肌群 · 悬吊握力', at: [1.18, 4.72, 0.06] },
        { side: 'right', role: 'antagonist', text: '三角肌前中束/三头肌 · 拮抗', at: [-0.90, 6.20, -0.06] }
      ]
    },
    row: {
      name: '俯身划船',
      badge: '上肢水平拉 · 肩胛后缩与髋铰链抗屈',
      yaw: Math.PI - 0.42,
      pitch: 0.06,
      agonists: ['lats', 'back'],
      agonistCodes: ['FJ1513', 'FJ1513M'], // posterior deltoid
      synergists: ['biceps', 'cuff', 'spine', 'hamstrings', 'hip', 'forearm', 'core'],
      antagonists: ['chest', 'serratus'],
      chain: '背阔肌、大圆肌与三角肌后束驱动肩伸展/水平外展，斜方肌中束与大、小菱形肌强力后缩肩胛骨，肱二头肌、肱肌与肱桡肌屈肘。',
      coaching: '躯干俯身髋铰链位由竖脊肌、臀大肌与腘绳肌组成等长支撑桥；拉起顶点感受两侧肩胛骨向脊柱夹拢，下放时受控离心展开肩胛而不塌腰。',
      callouts: [
        { side: 'left', role: 'agonist', text: '斜方肌中束与菱形肌 · 肩胛后缩', at: [0.24, 6.46, -0.46] },
        { side: 'left', role: 'agonist', text: '背阔肌与三角肌后束 · 水平拉', at: [0.56, 5.86, -0.32] },
        { side: 'right', role: 'synergist', text: '竖脊肌与腘绳肌 · 俯身稳定桥', at: [-0.20, 4.95, -0.34] },
        { side: 'left', role: 'synergist', text: '肱肌与肱桡肌 · 屈肘拉近', at: [1.08, 5.38, 0.06] },
        { side: 'right', role: 'antagonist', text: '胸大肌与前锯肌 · 前侧拮抗', at: [-0.46, 6.08, 0.24] }
      ]
    },
    sprint: {
      name: '冲刺跳跃',
      badge: '增强式 SSC 爆发蹬伸 · 摆腿屈髋与刚度缓冲',
      yaw: -0.76,
      pitch: 0.04,
      agonists: ['hip', 'quadriceps', 'calf'],
      agonistCodes: ['FJ1431', 'FJ1431M', 'FJ1422', 'FJ1422M'], // psoas major & iliacus swing-leg drive
      synergists: ['hamstrings', 'shin', 'core', 'adductors', 'shoulder', 'lats'],
      antagonists: [],
      chain: '支撑蹬离期：臀大肌（伸髋）、股四头肌（伸膝）、腓肠肌与比目鱼肌经跟腱（跖屈）完成爆发性「下肢三关节同步伸展」；摆动腿髂腰肌快速屈髋提膝。',
      coaching: '着地前胫骨前肌预激活保持踝背屈刚度，跟腱与足底内在肌在极短摊平期（Amortization）储存并回弹弹性势能；腘绳肌在冲刺摆腿末期承担高速离心制动。',
      callouts: [
        { side: 'right', role: 'agonist', text: '臀肌群 · 爆发伸髋与稳盆', at: [0.42, 4.26, -0.18] },
        { side: 'left', role: 'agonist', text: '股四头肌 · 缓冲与蹬伸', at: [-0.46, 3.12, 0.24] },
        { side: 'right', role: 'agonist', text: '小腿三头肌 + 跟腱 · SSC 弹射', at: [0.40, 1.15, -0.22] },
        { side: 'left', role: 'agonist', text: '髂腰肌 · 快速屈髋提膝', at: [-0.26, 4.38, 0.12] },
        { side: 'left', role: 'synergist', text: '胫骨前肌与足内在肌 · 落地刚度', at: [-0.42, 0.72, 0.08] }
      ]
    }
  };

  // Curated anatomical sarcoplasmic hues for clear visual separation between neighboring heads & muscles.
  const RICH_MUSCLE_PALETTE = [
    [0.84, 0.34, 0.28], // 0: oxygenated arterial coral-red
    [0.68, 0.25, 0.27], // 1: deep crimson-burgundy
    [0.82, 0.43, 0.33], // 2: warm rose-terracotta
    [0.73, 0.29, 0.23], // 3: classic skeletal russet
    [0.85, 0.39, 0.37], // 4: bright carmine-salmon
    [0.77, 0.27, 0.25], // 5: rich oxblood-red
    [0.69, 0.32, 0.30]  // 6: muted deep sienna
  ];

  const ACCENT_INDEX = {
    'rectus femoris': 0, 'vastus lateralis': 3, 'vastus medialis': 2, 'vastus intermedius': 1,
    'acromial part of deltoid': 3, 'clavicular part of deltoid': 2, 'spinal part of deltoid': 0,
    'sternocostal part of pectoralis major': 0, 'clavicular part of pectoralis major': 4,
    'abdominal part of pectoralis major': 3, 'pectoralis minor': 1, subclavius: 2,
    'long head of biceps brachii': 2, 'short head of biceps brachii': 5, brachialis: 1, coracobrachialis: 6,
    'long head of triceps brachii': 0, 'lateral head of triceps brachii': 3, 'medial head of triceps brachii': 4, anconeus: 2,
    'gluteus maximus': 0, 'gluteus medius': 3, 'gluteus minimus': 2,
    'ascending part of trapezius': 1, 'transverse part of trapezius': 4, 'descending part of trapezius': 2,
    'latissimus dorsi': 3, 'teres major': 0,
    'rhomboid major': 5, 'rhomboid minor': 2, 'levator scapulae': 3,
    'long head of biceps femoris': 3, 'short head of biceps femoris': 1, semitendinosus: 2, semimembranosus: 4,
    'medial head of gastrocnemius': 2, 'lateral head of gastrocnemius': 5, soleus: 1, plantaris: 4,
    'external oblique': 3, 'rectus abdominis': 0, 'serratus anterior': 4, 'tibialis anterior': 2, sartorius: 1,
    'adductor magnus': 1, 'adductor longus': 0, 'adductor brevis': 3, gracilis: 4, pectineus: 2
  };

  function canonical(name) {
    return String(name || '').toLowerCase().replace(/\b(left|right)\s*/g, '').replace(/\s+/g, ' ').trim();
  }

  function classifyArchitecture(canon, group, tissue) {
    if (tissue === 'tendon') return ['tendon', 9.5, 0.088];
    if (canon === 'acromial part of deltoid' || canon === 'subscapularis') return ['multipennate', 6.8, 0.178];
    if (canon === 'rectus femoris') return ['bipennate', 6.3, 0.176];
    if (canon.startsWith('vastus') || canon.includes('gastrocnemius') || canon === 'soleus' ||
        canon.includes('tibialis') || canon.includes('fibularis') || canon === 'semimembranosus') {
      return ['unipennate', 5.6, 0.165];
    }
    if (['chest', 'hip', 'cuff', 'lats'].includes(group) || canon.includes('trapezius')) {
      return ['convergent', 5.4, 0.168];
    }
    if (['core', 'serratus'].includes(group) && canon !== 'rectus abdominis' || canon === 'platysma') {
      return ['flat', 6.2, 0.132];
    }
    if (canon === 'rectus abdominis' || canon === 'sartorius' || canon === 'gracilis' || canon === 'sternocleidomastoid') {
      return ['parallel', 5.8, 0.156];
    }
    if (['forearm', 'intrinsicHand', 'intrinsicFoot', 'neck', 'spine'].includes(group)) {
      return ['fusiform', 4.5, 0.118];
    }
    return ['fusiform', 5.4, 0.152];
  }

  // True anatomical fiber directions (in left-side x >= 0 space) for multi-slip and broad sheet muscles
  // whose overall bounding-box axis diverges from the physiological line of pull.
  const ANATOMICAL_FIBER_AXES = {
    'serratus anterior': [0.16, -0.34, 0.93],
    'external oblique': [-0.50, -0.68, 0.54],
    'ascending part of trapezius': [0.58, 0.79, 0.18],
    'latissimus dorsi': [0.58, 0.76, 0.28],
    'pectoralis minor': [0.38, 0.76, -0.52],
    'gluteus maximus': [0.64, -0.62, 0.45],
    'rhomboid major': [0.76, -0.56, -0.32],
    'rhomboid minor': [0.78, -0.55, -0.30]
  };

  const ARCH_CODES = {
    fusiform: 1,
    bipennate: 2,
    multipennate: 3,
    unipennate: 4,
    convergent: 5,
    flat: 6,
    parallel: 7,
    tendon: 8
  };

  function principalAxes(range, points, canon, arch) {
    const mirror = range.side === 'right' ? -1 : 1;
    const center = range.min.map((v, i) => (v + range.max[i]) / 2);
    const cov = new Float64Array(9);
    for (let i = range.pointStart; i < range.pointEnd; i += 6) {
      const x = mirror * (points[i] - center[0]);
      const y = points[i + 1] - center[1];
      const z = points[i + 2] - center[2];
      cov[0] += x * x; cov[1] += x * y; cov[2] += x * z;
      cov[4] += y * y; cov[5] += y * z; cov[8] += z * z;
    }
    const mul = ([x, y, z]) => [
      cov[0] * x + cov[1] * y + cov[2] * z,
      cov[1] * x + cov[4] * y + cov[5] * z,
      cov[2] * x + cov[5] * y + cov[8] * z
    ];
    let e1 = [0.36, 0.78, 0.45];
    for (let k = 0; k < 10; k++) e1 = norm(mul(e1));
    if (Math.hypot(...e1) < 0.9) e1 = [0, 1, 0];
    const dom = Math.abs(e1[0]) > Math.abs(e1[1]) && Math.abs(e1[0]) > Math.abs(e1[2])
      ? 0 : Math.abs(e1[2]) > Math.abs(e1[1]) ? 2 : 1;
    if (e1[dom] < 0) e1 = e1.map(v => -v);

    // Smallest covariance eigenvector e3 (via shifted matrix lambda1*I - cov) captures the thin sheet normal.
    const ce1 = mul(e1);
    const lambda1 = e1[0] * ce1[0] + e1[1] * ce1[1] + e1[2] * ce1[2];
    let e3 = [-0.61, 0.23, 0.76];
    for (let k = 0; k < 10; k++) {
      const c = mul(e3);
      e3 = norm([lambda1 * e3[0] - c[0], lambda1 * e3[1] - c[1], lambda1 * e3[2] - c[2]]);
    }
    const ce3 = mul(e3);
    const lambda3 = Math.max(0, e3[0] * ce3[0] + e3[1] * ce3[1] + e3[2] * ce3[2]);
    const lambda2 = Math.max(0, cov[0] + cov[4] + cov[8] - lambda1 - lambda3);

    const override = canon && ANATOMICAL_FIBER_AXES[canon];
    const lengthAxis = override ? norm(override) : e1;
    const useSheetNormal = (Boolean(override) || arch === 'flat' || arch === 'convergent') &&
      lambda2 > lambda3 * 1.65 && Math.hypot(...cross(lengthAxis, e3)) > 0.28;
    const normalAxis = useSheetNormal ? e3 : (Math.abs(lengthAxis[2]) < 0.8 ? [0, 0, 1] : [0, 1, 0]);
    const widthAxis = norm(cross(lengthAxis, normalAxis));
    return [lengthAxis, widthAxis, norm(cross(widthAxis, lengthAxis))];
  }

  // Deduplicate collapsed two-sided triangles and upgrade quantized Int8 BodyParts3D normals to smooth,
  // rim-depinched Float32 vertex normals across all muscle and tendon meshes.
  function cleanMuscleMeshes(model) {
    const { points, elements, indices, ranges } = model;
    if (!elements) return;

    const Y_BINS = 32, yMin = -0.4, yMax = 8.2;
    const midZSum = new Float64Array(Y_BINS), midZCnt = new Uint32Array(Y_BINS);
    for (const r of ranges) {
      if (r.layer !== 'bone' || r.isNerve) continue;
      for (let p = r.pointStart; p < r.pointEnd; p += 18) {
        if (Math.abs(points[p]) > 0.24) continue;
        const bi = clamp(Math.round((points[p + 1] - yMin) / (yMax - yMin) * (Y_BINS - 1)), 0, Y_BINS - 1);
        midZSum[bi] += points[p + 2];
        midZCnt[bi]++;
      }
    }
    const midZ = new Float32Array(Y_BINS);
    for (let b = 0; b < Y_BINS; b++) midZ[b] = midZCnt[b] ? midZSum[b] / midZCnt[b] : (b > 0 ? midZ[b - 1] : 0);
    const bodyCenterZ = y => {
      const f = clamp((y - yMin) / (yMax - yMin) * (Y_BINS - 1), 0, Y_BINS - 1);
      const b0 = Math.floor(f), b1 = Math.min(Y_BINS - 1, b0 + 1);
      return midZ[b0] + (midZ[b1] - midZ[b0]) * (f - b0);
    };

    for (const r of ranges) {
      if (r.layer !== 'muscle' || r.sculpted || !r.count) continue;
      const canon = canonical(r.name || r.id);
      const n = (r.pointEnd - r.pointStart) / 6;
      const base = r.pointStart;
      const triCap = (r.count / 3) | 0;

      // 1. Flat Int32 open-addressed chain table deduplicates identical & opposite-winding collapsed triangles.
      let bucketSize = 16;
      while (bucketSize < triCap * 2) bucketSize <<= 1;
      const mask = bucketSize - 1;
      const head = new Int32Array(bucketSize).fill(-1);
      const next = new Int32Array(triCap);
      const keysLo = new Uint16Array(triCap), keysMid = new Uint16Array(triCap), keysHi = new Uint16Array(triCap);
      const outTris = new Uint16Array(r.count);
      let uniqueCount = 0;

      for (let t = r.first; t < r.first + r.count; t += 3) {
        const a = elements[t], b = elements[t + 1], c = elements[t + 2];
        if (a === b || b === c || a === c) continue;
        const lo = a < b ? (a < c ? a : c) : (b < c ? b : c);
        const hi = a > b ? (a > c ? a : c) : (b > c ? b : c);
        const mid = a + b + c - lo - hi;
        const h = ((lo * 73856093) ^ (mid * 19349663) ^ (hi * 83492791)) & mask;
        let hit = head[h];
        while (hit !== -1) {
          if (keysLo[hit] === lo && keysMid[hit] === mid && keysHi[hit] === hi) break;
          hit = next[hit];
        }
        if (hit === -1) {
          const slot = uniqueCount++;
          keysLo[slot] = lo; keysMid[slot] = mid; keysHi[slot] = hi;
          next[slot] = head[h]; head[h] = slot;
          outTris[slot * 3] = a; outTris[slot * 3 + 1] = b; outTris[slot * 3 + 2] = c;
        } else {
          //Collapsed two-sided face: keep the winding whose normal points outward from the body midline.
          const pa = base + a * 6, pb = base + b * 6, pc = base + c * 6;
          const ux = points[pb] - points[pa], uy = points[pb + 1] - points[pa + 1], uz = points[pb + 2] - points[pa + 2];
          const vx = points[pc] - points[pa], vy = points[pc + 1] - points[pa + 1], vz = points[pc + 2] - points[pa + 2];
          const fnx = uy * vz - uz * vy, fnz = ux * vy - uy * vx;
          const cx = (points[pa] + points[pb] + points[pc]) / 3;
          const cy = (points[pa + 1] + points[pb + 1] + points[pc + 1]) / 3;
          const cz = (points[pa + 2] + points[pb + 2] + points[pc + 2]) / 3 - bodyCenterZ(cy);
          if (fnx * cx + fnz * cz > 0) {
            outTris[hit * 3] = a; outTris[hit * 3 + 1] = b; outTris[hit * 3 + 2] = c;
          }
        }
      }
      const newCount = uniqueCount * 3;
      for (let k = 0; k < newCount; k++) {
        elements[r.first + k] = outTris[k];
        indices[r.first + k] = base + 6 * outTris[k];
      }
      r.count = newCount;

      // 2. Thin envelope sheets: orient normals outward from body midline and smooth in Float32.
      const isSheet = canon === 'external oblique' || canon === 'platysma' || canon === 'iliotibial tract';
      if (isSheet) {
        for (let p = base; p < r.pointEnd; p += 6) {
          const cz = canon === 'platysma' ? 0 : bodyCenterZ(points[p + 1]);
          if (points[p] * points[p + 3] + (points[p + 2] - cz) * points[p + 5] < 0) {
            points[p + 3] *= -1; points[p + 4] *= -1; points[p + 5] *= -1;
          }
        }
        const sums = new Float32Array(n * 3);
        for (let pass = 0; pass < 4; pass++) {
          sums.fill(0);
          for (let k = 0; k < newCount; k += 3) {
            const a = outTris[k], b = outTris[k + 1], c = outTris[k + 2];
            const pa = base + a * 6, pb = base + b * 6, pc = base + c * 6;
            for (let axis = 0; axis < 3; axis++) {
              const s = points[pa + 3 + axis] + points[pb + 3 + axis] + points[pc + 3 + axis];
              sums[a * 3 + axis] += s; sums[b * 3 + axis] += s; sums[c * 3 + axis] += s;
            }
          }
          for (let v = 0; v < n; v++) {
            const len = Math.hypot(sums[v * 3], sums[v * 3 + 1], sums[v * 3 + 2]);
            if (len > 0) {
              const p = base + v * 6;
              points[p + 3] = sums[v * 3] / len;
              points[p + 4] = sums[v * 3 + 1] / len;
              points[p + 5] = sums[v * 3 + 2] / len;
            }
          }
        }
        continue;
      }

      // 3. Volumetric muscles & tendons: recompute Float32 area-weighted normals, de-pinch thin borders, and polish.
      const sumN = new Float32Array(n * 3);
      const areaSum = new Float32Array(n);
      for (let k = 0; k < newCount; k += 3) {
        const a = outTris[k], b = outTris[k + 1], c = outTris[k + 2];
        const pa = base + a * 6, pb = base + b * 6, pc = base + c * 6;
        const ux = points[pb] - points[pa], uy = points[pb + 1] - points[pa + 1], uz = points[pb + 2] - points[pa + 2];
        const vx = points[pc] - points[pa], vy = points[pc + 1] - points[pa + 1], vz = points[pc + 2] - points[pa + 2];
        const fx = uy * vz - uz * vy, fy = uz * vx - ux * vz, fz = ux * vy - uy * vx;
        const fl = Math.hypot(fx, fy, fz);
        if (fl < 1e-11) continue;
        sumN[a * 3] += fx; sumN[a * 3 + 1] += fy; sumN[a * 3 + 2] += fz; areaSum[a] += fl;
        sumN[b * 3] += fx; sumN[b * 3 + 1] += fy; sumN[b * 3 + 2] += fz; areaSum[b] += fl;
        sumN[c * 3] += fx; sumN[c * 3 + 1] += fy; sumN[c * 3 + 2] += fz; areaSum[c] += fl;
      }

      const clean = new Float32Array(n * 3);
      const confident = new Uint8Array(n);
      for (let v = 0; v < n; v++) {
        const p = base + v * 6;
        const sx = sumN[v * 3], sy = sumN[v * 3 + 1], sz = sumN[v * 3 + 2];
        const sl = Math.hypot(sx, sy, sz);
        const tot = areaSum[v];
        if (tot > 0 && sl >= 0.60 * tot) {
          clean[v * 3] = sx / sl; clean[v * 3 + 1] = sy / sl; clean[v * 3 + 2] = sz / sl;
          confident[v] = 1;
        } else {
          // Pinched rim vertex where outer and inner triangles cancelled: seed outward from body midline.
          let nx = points[p + 3], ny = points[p + 4], nz = points[p + 5];
          const cz = bodyCenterZ(points[p + 1]);
          if (nx * points[p] + nz * (points[p + 2] - cz) < 0) { nx = -nx; ny = -ny; nz = -nz; }
          const nl = Math.hypot(nx, ny, nz) || 1;
          clean[v * 3] = nx / nl; clean[v * 3 + 1] = ny / nl; clean[v * 3 + 2] = nz / nl;
        }
      }

      const acc = new Float32Array(n * 3);
      for (let pass = 0; pass < 2; pass++) {
        for (let v = 0; v < n; v++) {
          const w = confident[v] ? 2.6 : 0.35;
          acc[v * 3] = clean[v * 3] * w;
          acc[v * 3 + 1] = clean[v * 3 + 1] * w;
          acc[v * 3 + 2] = clean[v * 3 + 2] * w;
        }
        for (let k = 0; k < newCount; k += 3) {
          const i0 = outTris[k], i1 = outTris[k + 1], i2 = outTris[k + 2];
          for (let e = 0; e < 3; e++) {
            const u = e === 0 ? i0 : e === 1 ? i1 : i2;
            const w = e === 0 ? i1 : e === 1 ? i2 : i0;
            const d = clean[u * 3] * clean[w * 3] + clean[u * 3 + 1] * clean[w * 3 + 1] + clean[u * 3 + 2] * clean[w * 3 + 2];
            if (d > 0.32) {
              acc[u * 3] += clean[w * 3]; acc[u * 3 + 1] += clean[w * 3 + 1]; acc[u * 3 + 2] += clean[w * 3 + 2];
              acc[w * 3] += clean[u * 3]; acc[w * 3 + 1] += clean[u * 3 + 1]; acc[w * 3 + 2] += clean[u * 3 + 2];
            } else if (!confident[u] && confident[w]) {
              const pw = base + w * 6;
              if (clean[w * 3] * points[pw] + clean[w * 3 + 2] * (points[pw + 2] - bodyCenterZ(points[pw + 1])) >= -0.02) {
                acc[u * 3] += clean[w * 3]; acc[u * 3 + 1] += clean[w * 3 + 1]; acc[u * 3 + 2] += clean[w * 3 + 2];
              }
            } else if (!confident[w] && confident[u]) {
              const pu = base + u * 6;
              if (clean[u * 3] * points[pu] + clean[u * 3 + 2] * (points[pu + 2] - bodyCenterZ(points[pu + 1])) >= -0.02) {
                acc[w * 3] += clean[u * 3]; acc[w * 3 + 1] += clean[u * 3 + 1]; acc[w * 3 + 2] += clean[u * 3 + 2];
              }
            }
          }
        }
        for (let v = 0; v < n; v++) {
          const l = Math.hypot(acc[v * 3], acc[v * 3 + 1], acc[v * 3 + 2]);
          if (l > 1e-6) {
            clean[v * 3] = acc[v * 3] / l; clean[v * 3 + 1] = acc[v * 3 + 1] / l; clean[v * 3 + 2] = acc[v * 3 + 2] / l;
          }
        }
      }

      for (let v = 0; v < n; v++) {
        const p = base + v * 6;
        points[p + 3] = clean[v * 3]; points[p + 4] = clean[v * 3 + 1]; points[p + 5] = clean[v * 3 + 2];
      }
    }
  }

  // Build smooth closed two-sided 3D sheet mesh from a (rows x cols) [x, y, z, thickness] grid.
  function buildSheetMesh(grid, flipSide, zLimit = null) {
    const rows = grid.length;
    const cols = grid[0].length;
    const countSide = rows * cols;
    const totalVerts = countSide * 2;
    const pos = new Float32Array(totalVerts * 3);
    const nrm = new Float32Array(totalVerts * 3);

    // Compute smooth surface tangent normals across the outer sheet, then offset inner/outer faces.
    const baseNormals = Array.from({ length: rows }, () => Array(cols));
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const r0 = Math.max(0, r - 1), r1 = Math.min(rows - 1, r + 1);
        const c0 = Math.max(0, c - 1), c1 = Math.min(cols - 1, c + 1);
        const du = [
          (grid[r1][c][0] - grid[r0][c][0]) * flipSide,
          grid[r1][c][1] - grid[r0][c][1],
          grid[r1][c][2] - grid[r0][c][2]
        ];
        const dv = [
          (grid[r][c1][0] - grid[r][c0][0]) * flipSide,
          grid[r][c1][1] - grid[r][c0][1],
          grid[r][c1][2] - grid[r][c0][2]
        ];
        let n = norm(cross(du, dv));
        // Ensure outer normal points outward from torso center (0, y, 0).
        const px = grid[r][c][0] * flipSide, pz = grid[r][c][2];
        if (n[0] * px + n[2] * (pz + 0.04) < 0) n = [-n[0], -n[1], -n[2]];
        baseNormals[r][c] = n;
      }
    }

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const idxOuter = r * cols + c;
        const idxInner = countSide + idxOuter;
        const [gx, gy, gz, thick] = grid[r][c];
        const n = baseNormals[r][c];
        const x = gx * flipSide;
        // Edge taper so perimeter seals smoothly without boxy step.
        const edgeU = Math.min(r / 2.5, (rows - 1 - r) / 2.5, 1);
        const edgeV = Math.min(c / 2.5, (cols - 1 - c) / 2.5, 1);
        const h = thick * Math.min(edgeU, edgeV);

        pos[idxOuter * 3] = x + n[0] * h;
        pos[idxOuter * 3 + 1] = gy + n[1] * h;
        pos[idxOuter * 3 + 2] = gz + n[2] * h;

        pos[idxInner * 3] = x - n[0] * h * 0.25;
        pos[idxInner * 3 + 1] = gy - n[1] * h * 0.25;
        pos[idxInner * 3 + 2] = gz - n[2] * h * 0.25;

        // Keep a deep sheet tucked beneath the overlying surface (e.g. the rectus sheath).
        if (zLimit) {
          const ceiling = zLimit(gx, gy);
          if (pos[idxOuter * 3 + 2] > ceiling) pos[idxOuter * 3 + 2] = ceiling;
          pos[idxInner * 3 + 2] = Math.min(pos[idxInner * 3 + 2], pos[idxOuter * 3 + 2] - 0.0015);
        }
      }
    }

    const faces = [];
    const pushQuad = (a, b, c, d, invert) => {
      if (invert) {
        faces.push(a, c, b, b, c, d);
      } else {
        faces.push(a, b, c, b, d, c);
      }
    };
    const flipWinding = flipSide < 0;
    for (let r = 0; r < rows - 1; r++) {
      for (let c = 0; c < cols - 1; c++) {
        const a = r * cols + c, b = a + 1, c2 = a + cols, d = c2 + 1;
        pushQuad(a, b, c2, d, flipWinding);
        pushQuad(countSide + a, countSide + b, countSide + c2, countSide + d, !flipWinding);
      }
    }
    // Stitch perimeter rim between outer and inner sheets.
    const stitch = (i0, i1) => pushQuad(i0, i1, countSide + i0, countSide + i1, flipWinding);
    for (let c = 0; c < cols - 1; c++) {
      stitch(c + 1, c);
      stitch((rows - 1) * cols + c, (rows - 1) * cols + c + 1);
    }
    for (let r = 0; r < rows - 1; r++) {
      stitch(r * cols, (r + 1) * cols);
      stitch((r + 1) * cols + cols - 1, r * cols + cols - 1);
    }

    // Compute area-weighted vertex normals from triangles.
    for (let f = 0; f < faces.length; f += 3) {
      const ia = faces[f] * 3, ib = faces[f + 1] * 3, ic = faces[f + 2] * 3;
      const ab = [pos[ib] - pos[ia], pos[ib + 1] - pos[ia + 1], pos[ib + 2] - pos[ia + 2]];
      const ac = [pos[ic] - pos[ia], pos[ic + 1] - pos[ia + 1], pos[ic + 2] - pos[ia + 2]];
      const fn = cross(ab, ac);
      for (const iv of [ia, ib, ic]) {
        nrm[iv] += fn[0]; nrm[iv + 1] += fn[1]; nrm[iv + 2] += fn[2];
      }
    }
    const interleaved = new Float32Array(totalVerts * 6);
    for (let v = 0; v < totalVerts; v++) {
      const len = Math.hypot(nrm[v * 3], nrm[v * 3 + 1], nrm[v * 3 + 2]) || 1;
      interleaved[v * 6] = pos[v * 3];
      interleaved[v * 6 + 1] = pos[v * 3 + 1];
      interleaved[v * 6 + 2] = pos[v * 3 + 2];
      interleaved[v * 6 + 3] = nrm[v * 3] / len;
      interleaved[v * 6 + 4] = nrm[v * 3 + 1] / len;
      interleaved[v * 6 + 5] = nrm[v * 3 + 2] / len;
    }
    return { points: interleaved, faces: new Uint16Array(faces) };
  }

  // Sculpt bilateral Latissimus Dorsi (with Thoracolumbar Fascia) and deep Rectus Abdominis (with Tendinous Intersections)
  // shrink-wrapped directly to the loaded BodyParts3D skeleton & torso meshes.
  function buildSculptedMuscles(model) {
    const { points, ranges } = model;

    // 1. Sample cylindrical posterior-lateral torso envelope R(y, theta) around (x=0, z=-0.05) on left side (x >= 0).
    const Y_BINS = 24, A_BINS = 22;
    const yMin = 4.30, yMax = 6.26;
    const aMin = 0, aMax = Math.PI * 0.62; // 0 (straight back) to ~111 deg (anterolateral flank)
    const radGrid = new Float32Array(Y_BINS * A_BINS).fill(0.32);

    const underRanges = ranges.filter(r =>
      (r.layer === 'bone' && ['ribs', 'pelvis', 'cervical', 'thoracic', 'lumbar', 'sacrum', 'spine', 'scapula'].includes(r.id)) ||
      (r.layer === 'muscle' && ['spine', 'serratus'].includes(r.id)) ||
      r.code === 'FJ1541M' || r.code === 'FJ1452M'
    );

    for (const r of underRanges) {
      const isEO = r.code === 'FJ1452M';
      for (let i = r.pointStart; i < r.pointEnd; i += 6) {
        const x = points[i], y = points[i + 1], z = points[i + 2];
        if (x < -0.005 || y < yMin - 0.05 || y > yMax + 0.05) continue;
        if (isEO && z > 0.08) continue; // only flank portion of external oblique
        const dz = z + 0.05;
        const angle = Math.atan2(Math.max(0, x), -dz);
        if (angle < aMin || angle > aMax) continue;
        const rad = Math.hypot(x, dz);
        const yi = clamp(Math.round((y - yMin) / (yMax - yMin) * (Y_BINS - 1)), 0, Y_BINS - 1);
        const ai = clamp(Math.round((angle - aMin) / (aMax - aMin) * (A_BINS - 1)), 0, A_BINS - 1);
        const idx = yi * A_BINS + ai;
        if (rad > radGrid[idx]) radGrid[idx] = rad;
      }
    }

    // Fill sparse cells and apply 2 passes of 3x3 smoothing while never dropping below 98.5% of underlying bone peak.
    let cur = new Float32Array(radGrid);
    for (let pass = 0; pass < 3; pass++) {
      const next = new Float32Array(cur);
      for (let yi = 0; yi < Y_BINS; yi++) {
        for (let ai = 0; ai < A_BINS; ai++) {
          let sum = 0, wSum = 0;
          for (let dy = -1; dy <= 1; dy++) {
            for (let da = -1; da <= 1; da++) {
              const ny = clamp(yi + dy, 0, Y_BINS - 1);
              const na = clamp(ai + da, 0, A_BINS - 1);
              const w = (dy === 0 ? 2 : 1) * (da === 0 ? 2 : 1);
              sum += cur[ny * A_BINS + na] * w;
              wSum += w;
            }
          }
          next[yi * A_BINS + ai] = Math.max(radGrid[yi * A_BINS + ai] * 0.992, sum / wSum);
        }
      }
      cur = next;
    }

    const sampleTorsoRadius = (y, angle) => {
      const fy = clamp((y - yMin) / (yMax - yMin) * (Y_BINS - 1), 0, Y_BINS - 1);
      const fa = clamp((angle - aMin) / (aMax - aMin) * (A_BINS - 1), 0, A_BINS - 1);
      const y0 = Math.floor(fy), y1 = Math.min(Y_BINS - 1, y0 + 1), ty = fy - y0;
      const a0 = Math.floor(fa), a1 = Math.min(A_BINS - 1, a0 + 1), ta = fa - a0;
      const r00 = cur[y0 * A_BINS + a0], r01 = cur[y0 * A_BINS + a1];
      const r10 = cur[y1 * A_BINS + a0], r11 = cur[y1 * A_BINS + a1];
      return mix(mix(r00, r01, ta), mix(r10, r11, ta), ty);
    };

    // Sample Ascending Trapezius (FJ1520M) outer dorsal surface so T7–T12 medial latissimus tucks cleanly beneath it.
    const trap = ranges.find(r => r.code === 'FJ1520M');
    const trapMaxX = y => y < 5.27 ? 0 : 0.02 + (y - 5.27) * 0.46;
    let trapMinZByY = null;
    if (trap) {
      trapMinZByY = new Float32Array(20).fill(-0.44);
      for (let i = trap.pointStart; i < trap.pointEnd; i += 6) {
        const y = points[i + 1], z = points[i + 2];
        const bi = clamp(Math.round((y - 5.25) / 1.10 * 19), 0, 19);
        if (z < trapMinZByY[bi]) trapMinZByY[bi] = z;
      }
    }

    // Build Left Latissimus Dorsi parametric grid: u in [0..1] (T7 superior -> iliac crest lateral), v in [0..1] (origin -> humeral insertion).
    const ROWS = 24, COLS = 24;
    const latGrid = Array.from({ length: ROWS }, (_, ri) => {
      const u = ri / (ROWS - 1);
      // Origin along T7..S2 spinous processes (u <= 0.72), then curving out along posterior iliac crest (u > 0.72).
      let origY, origAngle;
      if (u <= 0.72) {
        const t = u / 0.72;
        origY = mix(6.02, 4.38, t);
        origAngle = 0.035 + 0.02 * Math.sin(t * Math.PI);
      } else {
        const t = (u - 0.72) / 0.28;
        origY = 4.38 + 0.33 * Math.sin(t * Math.PI * 0.62);
        origAngle = mix(0.04, 0.94, Math.pow(t, 0.88));
      }
      // Insertion in intertubercular sulcus of humerus (with anatomical 180-deg tendon twist).
      const ins = [0.785, 6.17 + 0.085 * u, -0.105 + 0.048 * u];
      // Intermediate axillary wrap target on posterolateral ribcage right below teres major.
      const axY = mix(5.96, 5.68, u);
      const axAngle = mix(1.16, 1.48, u);

      return Array.from({ length: COLS }, (__, ci) => {
        const v = ci / (COLS - 1);
        let x, y, z;
        if (v <= 0.76) {
          const tv = v / 0.76;
          // Fan sweep across back and lateral ribcage.
          const easeY = Math.pow(tv, mix(1.05, 1.38, u));
          y = mix(origY, axY, easeY);
          const angle = mix(origAngle, axAngle, Math.pow(tv, 0.92));
          const baseR = sampleTorsoRadius(y, angle) + 0.008 + 0.009 * Math.sin(tv * Math.PI);
          x = baseR * Math.sin(angle);
          z = -0.05 - baseR * Math.cos(angle);
        } else {
          // Smooth axillary bridge from lateral ribcage under teres major into humeral bicipital groove.
          const baseR = sampleTorsoRadius(axY, axAngle) + 0.008;
          const axPt = [baseR * Math.sin(axAngle), axY, -0.05 - baseR * Math.cos(axAngle)];
          const tw = smoothstep(0.76, 1.0, v);
          x = mix(axPt[0], ins[0], tw);
          y = mix(axPt[1], ins[1], tw) - 0.022 * Math.sin(tw * Math.PI);
          z = mix(axPt[2], ins[2], tw) - 0.018 * Math.sin(tw * Math.PI);
        }

        // Tuck superior-medial corner cleanly inside Ascending Trapezius so Trapezius overlaps Latissimus externally.
        const tEdge = trapMaxX(y);
        if (trapMinZByY && y > 5.28 && x < tEdge + 0.02) {
          const bi = clamp(Math.round((y - 5.25) / 1.10 * 19), 0, 19);
          const underZ = trapMinZByY[bi] + 0.032;
          const blend = 1 - smoothstep(Math.max(0, tEdge - 0.05), tEdge + 0.02, x);
          z = Math.max(z, mix(z, underZ, blend));
        }

        const fasciaZone = v < 0.34 * (0.28 + 0.85 * u);
        const belly = Math.sin(clamp((v - 0.12) / 0.82, 0, 1) * Math.PI);
        const thick = fasciaZone ? 0.0055 : mix(0.007, 0.017, belly) * (1 - 0.45 * smoothstep(0.82, 1.0, v));
        return [x, y, z, thick];
      });
    });

    // 2. Build deep Rectus Abdominis (with 4 sculpted bellies & 3 horizontal tendinous intersections)
    // positioned cleanly inside the anterior rectus sheath (FJ1452 / FJ1452M).
    const eo = ranges.find(r => r.code === 'FJ1452M');
    const sheathZ = new Float32Array(22).fill(0.56);
    if (eo) {
      const counts = new Uint16Array(22);
      const sums = new Float64Array(22);
      for (let i = eo.pointStart; i < eo.pointEnd; i += 6) {
        const x = points[i], y = points[i + 1], z = points[i + 2];
        if (x > 0.04 && x < 0.20 && z > 0.25 && y >= 4.02 && y <= 5.92) {
          const bi = clamp(Math.round((y - 4.02) / 1.90 * 21), 0, 21);
          sums[bi] += z;
          counts[bi]++;
        }
      }
      for (let b = 0; b < 22; b++) {
        if (counts[b]) sheathZ[b] = sums[b] / counts[b];
        else if (b > 0) sheathZ[b] = sheathZ[b - 1];
      }
    }

    const RA_ROWS = 28, RA_COLS = 10;
    const INTERSECTIONS = [5.56, 5.22, 4.86];
    const raGrid = Array.from({ length: RA_ROWS }, (_, ri) => {
      const u = ri / (RA_ROWS - 1); // 0 = pubic crest (4.06), 1 = 5th–7th costal cartilages (5.88)
      const y = mix(4.06, 5.88, u);
      const fb = clamp((y - 4.02) / 1.90 * 21, 0, 21);
      const b0 = Math.floor(fb), b1 = Math.min(21, b0 + 1);
      const baseZ = mix(sheathZ[b0], sheathZ[b1], fb - b0) - 0.022;
      // Width tapers toward pubic symphysis below y = 4.55.
      const xInner = 0.028;
      const xOuter = mix(0.115, 0.206, smoothstep(4.06, 4.72, y)) * (1 - 0.08 * smoothstep(5.65, 5.88, y));
      // Indentation groove at the 3 tendinous intersections.
      let groove = 0;
      for (const iy of INTERSECTIONS) {
        groove = Math.max(groove, Math.exp(-Math.pow((y - iy) / 0.042, 2)));
      }
      const endTaper = smoothstep(0.0, 0.10, u) * (1 - smoothstep(0.90, 1.0, u));
      return Array.from({ length: RA_COLS }, (__, ci) => {
        const v = ci / (RA_COLS - 1);
        const x = mix(xInner, xOuter, v);
        const dome = Math.sin(v * Math.PI);
        const bulge = 0.015 * dome * endTaper * (1 - 0.62 * groove);
        const thick = 0.006 + 0.011 * dome * endTaper * (1 - 0.48 * groove);
        return [x, y, baseZ + bulge, thick];
      });
    });

    // Outer surface of the anterior rectus sheath on a fine (y, |x|) grid. The deep rectus must stay
    // beneath it; otherwise its bellies pierce the sheath as torn red patches in close-up views.
    const CEIL_Y0 = 3.96, CEIL_DY = 0.04, CEIL_NY = 52, CEIL_DX = 0.02, CEIL_NX = 14;
    const sheathTop = new Float32Array(CEIL_NY * CEIL_NX).fill(-Infinity);
    if (eo) {
      for (let i = eo.pointStart; i < eo.pointEnd; i += 6) {
        const x = points[i], y = points[i + 1], z = points[i + 2];
        if (x < 0 || z < 0.18) continue;
        const yi = Math.floor((y - CEIL_Y0) / CEIL_DY), xi = Math.floor(x / CEIL_DX);
        if (yi < 0 || yi >= CEIL_NY || xi >= CEIL_NX) continue;
        const k = yi * CEIL_NX + xi;
        if (z > sheathTop[k]) sheathTop[k] = z;
      }
    }
    // Conservative ceiling: lowest outer sample among the 3x3 neighbourhood, minus a 1 mm margin.
    const sheathCeil = new Float32Array(CEIL_NY * CEIL_NX).fill(Infinity);
    for (let yi = 0; yi < CEIL_NY; yi++) {
      for (let xi = 0; xi < CEIL_NX; xi++) {
        let low = Infinity;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const ny = yi + dy, nx = xi + dx;
            if (ny < 0 || ny >= CEIL_NY || nx < 0 || nx >= CEIL_NX) continue;
            const top = sheathTop[ny * CEIL_NX + nx];
            if (top > -Infinity) low = Math.min(low, top);
          }
        }
        sheathCeil[yi * CEIL_NX + xi] = low - 0.011;
      }
    }
    const rectusCeiling = (x, y) => {
      const fy = clamp((y - CEIL_Y0) / CEIL_DY - 0.5, 0, CEIL_NY - 1);
      const fx = clamp(Math.abs(x) / CEIL_DX - 0.5, 0, CEIL_NX - 1);
      const y0 = Math.floor(fy), y1 = Math.min(CEIL_NY - 1, y0 + 1), ty = fy - y0;
      const x0 = Math.floor(fx), x1 = Math.min(CEIL_NX - 1, x0 + 1), tx = fx - x0;
      const at = (a, b) => sheathCeil[a * CEIL_NX + b];
      const c00 = at(y0, x0), c01 = at(y0, x1), c10 = at(y1, x0), c11 = at(y1, x1);
      if (![c00, c01, c10, c11].every(Number.isFinite)) return Math.min(c00, c01, c10, c11);
      return mix(mix(c00, c01, tx), mix(c10, c11, tx), ty);
    };

    const additions = [];
    for (const [side, sign, suffix] of [['right', -1, 'R'], ['left', 1, 'L']]) {
      const latMesh = buildSheetMesh(latGrid, sign);
      additions.push({
        id: 'lats',
        side,
        tissue: 'muscle',
        code: 'MS_LAT_' + suffix,
        name: (side === 'left' ? 'Left' : 'Right') + ' latissimus dorsi',
        cnName: (side === 'left' ? '左' : '右') + '背阔肌（含胸腰筋膜）',
        points: latMesh.points,
        faces: latMesh.faces
      });
      const raMesh = buildSheetMesh(raGrid, sign, eo ? rectusCeiling : null);
      additions.push({
        id: 'core',
        side,
        tissue: 'muscle',
        code: 'MS_RA_' + suffix,
        name: (side === 'left' ? 'Left' : 'Right') + ' rectus abdominis',
        cnName: (side === 'left' ? '左' : '右') + '腹直肌（含腱划）',
        points: raMesh.points,
        faces: raMesh.faces
      });
    }
    return additions;
  }

  // Anatomically calibrated myotendinous junction & aponeurosis blend factor [0..1] per vertex.
  function computeTendonBlend(canon, group, tissue, px, py, pz, along, across) {
    if (tissue === 'tendon') return 1.0;

    // 1. Sculpted & trunk aponeuroses
    if (canon === 'latissimus dorsi') {
      // Medial-inferior thoracolumbar fascia diamond (T7–S2 + posterior iliac crest) & humeral flat tendon
      const ax = Math.abs(px);
      const fasciaWidth = py < 5.05 ? mix(0.42, 0.24, smoothstep(4.42, 5.05, py))
        : mix(0.24, 0.07, smoothstep(5.05, 5.95, py));
      const fascia = 1 - smoothstep(fasciaWidth * 0.58, fasciaWidth + 0.09, ax);
      const humeral = smoothstep(0.66, 0.77, ax);
      return clamp(Math.max(fascia * 0.90, humeral * 0.88), 0, 1);
    }
    if (canon === 'rectus abdominis') {
      let groove = 0;
      for (const iy of [5.56, 5.22, 4.86]) {
        groove = Math.max(groove, Math.exp(-Math.pow((py - iy) / 0.038, 2)));
      }
      const ends = Math.max(1 - smoothstep(4.06, 4.24, py), smoothstep(5.74, 5.88, py));
      return clamp(Math.max(groove * 0.82, ends * 0.88), 0, 1);
    }
    if (canon === 'external oblique') {
      const ax = Math.abs(px);
      let blend = 0;
      if (pz > 0.18 && ax < 0.255) {
        // Anterior rectus sheath aponeurosis + linea semilunaris + 3 tendinous intersections
        const sheath = (1 - smoothstep(0.19, 0.255, ax)) * 0.36;
        const semilunaris = Math.exp(-Math.pow((ax - 0.222) / 0.024, 2)) * 0.58;
        let intersections = 0;
        if (ax < 0.215 && py > 4.65 && py < 5.75) {
          for (const iy of [5.56, 5.22, 4.86]) {
            intersections = Math.max(intersections, Math.exp(-Math.pow((py - iy) / 0.034, 2)) * (1 - smoothstep(0.16, 0.22, ax)));
          }
        }
        blend = Math.max(sheath, semilunaris, intersections * 0.66);
      }
      // Inguinal & iliac aponeurotic lower border
      const inguinal = (1 - smoothstep(3.98, 4.24, py)) * 0.78;
      return clamp(Math.max(blend, inguinal), 0, 1);
    }
    if (canon.includes('trapezius')) {
      // C6–T3 ovoid cervical-thoracic spinous aponeurosis (speculum rhomboideum)
      const ax = Math.abs(px);
      const dy = (py - 6.72) / 0.30;
      if (Math.abs(dy) < 1) {
        const halfW = 0.125 * Math.sqrt(Math.max(0, 1 - dy * dy));
        if (ax < halfW + 0.04) {
          return clamp((1 - smoothstep(halfW * 0.45, halfW + 0.04, ax)) * 0.82, 0, 1);
        }
      }
    }

    // 2. Upper-limb myotendinous junctions (shoulder, elbow, wrist & long hand tendons)
    if (group === 'biceps') {
      if (canon.includes('biceps brachii')) {
        return clamp(Math.max(1 - smoothstep(5.05, 5.34, py), smoothstep(6.42, 6.64, py) * 0.92), 0, 1);
      }
      if (canon === 'brachialis') return clamp((1 - smoothstep(4.98, 5.16, py)) * 0.85, 0, 1);
    }
    if (group === 'triceps' && canon.includes('triceps')) {
      return clamp(Math.max((1 - smoothstep(5.18, 5.52, py)) * 0.92, smoothstep(6.36, 6.50, py) * 0.82), 0, 1);
    }
    if (group === 'forearm' && canon !== 'pronator quadratus' && canon !== 'supinator' && !canon.includes('pronator teres')) {
      // Long wrist & finger tendons crossing the carpal region into the hand
      return clamp(Math.max(1 - smoothstep(4.06, 4.38, py), smoothstep(5.26, 5.48, py) * 0.45), 0, 1);
    }

    // 3. Lower-limb myotendinous junctions (quadriceps/patellar tendon, hamstring cords, Achilles junction, ankle/foot tendons)
    if (group === 'quadriceps') {
      const patellar = 1 - smoothstep(1.96, 2.26, py);
      const aiis = canon === 'rectus femoris' ? smoothstep(4.14, 4.34, py) * 0.88 : 0;
      const raphe = canon === 'rectus femoris' && py > 2.3 && py < 4.0
        ? Math.exp(-Math.pow(across / 0.13, 2)) * 0.34 * smoothstep(2.4, 3.2, py)
        : 0;
      return clamp(Math.max(patellar, aiis, raphe), 0, 1);
    }
    if (group === 'hamstrings') {
      const distalTop = canon === 'semitendinosus' ? 2.36 : 2.12;
      const distal = 1 - smoothstep(1.74, distalTop, py);
      const ischial = !canon.includes('short head') ? smoothstep(3.58, 3.80, py) * 0.85 : 0;
      return clamp(Math.max(distal, ischial), 0, 1);
    }
    if (canon === 'sartorius' || canon === 'gracilis') {
      return clamp(Math.max(1 - smoothstep(1.72, 2.04, py), smoothstep(4.15, 4.38, py) * 0.72), 0, 1);
    }
    if (group === 'calf') {
      if (canon === 'plantaris') return clamp(1 - smoothstep(1.72, 1.92, py), 0, 1);
      if (canon.includes('gastrocnemius')) return clamp((1 - smoothstep(0.66, 0.96, py)) * 0.92, 0, 1);
      if (canon === 'soleus') return clamp((1 - smoothstep(0.20, 0.56, py)) * 0.92, 0, 1);
    }
    if (group === 'shin') {
      // Long ankle & dorsal/plantar foot tendons below the malleoli
      return clamp(1 - smoothstep(0.02, 0.34, py), 0, 1);
    }

    // 4. Default subtle origin/insertion collagen taper on remaining skeletal muscles
    return smoothstep(0.84, 1.0, Math.abs(along)) * 0.42;
  }

  // Fast 3D spatial-hash inter-muscular sulcus & bone-contact Ambient Occlusion (~16 ms across full atlas).
  function computeMuscleOcclusion(model, muscleExtra) {
    const { points, ranges } = model;
    const cell = 0.032;
    const bins = new Map();
    const hash = (x, y, z) =>
      (Math.floor(x / cell) * 73856093) ^ (Math.floor(y / cell) * 19349663) ^ (Math.floor(z / cell) * 83492791);

    const occluders = ranges.filter(r => r.layer === 'muscle' || (r.layer === 'bone' && !r.isNerve));
    for (const r of occluders) {
      const tag = r.number;
      // Subsample every 3rd vertex (step = 18 floats) for fast lookup without missing muscle bellies.
      for (let i = r.pointStart; i < r.pointEnd; i += 18) {
        const k = hash(points[i], points[i + 1], points[i + 2]);
        let list = bins.get(k);
        if (!list) {
          list = [];
          bins.set(k, list);
        }
        if (list.length < 18) list.push(i, tag);
      }
    }

    const targets = ranges.filter(r => r.layer === 'muscle');
    for (const r of targets) {
      const canon = r.canon;
      const isEO = canon === 'external oblique';
      for (let i = r.pointStart; i < r.pointEnd; i += 6) {
        const px = points[i], py = points[i + 1], pz = points[i + 2];
        const nx = points[i + 3], ny = points[i + 4], nz = points[i + 5];
        const qx = px + nx * 0.018, qy = py + ny * 0.018, qz = pz + nz * 0.018;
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
                  if (facing > -0.10) occ = Math.max(occ, (1 - d / cell) * (0.52 + 0.48 * Math.max(0, facing)));
                } else if (facing > 0.34) {
                  occ = Math.max(occ, (1 - d / cell) * facing * 0.72);
                }
              }
            }
          }
        }
        // Reinforce anatomical abdominal sulci (linea semilunaris & tendinous intersections) on external oblique sheath.
        if (isEO && pz > 0.22) {
          const ax = Math.abs(px);
          occ = Math.max(occ, Math.exp(-Math.pow((ax - 0.222) / 0.022, 2)) * 0.42);
          if (ax < 0.215 && py > 4.65 && py < 5.75) {
            for (const iy of [5.56, 5.22, 4.86]) {
              occ = Math.max(occ, Math.exp(-Math.pow((py - iy) / 0.030, 2)) * 0.38);
            }
          }
        }
        const vIdx = i / 6;
        muscleExtra[vIdx * 2] = Math.min(0.48, occ * 0.50);
      }
    }
  }

  function prepare(model) {
    // 1. Re-group Teres Major into 'lats' and apply duplicate Chinese disambiguations.
    for (const r of model.ranges) {
      if (r.layer !== 'muscle') continue;
      if (DUPLICATE_CN_NAMES[r.code]) r.cnName = DUPLICATE_CN_NAMES[r.code];
      const canon = canonical(r.name || r.id);
      if (canon === 'teres major' && model.atlas) r.id = 'lats';
    }

    // 2. Append sculpted 3D Latissimus Dorsi (with Thoracolumbar Fascia) and deep Rectus Abdominis when using BodyParts3D atlas.
    if (model.atlas) {
      const additions = buildSculptedMuscles(model);
      const extraPoints = additions.reduce((s, p) => s + p.points.length, 0);
      const extraFaces = additions.reduce((s, p) => s + p.faces.length, 0);

      const oldPoints = model.points;
      const oldElements = model.elements;
      const oldIndices = model.indices;
      const oldMaterials = model.materials;

      const nextPoints = new Float32Array(oldPoints.length + extraPoints);
      nextPoints.set(oldPoints, 0);
      const nextElements = new Uint16Array(oldElements.length + extraFaces);
      nextElements.set(oldElements, 0);
      const nextIndices = new Uint32Array(oldIndices.length + extraFaces);
      nextIndices.set(oldIndices, 0);

      let pOffset = oldPoints.length;
      let fOffset = oldElements.length;
      for (const part of additions) {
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
          layer: 'muscle',
          id: part.id,
          side: part.side,
          tissue: part.tissue,
          code: part.code,
          name: part.name,
          cnName: part.cnName,
          sculpted: true,
          number: model.ranges.length,
          color: RICH_MUSCLE_PALETTE[3],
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
      if (oldMaterials) nextMaterials.set(oldMaterials, 0);
      model.materials = nextMaterials;
    }

    // 3. Compute multi-architecture fiber phase, belly fullness, superficial/deep tags, and myotendinous blend.
    const materials = model.materials || (model.materials = new Float32Array(model.points.length / 3));
    const muscleExtra = new Float32Array((model.points.length / 6) * 2);
    model.muscleExtra = muscleExtra;

    if (model.atlas) cleanMuscleMeshes(model);

    const muscleRanges = model.ranges.filter(r => r.layer === 'muscle' && (r.tissue === 'muscle' || r.tissue === 'tendon'));
    const byName = new Map();
    for (const r of muscleRanges) {
      const canon = canonical(r.name || r.id);
      r.canon = canon;
      r.isSuperficial = SUPERFICIAL_CANONICAL.has(canon);
      const key = r.id + ':' + canon + ':' + r.tissue;
      if (!byName.has(key)) byName.set(key, { canon, group: r.id, tissue: r.tissue, pieces: [] });
      byName.get(key).pieces.push(r);
    }

    const slots = [0, 3, 2, 1, 4, 6, 5];
    const used = new Map();
    const points = model.points;
    const sample = [0, 0, 0];

    for (const { canon, group, tissue, pieces: pair } of [...byName.values()].sort((a, b) => a.canon.localeCompare(b.canon))) {
      const [arch, frequency, strength] = classifyArchitecture(canon, group, tissue);
      const rep = pair.find(r => r.side === 'left') || pair[0];
      const axes = principalAxes(rep, points, canon, arch);
      let color = null;
      if (tissue === 'muscle') {
        const next = used.get(group) || 0;
        color = RICH_MUSCLE_PALETTE[ACCENT_INDEX[canon] ?? slots[next % slots.length]];
        used.set(group, next + 1);
      } else {
        color = [0.89, 0.80, 0.66];
      }

      for (const range of pair) {
        range.arch = arch;
        range.texture = strength;
        if (model.atlas) range.color = color;
        const mirror = range.side === 'right' ? -1 : 1;
        const center = range.min.map((v, i) => (v + range.max[i]) / 2);
        if (arch === 'fusiform' && range.pointEnd > range.pointStart) {
          // Center cross-sections on the muscle belly centroid so curved tendon hooks don't offset spindle meridians.
          let mx = 0, my = 0, mz = 0, cnt = 0;
          for (let i = range.pointStart; i < range.pointEnd; i += 6) {
            mx += points[i]; my += points[i + 1]; mz += points[i + 2]; cnt++;
          }
          center[0] = mx / cnt; center[1] = my / cnt; center[2] = mz / cnt;
        }
        const extent = [0.01, 0.01, 0.01];
        for (let i = range.pointStart; i < range.pointEnd; i += 6) {
          const x = (points[i] - center[0]) * mirror;
          const y = points[i + 1] - center[1];
          const z = points[i + 2] - center[2];
          for (let k = 0; k < 3; k++) {
            const a = axes[k];
            extent[k] = Math.max(extent[k], Math.abs(x * a[0] + y * a[1] + z * a[2]));
          }
        }
        // Keep the fiber frame (plus pre-scaled Float32 GPU axes) on the range for per-pixel fragment shading and zoom refinement.
        const scaleAxis = (a, ext) => new Float32Array([a[0] * mirror / ext, a[1] / ext, a[2] / ext]);
        range.fiber = {
          arch,
          archCode: ARCH_CODES[arch] || 1,
          frequency,
          freqPi: frequency * Math.PI,
          canon,
          group,
          tissue,
          center,
          uCenter: new Float32Array(center),
          uL: scaleAxis(axes[0], extent[0]),
          uW: scaleAxis(axes[1], extent[1]),
          uD: scaleAxis(axes[2], extent[2]),
          mirror,
          axes,
          extent,
          atlas: !!model.atlas
        };

        for (let p = range.pointStart; p < range.pointEnd; p += 6) {
          fiberSample(range, points[p], points[p + 1], points[p + 2], sample);
          const mIdx = p / 3;
          materials[mIdx] = sample[0];
          materials[mIdx + 1] = sample[1];
          muscleExtra[(p / 6) * 2 + 1] = sample[2];
        }
      }
    }

    // 4. Compute 3D inter-muscular sulcus & bone-contact ambient occlusion, then relax it over
    //    each mesh so the per-vertex estimate reads as soft grooves rather than blotches in close-up.
    if (model.atlas) {
      computeMuscleOcclusion(model, muscleExtra);
      relaxMuscleOcclusion(model, muscleExtra);
    }

    // 5. Very thin superficial sheets sit within a fraction of a millimetre of the muscles they
    //    cover; a small toward-camera depth bias keeps them from tearing in close-up.
    for (const r of muscleRanges) {
      const bias = SHEET_DEPTH_BIAS[r.canon];
      if (bias) r.depthBias = bias;
    }
  }

  // Thin envelope sheets that otherwise z-fight / interpenetrate their underlying muscles when zoomed.
  const SHEET_DEPTH_BIAS = {
    platysma: 0.0045,
    'iliotibial tract': 0.003,
    'abdominal part of pectoralis major': -0.0045
  };

  // Smooth |x| so pennate raphe lines stay crisp yet never fold into faceted chevrons.
  const softAbs = (x, k) => Math.sqrt(x * x + k * k) - k;

  // Evaluate fiber phase, belly fullness and myotendinous blend at any point of a prepared range.
  function fiberSample(range, px, py, pz, out) {
    const f = range.fiber;
    const x = (px - f.center[0]) * f.mirror;
    const y = py - f.center[1];
    const z = pz - f.center[2];
    const [l, w, d] = f.axes;
    const along = (x * l[0] + y * l[1] + z * l[2]) / f.extent[0];
    const across = (x * w[0] + y * w[1] + z * w[2]) / f.extent[1];
    const relief = (x * d[0] + y * d[1] + z * d[2]) / f.extent[2];
    const transverse = across + 0.17 * relief;
    const arch = f.arch;

    let track = transverse * (1 + 0.22 * along * along) + 0.07 * along * relief;
    if (arch === 'bipennate') track = softAbs(transverse, 0.045) + along * 0.52;
    else if (arch === 'multipennate') track = softAbs(Math.sin(transverse * 2.35 * Math.PI), 0.09) * 0.52 + along * 0.56;
    else if (arch === 'unipennate') track = transverse + along * 0.54 + 0.12 * along * along;
    else if (arch === 'convergent') track = transverse * (1 + along * 0.42) + 0.13 * along * along;
    else if (arch === 'flat') track = transverse + along * 0.68 + 0.05 * relief * along;
    else if (arch === 'parallel') track = transverse * 1.04 + 0.04 * relief;
    else if (arch === 'tendon') track = transverse * 1.15 + 0.03 * along;

    out[0] = track * f.frequency * Math.PI;
    out[1] = f.tissue === 'tendon' ? 0.35 : Math.max(0, 1 - along * along * 0.90);
    out[2] = f.atlas
      ? computeTendonBlend(f.canon, f.group, f.tissue, px, py, pz, along, across)
      : (f.tissue === 'tendon' ? 1.0 : smoothstep(0.84, 1.0, Math.abs(along)) * 0.38);
    return out;
  }

  // Two Laplacian passes over every muscle mesh (by shared triangle edges) to soften per-vertex AO noise.
  function relaxMuscleOcclusion(model, muscleExtra) {
    const { elements, ranges } = model;
    for (const r of ranges) {
      if (r.layer !== 'muscle') continue;
      const n = (r.pointEnd - r.pointStart) / 6;
      const base = r.pointStart / 6;
      const sum = new Float32Array(n);
      const weight = new Float32Array(n);
      for (let pass = 0; pass < 2; pass++) {
        for (let v = 0; v < n; v++) {
          sum[v] = muscleExtra[(base + v) * 2] * 2;
          weight[v] = 2;
        }
        for (let t = r.first; t < r.first + r.count; t += 3) {
          const a = elements[t], b = elements[t + 1], c = elements[t + 2];
          const oa = muscleExtra[(base + a) * 2], ob = muscleExtra[(base + b) * 2], oc = muscleExtra[(base + c) * 2];
          sum[a] += ob + oc; weight[a] += 2;
          sum[b] += oa + oc; weight[b] += 2;
          sum[c] += oa + ob; weight[c] += 2;
        }
        for (let v = 0; v < n; v++) muscleExtra[(base + v) * 2] = sum[v] / weight[v];
      }
    }
  }

  // Determine recruitment role ('agonist' | 'synergist' | 'antagonist' | '') when a training movement preset is active.
  function actionRole(range, actionKey) {
    const act = actionKey && TRAINING_ACTIONS[actionKey];
    if (!act || range.layer !== 'muscle') return '';
    if (act.agonistCodes?.includes(range.code) || act.agonists.includes(range.id)) return 'agonist';
    if (act.synergistCodes?.includes(range.code) || act.synergists.includes(range.id)) return 'synergist';
    if (act.antagonistCodes?.includes(range.code) || act.antagonists.includes(range.id)) return 'antagonist';
    return 'idle';
  }

  // Determine whether a superficial muscle should turn translucent to reveal a selected deep target or in manual deep mode.
  function shouldPeelSuperficial(range, state, selectedTarget) {
    if (range.layer !== 'muscle' || !range.isSuperficial) return false;
    if (state.muscleDepth === 'deep') return true;
    if (state.muscleAction || !state.active || state.mode === 'isolated') return false;
    // If a specific deep element is selected, peel overlying superficial muscles in the same or overlying group.
    if (selectedTarget && !selectedTarget.isSuperficial) {
      if (range.id === selectedTarget.id) return true;
      if (OVERLYING_GROUPS[selectedTarget.id]?.has(range.id)) return true;
    }
    // If a deep-only group (cuff, spine, deepHip, popliteus) is selected as a whole, peel its overlying superficial groups.
    if (!state.element && OVERLYING_GROUPS[state.active]?.has(range.id)) {
      return true;
    }
    return false;
  }

  // Compute per-range visual surface style (color, opacity, highlight) for muscle-layer rendering.
  function surfaceStyle(range, state, isSelectedFn, geometry) {
    // Background scaffolding bones rendered inside the muscle view: harmonize warm muted parchment so muscles stay primary.
    if (range.layer === 'bone') {
      const base = range.tissue === 'cartilage' ? [0.68, 0.75, 0.71]
        : range.tissue === 'enamel' ? [0.90, 0.87, 0.78]
        : [0.84, 0.77, 0.64];
      const tendonFocus = state.muscleDepth === 'tendon';
      const dimmed = (state.active || state.muscleAction) && !tendonFocus
        ? mixColor(base, [0.36, 0.34, 0.31], state.preview ? 0.18 : 0.42)
        : base;
      return { color: dimmed, opacity: 1, highlighted: false };
    }

    const selected = isSelectedFn(range, state) &&
      (!state.side || state.mode === 'whole' || range.side === state.side);
    const hovered = !selected && state.hoverCode && range.code === state.hoverCode;
    const selectedPiece = state.element ? geometry.ranges.find(r => r.code === state.element) : null;
    const peeled = !selected && shouldPeelSuperficial(range, state, selectedPiece);
    const opacity = peeled ? 0.19 : 1;

    let color = range.color;

    // 1. NSCA Training Movement Synergy mode
    if (state.muscleAction && TRAINING_ACTIONS[state.muscleAction]) {
      const role = actionRole(range, state.muscleAction);
      if (role === 'agonist') {
        color = range.tissue === 'tendon' ? [0.96, 0.82, 0.60] : mixColor(color, [0.98, 0.35, 0.21], 0.58);
      } else if (role === 'synergist') {
        color = range.tissue === 'tendon' ? [0.94, 0.86, 0.62] : mixColor(color, [0.95, 0.74, 0.25], 0.56);
      } else if (role === 'antagonist') {
        color = mixColor(color, [0.30, 0.72, 0.68], 0.62);
      } else {
        color = mixColor(color, [0.30, 0.25, 0.25], 0.64);
      }
      if (hovered) color = mixColor(color, [1.0, 0.92, 0.60], 0.26);
      return {
        color,
        opacity,
        highlighted: role === 'agonist' || selected
      };
    }

    // 2. Tendon & Attachment Study mode
    if (state.muscleDepth === 'tendon') {
      if (range.tissue === 'tendon') {
        color = [0.97, 0.89, 0.70];
      } else if (!selected) {
        color = mixColor(color, [0.54, 0.26, 0.24], 0.35);
      }
    }

    // 3. Active Selection & Context Dimming (high-clarity contrast in full-body & region modes)
    if (state.active) {
      if (selected) {
        if (state.mode !== 'isolated') {
          color = range.tissue === 'tendon'
            ? [1.0, 0.91, 0.62]
            : mixColor(color, [1.0, 0.72, 0.28], 0.46);
        }
      } else {
        color = mixColor(color, [0.33, 0.25, 0.25], state.preview ? 0.20 : (peeled ? 0.35 : 0.50));
      }
    }

    if (hovered) {
      color = mixColor(color, [1.0, 0.86, 0.48], 0.28);
    }

    return {
      color,
      opacity,
      highlighted: selected && state.mode !== 'isolated'
    };
  }

  function optimalAngle(id, piece) {
    if (piece) {
      const c = canonical(piece.name || '');
      if (c === 'subscapularis') return [-0.42, 0.05];
      if (c === 'tibialis posterior' || c === 'flexor digitorum longus' || c === 'flexor hallucis longus') {
        return [Math.PI - 0.34, 0.05];
      }
      if (c.includes('extensor') && piece.id === 'forearm') return [Math.PI - 0.56, 0.06];
      if (c.includes('rectus capitis posterior') || c.includes('obliquus capitis')) return [Math.PI - 0.20, 0.06];
      const base = GROUP_ANGLES[piece.id];
      if (base) {
        const sideSign = piece.side === 'right' ? 1 : piece.side === 'left' ? -1 : 1;
        const backView = Math.abs(base[0]) > 1.6;
        if (!backView && Math.abs(base[0]) > 0.35) return [Math.abs(base[0]) * -sideSign, base[1]];
        if (backView) return [Math.PI + (Math.PI - base[0]) * sideSign * -1, base[1]];
      }
    }
    return GROUP_ANGLES[id] || [-0.20, 0];
  }

  // Anterior & posterior full-body overview callout landmarks (automatically selected by camera orientation).
  const FRONT_OVERVIEW_MARKS = [
    { side: 'left', id: 'shoulder', text: '三角肌 · 肩外展/屈伸', at: [-0.84, 6.32, 0.06] },
    { side: 'right', id: 'chest', text: '胸大肌 · 水平内收', at: [0.32, 6.18, 0.36] },
    { side: 'left', id: 'biceps', text: '肱二头肌与肱肌 · 屈肘', at: [-0.98, 5.72, 0.14] },
    { side: 'right', id: 'serratus', text: '前锯肌 · 肩胛上回旋', at: [0.56, 5.82, 0.16] },
    { side: 'right', id: 'core', text: '腹直肌与腹外斜肌 · 核心', at: [0.22, 5.14, 0.48] },
    { side: 'left', id: 'forearm', text: '前臂屈伸肌群 · 腕握控制', at: [-1.18, 4.78, 0.10] },
    { side: 'right', id: 'quadriceps', text: '股四头肌 · 伸膝主力', at: [0.46, 3.12, 0.26] },
    { side: 'left', id: 'adductors', text: '大腿内收肌群 · 稳髋伸髋', at: [-0.22, 3.45, 0.10] },
    { side: 'right', id: 'shin', text: '胫骨前肌等 · 踝背屈', at: [0.42, 1.05, 0.10] }
  ];

  const BACK_OVERVIEW_MARKS = [
    { side: 'left', id: 'back', text: '斜方肌与菱形肌 · 肩胛后缩', at: [0.24, 6.56, -0.46] },
    { side: 'right', id: 'cuff', text: '冈下肌与小圆肌 · 肩袖外旋', at: [-0.56, 6.28, -0.36] },
    { side: 'left', id: 'lats', text: '背阔肌与胸腰筋膜 · 垂直/水平拉', at: [0.46, 5.60, -0.34] },
    { side: 'right', id: 'triceps', text: '肱三头肌 · 伸肘锁定', at: [-1.02, 5.76, -0.14] },
    { side: 'right', id: 'spine', text: '竖脊肌群 · 脊柱抗屈伸展', at: [-0.14, 5.06, -0.34] },
    { side: 'left', id: 'hip', text: '臀大肌与臀中肌 · 伸髋稳盆', at: [0.38, 4.24, -0.26] },
    { side: 'right', id: 'hamstrings', text: '腘绳肌 · 伸髋与屈膝', at: [-0.36, 3.06, -0.22] },
    { side: 'left', id: 'calf', text: '腓肠肌/比目鱼肌与跟腱 · 跖屈', at: [0.36, 1.32, -0.24] }
  ];

  const ROLE_COLORS = {
    agonist: '#ff8e6e',
    synergist: '#ffd66b',
    antagonist: '#7ce3d6'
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

  function paintCallouts(canvas, geometry, state, frame, elementNameFn, structureCopyFn) {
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
    const act = state.muscleAction && TRAINING_ACTIONS[state.muscleAction];

    if (act) {
      // 1. Movement Recruitment Callouts (Agonists / Synergists / Antagonists)
      for (const m of act.callouts) {
        const anchor = project(m.at);
        items.push({
          column: anchor[0] < w * 0.5 ? 'left' : 'right',
          text: m.text,
          color: ROLE_COLORS[m.role] || '#dff789',
          emphasis: m.role === 'agonist',
          anchor
        });
      }
    } else if (state.active) {
      // 2. Active Muscle Group: label distinct constituent muscles (preferring the side facing the camera)
      const preferSide = Math.sin(state.yaw) > 0.15 ? 'right' : 'left';
      const pieces = geometry.ranges.filter(r =>
        r.layer === 'muscle' && r.id === state.active && (!state.side || r.side === state.side)
      );
      const uniqueByCanon = new Map();
      for (const r of pieces) {
        const key = r.cnName ? r.cnName.replace(/^[左右]/, '') : (r.canon || r.name);
        const existing = uniqueByCanon.get(key);
        const isSelectedElem = state.element && r.code === state.element;
        if (!existing || isSelectedElem || (!state.element && r.side === preferSide)) {
          uniqueByCanon.set(key, r);
        }
      }
      const list = [...uniqueByCanon.values()]
        .sort((a, b) => (b.max[1] + b.min[1]) - (a.max[1] + a.min[1]))
        .slice(0, 8);

      list.forEach((r, idx) => {
        const center = r.min.map((lo, k) => (lo + r.max[k]) / 2);
        const anchor = project(center);
        const active = state.element ? r.code === state.element : idx === 0 && list.length === 1;
        const cleanLabel = elementNameFn(r).replace(/^[左右]/, '');
        items.push({
          column: anchor[0] < w * 0.5 ? 'left' : 'right',
          text: active && state.element ? elementNameFn(r) : cleanLabel,
          color: r.tissue === 'tendon' ? '#f5e4b8' : (r.isSuperficial ? '#ffd4b8' : '#9ee6d8'),
          emphasis: active,
          anchor
        });
      });
      if (!items.length) {
        const copy = structureCopyFn(state.active, 'muscle');
        if (copy) {
          items.push({
            column: 'right',
            text: copy[0],
            color: '#dff789',
            emphasis: true,
            anchor: [w * 0.55, h * 0.45, 0]
          });
        }
      }
    } else {
      // 3. Full-Body Overview: dynamically switch between front and back landmark callouts as user rotates
      const marks = cy >= -0.05 ? FRONT_OVERVIEW_MARKS : BACK_OVERVIEW_MARKS;
      for (const m of marks) {
        const anchor = project(m.at);
        items.push({
          column: anchor[0] < w * 0.5 ? 'left' : 'right',
          text: m.text,
          color: '#e3f0d8',
          emphasis: false,
          anchor
        });
      }
    }

    ctx.font = '600 11px -apple-system, "PingFang SC", "Noto Sans SC", system-ui, sans-serif';
    const topSafe = 80, bottomSafe = h - 54;
    for (const column of ['left', 'right']) {
      const group = items
        .filter(it => {
          const [ax, ay] = it.anchor;
          return it.column === column && ay >= 18 && ay <= h - 18 && ax >= 10 && ax <= w - 10;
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
          ? Math.max(10, Math.min(ax - padW - 16, w * 0.23 - padW / 2))
          : Math.min(w - padW - 10, Math.max(ax + 16, w * 0.77 - padW / 2));
        const edgeX = column === 'left' ? marginX + padW : marginX;
        const elbowX = column === 'left' ? edgeX + 9 : edgeX - 9;

        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(elbowX, it.boxY);
        ctx.lineTo(edgeX, it.boxY);
        ctx.strokeStyle = it.emphasis ? '#dff789' : it.color;
        ctx.globalAlpha = it.emphasis ? 0.95 : 0.66;
        ctx.lineWidth = it.emphasis ? 1.6 : 1.15;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(ax, ay, it.emphasis ? 3.2 : 2.3, 0, Math.PI * 2);
        ctx.fillStyle = it.emphasis ? '#dff789' : it.color;
        ctx.globalAlpha = 0.95;
        ctx.fill();

        const top = it.boxY - padH / 2;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(marginX, top, padW, padH, 10);
        else ctx.rect(marginX, top, padW, padH);
        ctx.globalAlpha = 1;
        ctx.fillStyle = it.emphasis ? 'rgba(44, 58, 20, 0.93)' : 'rgba(10, 26, 22, 0.85)';
        ctx.fill();
        ctx.strokeStyle = it.emphasis ? '#dff789' : it.color;
        ctx.globalAlpha = it.emphasis ? 1 : 0.66;
        ctx.lineWidth = it.emphasis ? 1.45 : 1;
        ctx.stroke();

        ctx.globalAlpha = 1;
        ctx.fillStyle = it.emphasis ? '#f5fdd8' : it.color;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(it.text, marginX + padW / 2, it.boxY + 0.5);
      }
    }
    ctx.globalAlpha = 1;
  }

  function mount(root, geometry, state, callbacks) {
    const {
      draw, framing, choose, animateTo, elementName,
      structureCopy, refreshParts, updateDetails, showElements
    } = callbacks;
    const stage = root.querySelector('.na-stage');
    const panel = root.querySelector('.na-panel');
    const partsHost = root.querySelector('.na-parts');
    const detailBox = root.querySelector('.na-detail');
    const compact = root.classList.contains('nsca-anatomy--compact');

    // 1. Stage 2D callout canvas, legend badge, and live hover indicator pill
    const marks = document.createElement('canvas');
    marks.className = 'na-flow na-muscle-marks';
    marks.hidden = true;
    marks.setAttribute('aria-hidden', 'true');
    stage.querySelector('.na-canvas').after(marks);

    const legend = document.createElement('div');
    legend.className = 'muscle-legend';
    legend.hidden = true;
    legend.setAttribute('aria-hidden', 'true');
    marks.after(legend);

    const hoverBadge = document.createElement('div');
    hoverBadge.className = 'muscle-hover-pill';
    hoverBadge.hidden = true;
    hoverBadge.setAttribute('aria-hidden', 'true');
    legend.after(hoverBadge);

    // 2. Compact metadata chips inside .na-detail (architecture, layer depth, crossed joints)
    const metaRow = document.createElement('div');
    metaRow.className = 'na-muscle-meta';
    metaRow.hidden = true;
    detailBox.querySelector('[data-na-description]').after(metaRow);

    // 3. Body-region filter bar right above .na-parts so 23 muscle groups are organized & fit viewport cleanly
    const filterBar = document.createElement('div');
    filterBar.className = 'na-region-tabs';
    filterBar.setAttribute('role', 'group');
    filterBar.setAttribute('aria-label', '按身体分区筛选肌群');
    filterBar.innerHTML = REGION_FILTERS.map(f =>
      `<button type="button" data-muscle-region="${f.key}">${f.label}</button>`
    ).join('');
    panel.insertBefore(filterBar, partsHost);

    // 4. Interactive Muscle Study & NSCA Movement Synergy Deck below .na-stage
    const deck = document.createElement('section');
    deck.className = 'muscle-deck';
    deck.hidden = true;
    deck.setAttribute('aria-label', '肌肉层次与训练动作募集');
    stage.after(deck);

    deck.innerHTML = `
      <div class="muscle-controls">
        <div class="muscle-depth-modes" role="group" aria-label="肌肉解剖层次">
          <button type="button" data-muscle-depth="surface">表浅与全身</button>
          <button type="button" data-muscle-depth="deep">深层透视</button>
          <button type="button" data-muscle-depth="tendon">肌腱与附着</button>
        </div>
        <div class="muscle-toggles" role="group" aria-label="舞台标注">
          <button type="button" class="muscle-toggle" data-muscle-labels aria-pressed="true">标注</button>
        </div>
      </div>
      <div class="muscle-actions" role="group" aria-label="NSCA 经典动作肌群募集对照">
        <button type="button" data-muscle-action="">自由点选</button>
        ${Object.entries(TRAINING_ACTIONS).map(([k, v]) =>
          `<button type="button" data-muscle-action="${k}">${v.name}</button>`
        ).join('')}
      </div>
      <div class="muscle-cards">
        <div class="muscle-card">
          <span class="muscle-card-eyebrow" data-anatomy-tag></span>
          <p data-anatomy-copy></p>
        </div>
        <div class="muscle-card">
          <span class="muscle-card-eyebrow" data-coaching-tag></span>
          <p data-coaching-copy></p>
        </div>
      </div>`;

    let annotate = !compact;
    state.muscleDepth ??= 'surface';
    state.muscleAction ??= '';
    state.muscleRegion ??= 'all';
    state.hoverCode ??= '';

    const depthBtns = [...deck.querySelectorAll('[data-muscle-depth]')];
    const actionBtns = [...deck.querySelectorAll('[data-muscle-action]')];
    const regionBtns = [...filterBar.querySelectorAll('[data-muscle-region]')];
    const labelBtn = deck.querySelector('[data-muscle-labels]');
    const anatTag = deck.querySelector('[data-anatomy-tag]');
    const anatCopy = deck.querySelector('[data-anatomy-copy]');
    const coachTag = deck.querySelector('[data-coaching-tag]');
    const coachCopy = deck.querySelector('[data-coaching-copy]');
    const cards = deck.querySelector('.muscle-cards');
    if (!compact) detailBox.querySelector('.na-related').before(cards);

    depthBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        state.muscleDepth = btn.dataset.muscleDepth;
        draw();
      });
    });

    labelBtn.addEventListener('click', () => {
      annotate = !annotate;
      labelBtn.setAttribute('aria-pressed', String(annotate));
      draw();
    });

    function selectAction(key) {
      state.muscleAction = key;
      state.active = '';
      state.element = '';
      state.side = '';
      state.mode = 'whole';
      if (!compact) {
        panel.scrollTop = 0;
        if (state.muscleRegion !== 'all') {
          state.muscleRegion = 'all';
          refreshParts();
        }
      }
      showElements();
      updateDetails();
      if (key) {
        const act = TRAINING_ACTIONS[key];
        state.zoom = 1;
        animateTo(act.yaw, act.pitch);
      } else {
        draw();
      }
    }

    actionBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.muscleAction;
        selectAction(state.muscleAction === key ? '' : key);
      });
    });

    filterBar.addEventListener('click', event => {
      const btn = event.target.closest('[data-muscle-region]');
      if (!btn) return;
      state.muscleRegion = btn.dataset.muscleRegion;
      refreshParts();
      updateOverlay();
    });

    function filterGroups(allIds) {
      const entry = REGION_FILTERS.find(f => f.key === state.muscleRegion);
      const ids = entry?.groups ? allIds.filter(id => entry.groups.includes(id)) : allIds;
      const act = TRAINING_ACTIONS[state.muscleAction];
      if (compact || !act) return ids;
      const priority = [...act.agonists, ...act.synergists, ...act.antagonists];
      return [...new Set([...priority.filter(id => ids.includes(id)), ...ids])];
    }

    function ensureRegionIncludes(id) {
      if (!id || state.muscleRegion === 'all') return false;
      const entry = REGION_FILTERS.find(f => f.key === state.muscleRegion);
      if (entry?.groups && !entry.groups.includes(id)) {
        state.muscleRegion = 'all';
        return true;
      }
      return false;
    }

    function setHover(piece) {
      const nextCode = piece && piece.layer === 'muscle' ? (piece.code || '') : '';
      if (nextCode === state.hoverCode) return;
      state.hoverCode = nextCode;
      if (piece && piece.layer === 'muscle') {
        const role = state.muscleAction ? actionRole(piece, state.muscleAction) : '';
        const roleLabel = role === 'agonist' ? ' · 原动肌' : role === 'synergist' ? ' · 协同/稳定肌'
          : role === 'antagonist' ? ' · 拮抗配对' : (piece.isSuperficial ? ' · 浅层' : ' · 深层');
        hoverBadge.textContent = elementName(piece) + roleLabel;
        hoverBadge.hidden = false;
      } else {
        hoverBadge.hidden = true;
      }
      draw();
    }

    function updateOverlay() {
      const active = state.layer === 'muscle';
      root.classList.toggle('na-muscle', active);
      deck.hidden = !active;
      filterBar.hidden = !active;
      if (!active) {
        marks.hidden = true;
        legend.hidden = true;
        hoverBadge.hidden = true;
        metaRow.hidden = true;
        return;
      }

      depthBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.muscleDepth === state.muscleDepth)));
      actionBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.muscleAction === state.muscleAction)));
      regionBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.muscleRegion === state.muscleRegion)));
      labelBtn.setAttribute('aria-pressed', String(annotate));

      const selectedPiece = state.element ? geometry.ranges.find(r => r.code === state.element) : null;
      const anyAutoPeel = !state.muscleAction && state.active && state.mode !== 'isolated' &&
        ((selectedPiece && !selectedPiece.isSuperficial) || (!state.element && !!OVERLYING_GROUPS[state.active]));
      const act = state.muscleAction && TRAINING_ACTIONS[state.muscleAction];

      // Update stage legend pill & top caption
      if (act) {
        legend.innerHTML = `
          <span data-role="agonist"><i></i>原动肌</span>
          <span data-role="synergist"><i></i>协同 / 稳定肌</span>
          ${act.antagonists.length || act.antagonistCodes?.length ? '<span data-role="antagonist"><i></i>拮抗配对</span>' : ''}`;
        legend.hidden = false;
        stage.querySelector('.na-caption').lastChild.textContent = `动作募集 · ${act.name}`;
      } else {
        const peelOn = state.muscleDepth === 'deep' || anyAutoPeel;
        legend.innerHTML = `
          <span data-tone="belly"><i></i>肌腹与肌束</span>
          <span data-tone="tendon"><i></i>肌腱 / 腱膜</span>
          ${peelOn ? '<span data-tone="peel"><i></i>浅层半透明透视</span>' : ''}`;
        legend.hidden = false;
        stage.querySelector('.na-caption').lastChild.textContent = selectedPiece
          ? elementName(selectedPiece)
          : state.muscleDepth === 'deep' ? '深层肌群透视'
          : state.muscleDepth === 'tendon' ? '肌腱、腱膜与骨附着'
          : (state.active && structureCopy(state.active, 'muscle')?.[0]) || '骨骼肌与肌腱图谱';
      }

      marks.hidden = !annotate;
      if (annotate && marks.clientHeight) {
        paintCallouts(marks, geometry, state, framing(state, marks.clientWidth / marks.clientHeight), elementName, structureCopy);
      }
    }

    // Update the reading pane only on selection changes, never during camera redraws.
    function updateStudy() {
      cards.hidden = state.layer !== 'muscle';
      if (cards.hidden) {
        metaRow.hidden = true;
        return;
      }
      const selectedPiece = state.element ? geometry.ranges.find(r => r.code === state.element) : null;
      const act = TRAINING_ACTIONS[state.muscleAction];
      const info = GROUP_DETAILS[state.active];
      // In the workspace the main description already contains the movement chain
      // or the selected muscle's individual anatomy.
      if (!compact) {
        cards.hidden = !act && !info;
        anatTag.parentElement.hidden = !!act && !info;
      }
      if (info) {
        const archText = selectedPiece?.tissue === 'tendon' ? '致密规则胶原纤维束' : info.arch;
        const depthText = selectedPiece
          ? (selectedPiece.tissue === 'tendon' ? '肌腱 / 腱膜' : selectedPiece.isSuperficial ? '浅层骨骼肌' : '深层骨骼肌')
          : info.depth;
        let roleChip = '';
        if (act) {
          const role = actionRole(selectedPiece || { layer: 'muscle', id: state.active }, state.muscleAction);
          const roleName = role === 'agonist' ? '原动肌' : role === 'synergist' ? '协同 / 稳定肌'
            : role === 'antagonist' ? '拮抗配对' : '非主要募集';
          roleChip = `<span><b>${act.name}</b>${roleName}</span>`;
        }
        metaRow.innerHTML = `${roleChip}<span><b>构筑</b>${archText}</span><span><b>层次</b>${depthText}</span><span><b>跨越</b>${info.joints}</span>`;
        metaRow.hidden = false;
      } else if (act && compact) {
        metaRow.innerHTML = `<span><b>模式</b>${act.badge}</span><span><b>图例</b>红=原动 · 金=协同/稳定 · 青=拮抗</span>`;
        metaRow.hidden = false;
      } else {
        metaRow.hidden = true;
      }

      if (act) {
        anatTag.textContent = compact ? `${act.name} · ${act.badge}` : act.name;
        anatCopy.textContent = compact || info ? act.chain : '';
        coachTag.textContent = compact ? 'NSCA 生物力学与执教提示' : '执教要点';
        coachCopy.textContent = act.coaching;
      } else if (info) {
        const elemNote = compact && selectedPiece && ELEMENT_NOTES[selectedPiece.canon];
        anatTag.textContent = elemNote
          ? `起止与特征 · ${elemNote[0]}`
          : `起止点与功能 · ${info.joints}`;
        anatCopy.textContent = elemNote
          ? `${elemNote[1]}（组起止：起自${info.origin}；止于${info.insertion}。）`
          : `起点：${info.origin}。止点：${info.insertion}。功能：${info.action}`;
        coachTag.textContent = compact ? 'NSCA 训练应用与执教要点' : '训练应用';
        coachCopy.textContent = info.coaching;
      } else if (compact) {
        anatTag.textContent = '骨骼肌构筑与起止传力';
        anatCopy.textContent = '全图谱涵盖 23 组全身骨骼肌与致密胶原肌腱/腱膜。切换「深层透视」可半透明剥离浅层大肌并直接点选肩袖、菱形肌、竖脊肌、腹直肌、梨状肌、股中间肌与比目鱼肌。';
        coachTag.textContent = 'NSCA 经典动作募集对照';
        coachCopy.textContent = '点击上方深蹲、硬拉、卧推、推举、引体、划船或冲刺跳跃，可在三维人体上直观区分原动肌（珊瑚红）、协同/稳定肌（琥珀金）与拮抗配对肌（青绿）。';
      }
    }

    return {
      updateOverlay,
      updateStudy,
      selectAction,
      filterGroups,
      groupRole(id) {
        return actionRole({ layer: 'muscle', id }, state.muscleAction);
      },
      ensureRegionIncludes,
      setHover,
      actionSummary() {
        const act = state.layer === 'muscle' && state.muscleAction && TRAINING_ACTIONS[state.muscleAction];
        if (!act) return null;
        return {
          label: compact ? '肌肉 · 动作募集对照' : '动作募集 · ' + act.badge,
          title: act.name,
          description: act.chain
        };
      },
      elementNote(range) {
        if (!range || range.layer !== 'muscle') return null;
        return ELEMENT_NOTES[range.canon] || null;
      },
      hasTranslucentPass(visibleRanges) {
        if (state.layer !== 'muscle') return false;
        const selectedPiece = state.element ? geometry.ranges.find(r => r.code === state.element) : null;
        return visibleRanges.some(r => {
          const sel = r.id === state.active && (!state.element || r.code === state.element) &&
            (!state.side || state.mode === 'whole' || r.side === state.side);
          return !sel && shouldPeelSuperficial(r, state, selectedPiece);
        });
      },
      dispose() {
        marks.remove();
        legend.remove();
        hoverBadge.remove();
        metaRow.remove();
        filterBar.remove();
        deck.remove();
      }
    };
  }

  window.NSCAMuscles = {
    prepare,
    fiberSample,
    mount,
    surfaceStyle,
    optimalAngle,
    GROUP_DETAILS,
    ELEMENT_NOTES,
    TRAINING_ACTIONS,
    REGION_FILTERS
  };
})();
