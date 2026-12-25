(() => {
  "use strict";

  const structures = {
    hand: ["腕骨、掌骨与指骨", "先找到拇指侧的舟骨，再沿掌骨向指尖追踪指骨。握持杠铃时，腕部把来自手掌的负荷传到前臂。"],
    intrinsicHand: ["手内在肌", "观察拇指根部的鱼际与小指根部的小鱼际。手内在肌参与手指的精细控制和拇指对掌。"],
    intrinsicFoot: ["足内在肌", "从足底观察趾间与跖骨周围的小肌肉。它们参与足趾控制，并与其他结构共同支持足弓。"],
    adductors: ["大腿内侧 · 内收肌群", "从骨盆下方向股骨内侧追踪内收肌。它们参与髋内收，大收肌后部还协助伸髋。"],
    sartorius: ["大腿前侧 · 缝匠肌", "从髂前上棘沿大腿前方斜向内下追踪至胫骨近端。缝匠肌跨髋与膝，参与屈髋和屈膝。"],
    deepHip: ["髋周肌与髂胫束", "髂腰肌从躯干或髂窝走向股骨小转子，参与屈髋。阔筋膜张肌位于髋外侧，连接髂胫束。"],
    popliteus: ["膝后侧 · 腘肌", "腘肌位于膝后方深层，跨过膝关节后侧。隔离后可观察其短而斜的走向。"],
    serratus: ["胸廓侧面 · 前锯肌", "从侧面找出附着在多根肋骨上的锯齿状肌束。前锯肌参与肩胛骨前伸与上回旋。"],
    cuff: ["肩袖肌群", "冈上肌、冈下肌、小圆肌和肩胛下肌包绕肩关节。观察其中一块，再转动模型查看它与肱骨头的位置关系。"],
    coronary: ["冠状动脉", "从主动脉根部向心肌表面追踪分支。前室间支沿前室间沟向心尖走行，为心肌提供含氧血。"],
    cardiacVeins: ["心静脉与冠状窦", "转到后侧辨认冠状窦。多数心静脉经冠状窦把心肌的静脉血送回右心房。"],
    neck: ["头颈部", "头颈部支持头部并控制转头与屈伸。动作示范时，可观察颈椎是否跟随胸椎保持稳定。"],
    shoulder: ["肩部 · 三角肌", "三角肌前束参与肩屈曲，侧束参与外展，后束参与伸展和水平外展。肩外展时，留意肩胛骨是否随肱骨协调转动。"],
    chest: ["胸部 · 胸大肌", "胸大肌参与肩关节水平内收和内旋。卧推推起时，上臂向身体中线移动，胸大肌随之缩短。"],
    biceps: ["上臂前侧 · 肱二头肌", "肱二头肌屈肘并协助前臂旋后。比较正手与反手弯举时，先辨认前臂的位置。"],
    triceps: ["上臂后侧 · 肱三头肌", "肱三头肌负责伸肘，长头还跨过肩关节。推类动作可同时观察肩关节与肘关节的变化。"],
    forearm: ["前臂肌群", "前臂屈肌群和伸肌群控制腕与手指。握持动作中，腕伸肌也参与稳定手腕。"],
    core: ["腹壁 · 腹直肌、腹外斜肌与腹白线", "腹外斜肌位于腹壁外侧并向内移行为腹直肌鞘前层，单侧收缩使躯干向对侧旋转；鞘内为含横行腱划的腹直肌，腹壁正中为腹白线。"],
    back: ["上背 · 斜方肌与肩胛周围肌", "沿项背正中向锁骨、肩峰与肩胛冈追踪斜方肌上、中、下三束。大、小菱形肌与肩胛提肌位于其深面，协同控制肩胛骨后缩与回旋。"],
    lats: ["阔背 · 背阔肌与大圆肌", "背阔肌借宽阔的胸腰筋膜起自下胸腰椎、骶骨与髂嵴，向外上方扭转伴大圆肌止于肱骨结节间沟，是引体向上、下拉与划船的核心原动肌。"],
    spine: ["脊柱与竖脊肌", "脊柱分为颈、胸、腰、骶和尾段。竖脊肌参与伸展和抗屈，协助控制髋铰链动作中的躯干姿势。"],
    cervical: ["颈椎 (C1–C7)", "7 块颈椎构成向前凸的颈曲。C1 寰椎与 C2 枢椎协同完成点头与转头，C7 棘突长称隆椎。椎间孔穿出 8 对颈神经（C1–C8），组成颈丛（含膈神经）与臂丛。"],
    thoracic: ["胸椎 (T1–T12)", "12 块胸椎构成向后凸的胸曲，借肋椎关节连接 12 对肋骨围成胸廓。关节面利于水平面旋转；下方穿出 12 对胸神经（肋间神经与肋下神经）支配胸腹壁。"],
    lumbar: ["腰椎 (L1–L5)", "5 块腰椎椎体粗大，构成向前凸的腰曲以承担躯干与外加负重。成人脊髓在 L1–L2 终于脊髓圆锥，其下为马尾；5 对腰神经参与腰丛（股神经、闭孔神经）与腰骶干。"],
    sacrum: ["骶骨与尾骨", "5 块骶椎融合为骶骨，借骶髂关节将脊柱负荷传至骨盆与下肢，下接尾骨。L4–S4 组成骶丛，经坐骨大孔发出坐骨神经（分胫神经与腓总神经）支配下肢后侧与小腿足部。"],
    spinalNerves: ["脊髓与脊神经 (31 对)", "椎管内的脊髓与马尾自上而下发出颈 8、胸 12、腰 5、骶 5、尾 1 共 31 对脊神经。可开启「透视椎管」观察颈膨大、腰骶膨大、脊髓圆锥（L1–L2）及全身神经丛走向。"],
    hip: ["臀部 · 臀大肌与臀中肌", "臀大肌参与髋伸展。臀中肌参与髋外展并稳定单腿支撑时的骨盆。可从背面观察臀肌与股骨近端的关系。"],
    quadriceps: ["大腿前侧 · 股四头肌", "股四头肌伸膝。股直肌还跨过髋关节并参与屈髋。深蹲下落时，股四头肌参与控制膝屈曲。"],
    hamstrings: ["大腿后侧 · 腘绳肌", "腘绳肌参与屈膝，多数还跨过髋关节并参与伸髋。股二头肌短头只跨过膝关节。"],
    knee: ["膝关节与髌骨", "膝关节主要完成屈曲和伸展。髌骨位于膝前方，为股四头肌伸膝提供更有利的力臂。"],
    calf: ["小腿后侧 · 腓肠肌与比目鱼肌", "两者都参与跖屈。腓肠肌同时跨膝关节，屈膝与伸膝提踵时，它的长度不同。"],
    shin: ["小腿肌群 · 胫骨前肌等", "胫骨前肌参与踝背屈，可从脚尖上抬时观察小腿前侧肌群的活动。"],
    foot: ["跗骨、跖骨与趾骨", "从后足的跟骨和距骨向前追踪跖骨、趾骨。足骨与周围软组织共同承担支撑和传力。"],
    skull: ["颅骨", "颅骨保护脑组织，下颌骨与颞骨构成颞下颌关节。颈椎连接头部与躯干。"],
    scapula: ["肩带 · 肩胛骨与锁骨", "肩胛骨关节盂与肱骨头形成盂肱关节。锁骨支撑肩带，使上肢与躯干连接。"],
    ribs: ["胸廓 · 肋骨与胸骨", "胸廓保护心脏和肺。呼吸时肋骨运动，协助改变胸腔容积。"],
    humerus: ["肱骨", "肱骨近端参与构成肩关节，远端参与构成肘关节。肱骨的位置可以帮助辨认肩关节运动。"],
    radius: ["前臂 · 桡骨与尺骨", "解剖学姿势下，桡骨位于拇指侧，尺骨位于小指侧。前臂旋前时，桡骨会跨过尺骨。"],
    pelvis: ["骨盆", "骨盆连接脊柱与下肢。髋臼与股骨头构成髋关节，左右髋骨在前方借耻骨联合连接。"],
    femur: ["股骨", "股骨近端参与构成髋关节，远端参与构成膝关节。髋伸展时，股骨可相对骨盆向后转动。"],
    tibia: ["小腿 · 胫骨与腓骨", "胫骨承担小腿主要的轴向负荷，腓骨参与踝外侧的结构稳定。"],
    heart: ["心脏 · 心室", "右心室把血液泵向肺循环，左心室把血液泵入主动脉。解剖图中的左右以人体自身方向为准。"],
    atria: ["心脏 · 心房", "右心房接收体循环回流，左心房接收肺静脉回流。心房收缩可进一步充盈心室。"],
    aorta: ["主动脉", "主动脉把左心室射出的血液送往体循环。每分钟心输出量等于心率乘以每搏量。"],
    pulmonary: ["肺动脉干", "肺动脉干由右心室发出，分为左、右肺动脉，将血液送往肺进行气体交换。"],
    caval: ["腔静脉", "上腔静脉和下腔静脉将体循环回流的血液带入右心房。"]
  };

  const boneStructures = {
    spine: ["脊柱总览", "成人脊柱由颈椎 7、胸椎 12、腰椎 5、骶骨 1、尾骨 1 及 23 个椎间盘连结而成，借颈、胸、腰、骶四个生理弯曲缓冲负荷，椎管与椎间孔容纳脊髓并穿出 31 对脊神经。"]
  };
  const structureCopy = (id, layer) => (layer === "bone" && boneStructures[id]) || structures[id];

  const layerNames = { muscle: "肌肉", bone: "骨骼", cardiac: "心脏" };
  const preferred = {
    shoulder: "muscle", elbow: "muscle", hip: "muscle", knee: "bone",
    spine: "bone", cervical: "bone", thoracic: "bone", lumbar: "bone",
    sacrum: "bone", spinalNerves: "bone", ankle: "bone", heart: "cardiac", chest: "muscle", lats: "muscle"
  };
  const focusAliases = {
    muscle: "shoulder", muscles: "shoulder", bone: "spine", skeletal: "spine", skeleton: "spine",
    cervical: "cervical", thoracic: "thoracic", lumbar: "lumbar", sacrum: "sacrum", sacral: "sacrum",
    nerve: "spinalNerves", nerves: "spinalNerves", spinalnerves: "spinalNerves", "spinal-nerves": "spinalNerves",
    circulation: "heart", cardiovascular: "heart", cardiac: "heart", respiration: "ribs",
    elbow: "biceps", ankle: "tibia", pelvis: "pelvis", dorsiflexion: "shin",
    glutes: "hip", trunk: "core", core: "core", shoulder: "shoulder", lats: "lats", latissimus: "lats"
  };

  const palette = {
    skin: [0.59, 0.31, 0.23], muscle: [0.78, 0.35, 0.27],
    terra: [0.68, 0.28, 0.23], clay: [0.86, 0.43, 0.32], dark: [0.48, 0.19, 0.17],
    tendon: [0.80, 0.57, 0.43], umber: [0.37, 0.18, 0.14], bone: [0.90, 0.82, 0.64],
    joint: [0.75, 0.63, 0.47], side: [0.70, 0.60, 0.45], deep: [0.24, 0.31, 0.25],
    artery: [0.81, 0.33, 0.25], vein: [0.34, 0.53, 0.59], red: [0.69, 0.24, 0.22],
    nerve: [0.98, 0.84, 0.40]
  };
  const layerParts = {
    muscle: ["neck", "shoulder", "chest", "biceps", "triceps", "forearm", "core", "back", "spine", "hip", "quadriceps", "hamstrings", "knee", "calf", "shin", "foot"],
    bone: ["spine", "cervical", "thoracic", "lumbar", "sacrum", "spinalNerves", "skull", "ribs", "scapula", "humerus", "radius", "pelvis", "femur", "knee", "tibia", "foot"],
    cardiac: ["heart", "atria", "aorta", "pulmonary", "caval"]
  };

  const add = (a, b) => a.map((value, axis) => value + b[axis]);
  const minus = (a, b) => a.map((value, axis) => value - b[axis]);
  const multiply = (a, factor) => a.map(value => value * factor);
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const normalize = a => multiply(a, 1 / (Math.hypot(...a) || 1));

  function meshBuilder() {
    const vertices = [];
    const points = [];
    const indices = [];
    const ranges = [];
    const sides = 15;

    function path(layer, id, tone, nodes, hint = [0, 0, 1], detail = sides) {
      const tangent = nodes.map((node, index) => normalize(
        minus(nodes[Math.min(index + 1, nodes.length - 1)].slice(0, 3), nodes[Math.max(index - 1, 0)].slice(0, 3))
      ));
      const rings = nodes.map(([x, y, z, width, depth], index) => {
        let axis = cross(tangent[index], hint);
        if (Math.hypot(...axis) < 0.02) axis = cross(tangent[index], [0, 1, 0]);
        axis = normalize(axis);
        const second = normalize(cross(axis, tangent[index]));
        return Array.from({ length: detail }, (_, side) => {
          const theta = side / detail * Math.PI * 2;
          return add([x, y, z], add(multiply(axis, Math.cos(theta) * width), multiply(second, Math.sin(theta) * depth)));
        });
      });
      const normals = rings.map((ring, index) => ring.map((_, side) => normalize(cross(
        minus(rings[Math.min(index + 1, rings.length - 1)][side], rings[Math.max(index - 1, 0)][side]),
        minus(ring[(side + 1) % detail], ring[(side + detail - 1) % detail])
      ))));
      const first = vertices.length / 6;
      const pointStart = points.length;
      rings.forEach((ring, index) => ring.forEach((point, side) => {
        points.push(...point, ...normals[index][side]);
      }));
      const vertex = (r, s) => {
        vertices.push(...rings[r][s], ...normals[r][s]);
        indices.push(pointStart + (r * detail + s) * 6);
      };
      for (let ring = 0; ring < rings.length - 1; ring += 1) {
        for (let side = 0; side < detail; side += 1) {
          const next = (side + 1) % detail;
          vertex(ring, side); vertex(ring + 1, side); vertex(ring, next);
          vertex(ring, next); vertex(ring + 1, side); vertex(ring + 1, next);
        }
      }
      ranges.push({ layer, id, tissue: layer === "muscle" && ["muscle", "terra", "clay", "dark"].includes(tone) ? "muscle" : tone,
        color: palette[tone], first, count: vertices.length / 6 - first, pointStart, pointEnd: points.length });
    }

    function oval(layer, id, tone, center, radius, tilt = [0, 1, 0]) {
      const nodes = Array.from({ length: 13 }, (_, index) => {
        const angle = Math.PI * (index / 12 - 0.5);
        const point = add(center, multiply(tilt, radius[1] * Math.sin(angle)));
        return [...point, radius[0] * Math.max(0.008, Math.cos(angle)), radius[2] * Math.max(0.008, Math.cos(angle))];
      });
      path(layer, id, tone, nodes);
    }

    function strand(layer, id, tone, nodes, widths, depths = widths) {
      path(layer, id, tone, nodes.map((point, i) => [...point, widths[i], depths[i]]));
    }

    function bones(layer, id, tone, start, end, radius, breadth = radius * 1.55) {
      const nodes = [0, 0.06, 0.15, 0.29, 0.53, 0.74, 0.89, 0.95, 1].map(t => add(start, multiply(minus(end, start), t)));
      strand(layer, id, tone, nodes, [0.014, breadth, breadth, radius, radius * 0.9, radius, breadth * 0.87, breadth * 0.86, 0.014]);
    }

    return { vertices, points, indices, ranges, path, oval, strand, bones };
  }

  function buildModel() {
    const { vertices, points, indices, ranges, path, oval, strand, bones } = meshBuilder();
    const muscle = "muscle";
    const bone = "bone";
    const cardiac = "cardiac";

    path(muscle, "core", "skin", [
      [0, 3.87, 0.04, .05, .07], [0, 4.09, .04, .39, .26], [0, 4.33, 0, .57, .32],
      [0, 4.62, 0, .57, .30], [0, 4.93, 0, .49, .28], [0, 5.35, 0, .55, .31],
      [0, 5.68, 0, .62, .37], [0, 6.08, 0, .76, .39], [0, 6.38, 0, .74, .36],
      [0, 6.52, 0, .48, .26], [0, 6.70, .02, .29, .22], [0, 6.98, .01, .25, .21]
    ]);
    path(muscle, "neck", "skin", [
      [0, 6.79, .20, .025, .065], [0, 6.85, .17, .20, .19], [0, 6.95, .16, .32, .27],
      [0, 7.12, .10, .38, .34], [0, 7.34, .06, .42, .36], [0, 7.60, .015, .43, .38],
      [0, 7.78, 0, .37, .33], [0, 7.93, .01, .26, .25], [0, 7.98, .02, .02, .02]
    ]);
    oval(muscle, "neck", "clay", [0, 7.31, .40], [.086, .18, .12]);
    oval(muscle, "neck", "tendon", [0, 7.12, .366], [.16, .044, .035]);
    oval(muscle, "neck", "skin", [0, 7.02, .324], [.19, .085, .062]);

    path(bone, "skull", "bone", [
      [0, 6.85, .22, .019, .045], [0, 6.93, .17, .24, .26], [0, 7.02, .15, .32, .30],
      [0, 7.09, .07, .34, .34], [0, 7.30, .02, .39, .36], [0, 7.48, .01, .42, .39],
      [0, 7.7, 0, .38, .36], [0, 7.88, .01, .27, .28], [0, 7.95, .03, .025, .02]
    ]);
    oval(bone, "skull", "deep", [0, 7.224, .371], [.079, .134, .025]);
    oval(bone, "skull", "deep", [0, 7.009, .421], [.21, .038, .02]);
    oval(bone, "skull", "side", [0, 7.060, .401], [.19, .041, .023]);

    for (const side of [-1, 1]) {
      const shape = (layer, id, tone, points, widths, depths) =>
        strand(layer, id, tone, points.map(([x, y, z]) => [x * side, y, z]), widths, depths);
      const volume = (layer, id, tone, position, radius, lean = [0, 1, 0]) =>
        oval(layer, id, tone, [position[0] * side, position[1], position[2]], radius, [lean[0] * side, lean[1], lean[2]]);
      const longBone = (layer, id, tone, start, end, radius, breadth) =>
        bones(layer, id, tone, [start[0] * side, start[1], start[2]], [end[0] * side, end[1], end[2]], radius, breadth);

      volume(muscle, "neck", "skin", [.403, 7.30, .005], [.078, .17, .085]);
      volume(muscle, "neck", "dark", [.167, 7.40, .365], [.119, .031, .03]);
      volume(muscle, "neck", "terra", [.181, 7.468, .352], [.139, .051, .038]);
      volume(muscle, "neck", "terra", [.261, 7.267, .265], [.153, .234, .113], [-.2, .98, -.13]);
      shape(muscle, "neck", "clay", [[.1, 6.46, .21], [.14, 6.62, .245], [.18, 6.83, .215], [.25, 7.02, .09]], [.018, .075, .069, .01], [.01, .049, .052, .01]);
      volume(bone, "skull", "deep", [.188, 7.381, .362], [.125, .109, .028]);
      volume(bone, "skull", "bone", [.253, 7.255, .316], [.123, .062, .065], [-.8, .60, 0]);

      shape(muscle, "chest", "clay", [[.045, 6.135, .337], [.21, 6.14, .392], [.40, 6.17, .379], [.60, 6.21, .315], [.82, 6.29, .247]], [.04, .221, .247, .179, .015], [.01, .125, .143, .12, .013]);
      shape(muscle, "chest", "muscle", [[.053, 6.366, .289], [.24, 6.396, .312], [.45, 6.376, .313], [.69, 6.305, .266], [.83, 6.235, .192]], [.001, .074, .079, .047, .001], [.001, .085, .095, .067, .001]);
      shape(muscle, "back", "terra", [[.035, 5.53, -.27], [.12, 5.82, -.37], [.26, 6.13, -.387], [.46, 6.39, -.31], [.73, 6.41, -.19]], [.015, .077, .168, .146, .012], [.01, .11, .135, .095, .01]);
      shape(muscle, "back", "terra", [[.055, 4.72, -.217], [.18, 5.00, -.287], [.37, 5.39, -.328], [.52, 5.76, -.291], [.61, 6.0, -.24], [.83, 6.19, -.15]], [.021, .092, .19, .255, .225, .02], [.01, .073, .10, .111, .115, .017]);
      shape(muscle, "spine", "dark", [[.09, 4.21, -.253], [.120, 4.68, -.296], [.114, 5.17, -.328], [.100, 5.66, -.383], [.075, 6.09, -.389], [.066, 6.55, -.259]], [.021, .063, .076, .071, .047, .012], [.014, .055, .049, .046, .043, .014]);
      shape(muscle, "core", "terra", [[.118, 4.28, .247], [.155, 4.64, .310], [.154, 5.16, .344], [.143, 5.55, .367], [.124, 5.89, .391]], [.023, .133, .15, .142, .043], [.02, .058, .065, .068, .02]);
      for (const [y, z, width] of [[5.66,.401,.124],[5.405,.399,.132],[5.15,.382,.134],[4.876,.352,.123]]) {
        volume(muscle, "core", "clay", [.147, y, z], [width, .114, .084]);
      }
      shape(muscle, "core", "muscle", [[.205, 4.33, .236], [.294, 4.53, .319], [.434, 4.93, .299], [.481, 5.39, .292], [.567, 5.74, .264]], [.02, .13, .157, .133, .01], [.012, .072, .104, .092, .018]);
      for (let i = 0; i < 4; i += 1) {
        shape(muscle, "core", "clay", [[.392 - i * .02, 5.46 - i * .14, .335], [.49 - i * .015, 5.56 - i * .14, .318], [.582 - i * .015, 5.66 - i * .14, .235]], [.01, .039, .011], [.008, .031, .008]);
      }

      volume(muscle, "shoulder", "terra", [.798, 6.24, -.007], [.295, .365, .315], [-.27, .97, 0]);
      shape(muscle, "shoulder", "clay", [[.692, 6.51, .173], [.778, 6.46, .196], [.886, 6.29, .163], [.983, 6.10, .068], [1.026, 5.95, .016]], [.012, .116, .147, .099, .015], [.01, .092, .146, .103, .012]);
      shape(muscle, "shoulder", "muscle", [[.704, 6.49, -.135], [.825, 6.39, -.214], [.924, 6.23, -.205], [1.019, 6.02, -.111], [1.042, 5.98, -.037]], [.012, .10, .142, .078, .014], [.01, .104, .117, .062, .009]);
      shape(muscle, "biceps", "muscle", [[.924, 6.045, .084], [.981, 5.855, .131], [1.033, 5.645, .168], [1.102, 5.388, .15], [1.143, 5.22, .074]], [.032, .166, .172, .124, .031], [.024, .132, .163, .101, .025]);
      shape(muscle, "triceps", "terra", [[.934, 6.09, -.08], [1.004, 5.86, -.136], [1.069, 5.61, -.127], [1.122, 5.40, -.115], [1.171, 5.169, -.043]], [.024, .177, .204, .156, .052], [.015, .13, .146, .116, .043]);
      shape(muscle, "forearm", "muscle", [[1.13, 5.28, .005], [1.184, 5.119, .022], [1.247, 4.922, .063], [1.298, 4.68, .092], [1.35, 4.397, .105], [1.385, 4.24, .108]], [.069, .16, .176, .137, .085, .063], [.048, .143, .137, .111, .063, .055]);
      shape(muscle, "forearm", "clay", [[1.155, 5.234, .13], [1.184, 5.015, .158], [1.213, 4.857, .146], [1.285, 4.595, .137], [1.363, 4.27, .144]], [.013, .094, .092, .05, .018], [.01, .082, .065, .048, .021]);
      shape(muscle, "forearm", "terra", [[1.186, 5.192, -.099], [1.254, 4.961, -.069], [1.321, 4.688, -.023], [1.392, 4.242, .065]], [.026, .098, .087, .017], [.018, .076, .053, .013]);
      volume(muscle, "foot", "skin", [1.407, 4.104, .122], [.115, .20, .103], [side * .06, .94, 0]);

      shape(muscle, "hip", "terra", [[.151, 4.73, -.113], [.303, 4.565, -.241], [.443, 4.407, -.266], [.579, 4.27, -.18], [.644, 4.156, -.06]], [.014, .122, .169, .138, .016], [.01, .08, .111, .089, .012]);
      volume(muscle, "hip", "muscle", [.351, 4.205, -.274], [.293, .372, .181], [-.26, .96, 0]);
      shape(muscle, "hip", "clay", [[.507, 4.57, .111], [.574, 4.365, .14], [.61, 4.135, .118], [.616, 3.933, .096], [.624, 3.644, .076]], [.025, .111, .119, .073, .019], [.02, .085, .076, .053, .015]);
      shape(muscle, "quadriceps", "terra", [[.426, 4.34, .065], [.424, 4.071, .103], [.414, 3.64, .11], [.393, 3.15, .088], [.358, 2.655, .074], [.332, 2.25, .086]], [.167, .276, .283, .248, .205, .129], [.103, .275, .305, .267, .221, .126]);
      shape(muscle, "quadriceps", "clay", [[.373, 4.22, .237], [.383, 3.968, .315], [.384, 3.64, .343], [.379, 3.327, .322], [.353, 2.984, .30], [.334, 2.56, .242], [.326, 2.29, .192]], [.014, .124, .151, .133, .111, .071, .024], [.014, .076, .095, .091, .076, .045, .014]);
      shape(muscle, "quadriceps", "muscle", [[.558, 4.101, .181], [.602, 3.856, .156], [.587, 3.442, .195], [.550, 3.01, .179], [.486, 2.64, .171], [.379, 2.27, .185]], [.018, .151, .149, .151, .127, .013], [.012, .119, .132, .111, .081, .009]);
      shape(muscle, "quadriceps", "clay", [[.273, 3.48, .231], [.240, 3.19, .230], [.236, 2.89, .269], [.229, 2.616, .247], [.280, 2.43, .187]], [.019, .085, .129, .108, .012], [.01, .079, .084, .073, .011]);
      shape(muscle, "hamstrings", "terra", [[.279, 4.062, -.249], [.26, 3.777, -.263], [.271, 3.375, -.236], [.272, 2.934, -.181], [.270, 2.576, -.124], [.252, 2.330, -.13]], [.055, .137, .137, .108, .071, .020], [.039, .129, .135, .100, .062, .014]);
      shape(muscle, "hamstrings", "muscle", [[.458, 4.058, -.194], [.494, 3.799, -.210], [.482, 3.469, -.225], [.475, 3.105, -.202], [.452, 2.73, -.184], [.423, 2.335, -.114]], [.027, .108, .127, .114, .073, .019], [.015, .119, .125, .103, .061, .014]);
      volume(muscle, "knee", "tendon", [.323, 2.241, .204], [.129, .177, .093]);
      volume(muscle, "knee", "tendon", [.321, 2.11, .154], [.078, .168, .045]);

      shape(muscle, "shin", "terra", [[.313, 2.275, .053], [.322, 2.037, .026], [.339, 1.744, -.047], [.337, 1.402, -.080], [.306, .981, -.069], [.293, .595, -.048], [.275, .36, -.031]], [.112, .171, .195, .204, .155, .107, .080], [.101, .158, .191, .201, .156, .096, .082]);
      shape(muscle, "shin", "clay", [[.386, 2.19, .11], [.400, 1.996, .147], [.411, 1.754, .139], [.372, 1.276, .117], [.310, .588, .06], [.295, .386, .041]], [.022, .103, .110, .087, .04, .022], [.013, .072, .083, .062, .022, .017]);
      shape(muscle, "calf", "clay", [[.263, 2.280, -.107], [.243, 2.055, -.164], [.229, 1.745, -.238], [.243, 1.452, -.264], [.273, 1.179, -.228], [.280, .891, -.159]], [.019, .095, .128, .137, .096, .013], [.014, .089, .115, .130, .090, .015]);
      shape(muscle, "calf", "muscle", [[.425, 2.276, -.109], [.450, 2.055, -.152], [.450, 1.797, -.221], [.437, 1.535, -.255], [.382, 1.26, -.206], [.327, .956, -.163]], [.012, .073, .106, .099, .078, .014], [.01, .065, .098, .105, .073, .012]);
      shape(muscle, "calf", "tendon", [[.322, 1.26, -.228], [.31, 1.01, -.224], [.301, .749, -.196], [.278, .441, -.164], [.264, .287, -.126]], [.030, .050, .043, .050, .027], [.016, .027, .029, .024, .019]);
      volume(muscle, "foot", "skin", [.295, .221, .126], [.142, .332, .118], [.10, -.12, .985]);
      volume(muscle, "foot", "terra", [.314, .124, .324], [.166, .238, .072], [.10, 0, .995]);

      for (let finger = 0; finger < 4; finger += 1) {
        const x = 1.356 + finger * .043;
        const y = 3.945 + Math.abs(finger - 1) * .035;
        shape(muscle, "foot", "skin", [[x, 4.084, .111], [x + .024, 3.947, .131], [x + .035, y - .133, .167], [x + .026, y - .165, .194]], [.022, .026, .023, .004], [.019, .023, .021, .004]);
        shape(bone, "foot", "bone", [[x, 4.133, .086], [x + .015, 4.034, .109], [x + .029, 3.925, .137], [x + .031, y - .15, .18]], [.011, .017, .016, .006]);
      }
      shape(muscle, "foot", "skin", [[1.329, 4.176, .151], [1.292, 4.075, .166], [1.314, 3.972, .230], [1.332, 3.963, .253]], [.016, .041, .031, .005]);
      shape(bone, "foot", "bone", [[1.331, 4.174, .11], [1.296, 4.077, .159], [1.325, 3.968, .239]], [.015, .023, .008]);

      for (let toe = 0; toe < 5; toe += 1) {
        const x = .205 + toe * .057;
        const z = .503 - toe * .036;
        volume(muscle, "foot", "skin", [x, .114, z], [.043 - toe * .004, .105 - toe * .011, .058 - toe * .004], [.14, 0, .99]);
        longBone(bone, "foot", "bone", [x - .03, .225, .165], [x, .142, z], .024, .032);
        volume(bone, "foot", "joint", [x, .135, z + .04], [.025, .055, .023], [0, 0, 1]);
      }
      volume(bone, "foot", "bone", [.27, .235, -.092], [.108, .174, .110], [0, .14, .99]);
      volume(bone, "foot", "joint", [.298, .301, .075], [.102, .137, .10], [0, .14, .99]);

      shape(bone, "scapula", "bone", [[.055, 6.42, .27], [.25, 6.49, .251], [.48, 6.49, .176], [.69, 6.411, .034], [.825, 6.387, -.058]], [.037, .053, .056, .056, .035], [.030, .054, .046, .047, .035]);
      shape(bone, "scapula", "bone", [[.287, 5.643, -.254], [.367, 5.882, -.282], [.435, 6.089, -.310], [.492, 6.280, -.301], [.499, 6.412, -.257]], [.014, .106, .154, .204, .06], [.01, .039, .045, .054, .024]);
      shape(bone, "scapula", "joint", [[.306, 6.158, -.308], [.498, 6.217, -.356], [.643, 6.327, -.322], [.764, 6.373, -.232], [.842, 6.389, -.139]], [.012, .036, .056, .063, .02]);
      volume(bone, "humerus", "bone", [.860, 6.304, -.017], [.169, .169, .163]);
      longBone(bone, "humerus", "bone", [.881, 6.253, -.015], [1.155, 5.136, .022], .098, .133);
      volume(bone, "humerus", "joint", [1.144, 5.154, -.008], [.121, .094, .109]);
      longBone(bone, "radius", "bone", [1.097, 5.15, -.06], [1.337, 4.208, .052], .052, .083);
      longBone(bone, "radius", "bone", [1.216, 5.133, .093], [1.428, 4.214, .141], .046, .07);
      volume(bone, "foot", "joint", [1.372, 4.149, .094], [.084, .11, .059]);

      shape(bone, "pelvis", "bone", [[.106, 4.165, .125], [.273, 4.27, -.057], [.385, 4.43, -.092], [.42, 4.611, -.095], [.432, 4.782, -.058]], [.027, .113, .20, .221, .034], [.02, .145, .196, .17, .05]);
      shape(bone, "pelvis", "joint", [[.168, 4.692, -.143], [.335, 4.794, -.202], [.51, 4.77, -.175], [.62, 4.64, -.087], [.619, 4.558, .034]], [.026, .046, .056, .043, .018]);
      shape(bone, "pelvis", "bone", [[.345, 4.371, -.17], [.325, 4.187, -.121], [.252, 4.028, -.078], [.126, 4.019, .145], [.059, 4.185, .223]], [.077, .086, .07, .066, .046]);
      shape(bone, "pelvis", "bone", [[.411, 4.377, -.02], [.335, 4.247, .127], [.192, 4.218, .218], [.054, 4.191, .223]], [.07, .085, .062, .036]);
      volume(bone, "femur", "joint", [.357, 4.320, .001], [.128, .123, .117]);
      shape(bone, "femur", "bone", [[.363, 4.326, .008], [.454, 4.274, .004], [.538, 4.19, -.038], [.554, 4.079, -.056]], [.07, .082, .104, .085]);
      longBone(bone, "femur", "bone", [.548, 4.231, -.052], [.344, 2.305, .083], .109, .161);
      volume(bone, "femur", "bone", [.272, 2.331, .094], [.104, .126, .15]);
      volume(bone, "femur", "bone", [.418, 2.331, .094], [.097, .127, .147]);
      volume(bone, "knee", "joint", [.335, 2.268, .246], [.125, .129, .06]);
      volume(bone, "knee", "joint", [.340, 2.194, .081], [.151, .045, .135]);
      longBone(bone, "tibia", "bone", [.316, 2.179, .059], [.259, .391, -.021], .079, .135);
      longBone(bone, "tibia", "side", [.474, 2.057, -.039], [.372, .380, -.043], .040, .066);
      volume(bone, "tibia", "joint", [.279, .388, -.025], [.105, .077, .091]);

      for (let rib = 0; rib < 10; rib += 1) {
        const width = [.30,.43,.53,.58,.629,.65,.627,.599,.552,.455][rib];
        const y = 6.443 - rib * .144;
        const depth = .348 + rib * .003;
        const nodes = Array.from({ length: 17 }, (_, i) => {
          const angle = .14 + i / 16 * (rib > 7 ? 2.28 : rib > 5 ? 2.70 : 2.92);
          return [
            width * Math.sin(angle), y - (.075 * Math.sin(angle)) - i / 16 * (0.10 + rib * .016),
            -depth * Math.cos(angle) - .018
          ];
        });
        const radius = nodes.map((_, i) => i === 0 || i === nodes.length - 1 ? .022 : .04 - rib * .001);
        shape(bone, "ribs", rib > 6 ? "joint" : "bone", nodes, radius, radius.map(r => r * .84));
      }
    }

    for (let i = 0; i < 24; i += 1) {
      const seg = i < 5 ? "lumbar" : i < 17 ? "thoracic" : "cervical";
      const y = 4.44 + i * .108;
      const z = i < 5 ? -.18 + Math.sin(i / 4 * Math.PI) * .04
        : i < 17 ? -.20 - Math.sin((i - 5) / 11 * Math.PI) * .11
        : -.19 + Math.sin((i - 17) / 6 * Math.PI) * .04;
      const width = i < 5 ? .156 : i < 17 ? .118 : .086;
      const markSpine = fn => {
        const startIdx = ranges.length;
        fn();
        for (let k = startIdx; k < ranges.length; k++) {
          ranges[k].inSpine = true;
          ranges[k].spineRegion = seg;
        }
      };
      markSpine(() => {
        oval(bone, seg, "bone", [0, y, z], [width, .048, width * .77]);
        oval(bone, seg, "joint", [0, y + .052, z], [width * .93, .019, width * .72]);
        strand(bone, seg, "joint", [[0, y, z + .018], [0, y, z - width * .7], [0, y - .065, z - width * 1.36]], [.038, .040, .016]);
      });
      for (const s of [-1, 1]) {
        const idx = ranges.length;
        strand(bone, "spinalNerves", "nerve", [[0, y + .03, z - .04], [s * (width + .03), y + .01, z - .03], [s * (width + .14), y - .04, z]], [.009, .012, .007]);
        ranges[idx].isNerve = true;
        ranges[idx].nerveRegion = seg;
        ranges[idx].nerveKind = "root";
      }
    }
    const sacIdx = ranges.length;
    oval(bone, "sacrum", "joint", [0, 4.22, -.24], [.224, .26, .101], [0, 1, -.24]);
    oval(bone, "sacrum", "bone", [0, 3.95, -.29], [.058, .085, .042], [0, 1, .18]);
    for (let k = sacIdx; k < ranges.length; k++) {
      ranges[k].inSpine = true;
      ranges[k].spineRegion = "sacrum";
    }
    const cordIdx = ranges.length;
    strand(bone, "spinalNerves", "nerve", [[0, 7.02, -.19], [0, 6.15, -.31], [0, 5.35, -.22], [0, 4.95, -.18]], [.022, .020, .021, .006]);
    ranges[cordIdx].isNerve = true;
    ranges[cordIdx].nerveRegion = "cord";
    ranges[cordIdx].nerveKind = "cord";
    path(bone, "ribs", "bone", [
      [0, 5.41, .357, .019, .024], [0, 5.55, .362, .075, .038], [0, 5.83, .366, .073, .039],
      [0, 6.12, .343, .089, .042], [0, 6.255, .328, .119, .045], [0, 6.336, .300, .068, .035]
    ]);

    path(cardiac, "heart", "red", [
      [.222, 5.29, .159, .014, .013], [.190, 5.405, .160, .116, .102], [.139, 5.57, .128, .221, .181],
      [.059, 5.74, .103, .307, .216], [.017, 5.91, .087, .324, .213], [-.009, 6.046, .057, .266, .19],
      [-.01, 6.156, .045, .174, .122], [-.009, 6.2, .053, .037, .046]
    ]);
    oval(cardiac, "heart", "artery", [.168, 5.739, .191], [.171, .293, .176], [-.19, .981, -.041]);
    oval(cardiac, "atria", "red", [-.218, 6.06, .065], [.154, .209, .179], [-.10, .99, 0]);
    oval(cardiac, "atria", "artery", [.128, 6.106, -.074], [.191, .141, .133], [-.22, .978, 0]);
    strand(cardiac, "aorta", "artery", [
      [.073, 5.989, .047], [.046, 6.18, .053], [.025, 6.37, .071], [.036, 6.503, .06],
      [.116, 6.575, -.003], [.201, 6.53, -.123], [.225, 6.385, -.189], [.212, 6.177, -.219]
    ], [.092, .099, .096, .098, .092, .085, .081, .079]);
    for (const [x, y, z, endX, endZ] of [[.053,6.50,.052,-.066,.050],[.101,6.544,.007,.084,.017],[.163,6.531,-.059,.214,-.036]]) {
      strand(cardiac, "aorta", "artery", [[x, y, z], [(x + endX) / 2, y + .104, (z + endZ) / 2], [endX, y + .227, endZ]], [.039, .034, .029]);
    }
    strand(cardiac, "pulmonary", "vein", [
      [-.108, 5.922, .195], [-.086, 6.112, .216], [-.061, 6.264, .184], [-.057, 6.357, .107],
      [.051, 6.379, .029], [.219, 6.343, -.039], [.376, 6.312, -.062]
    ], [.070, .084, .081, .073, .063, .059, .05]);
    strand(cardiac, "pulmonary", "vein", [[-.067, 6.344, .06], [-.181, 6.342, -.03], [-.366, 6.324, -.138], [-.409, 6.305, -.162]], [.068, .061, .050, .044]);
    strand(cardiac, "caval", "vein", [[-.226, 6.036, -.041], [-.288, 6.201, -.043], [-.283, 6.431, -.065], [-.276, 6.634, -.083]], [.094, .089, .082, .077]);
    strand(cardiac, "caval", "vein", [[-.177, 6.0, -.12], [-.223, 5.848, -.151], [-.221, 5.668, -.166], [-.205, 5.452, -.189]], [.084, .082, .079, .077]);
    strand(cardiac, "heart", "tendon", [[-.021, 5.98, .291], [.029, 5.83, .325], [.045, 5.69, .341], [.089, 5.54, .302], [.151, 5.42, .249], [.193, 5.366, .209]], [.011, .019, .018, .014, .012, .003]);

    return { vertices: new Float32Array(vertices), points: new Float32Array(points), indices: new Uint32Array(indices), ranges };
  }

  const tissues = {
    muscle: [.78, .32, .28], tendon: [.91, .80, .62], bone: [.92, .84, .68],
    enamel: [.98, .95, .82], cartilage: [.64, .79, .76],
    myocardium: [.74, .34, .32], atrium: [.70, .40, .42], aorta: [.91, .37, .30],
    pulmonary: [.43, .67, .75], vein: [.38, .53, .70], coronary: [1, .55, .33], cardiacVein: [.40, .61, .75]
  };

  const muscleColors = [
    [.86, .39, .31], [.69, .29, .32], [.83, .49, .37], [.73, .33, .25],
    [.87, .45, .43], [.79, .31, .27], [.70, .36, .34]
  ];
  const muscleAccents = {
    "rectus femoris": 0, "vastus lateralis": 3, "vastus medialis": 2, "vastus intermedius": 1,
    "acromial part of deltoid": 3, "clavicular part of deltoid": 2, "spinal part of deltoid": 0,
    "sternocostal part of pectoralis major": 0, "clavicular part of pectoralis major": 4,
    "abdominal part of pectoralis major": 3, "pectoralis minor": 1, "subclavius": 2,
    "long head of biceps brachii": 2, "short head of biceps brachii": 5, brachialis: 1,
    "long head of triceps brachii": 0, "lateral head of triceps brachii": 3, "medial head of triceps brachii": 4,
    "gluteus maximus": 0, "gluteus medius": 3, "gluteus minimus": 2,
    "ascending part of trapezius": 1, "transverse part of trapezius": 4, "descending part of trapezius": 2,
    "long head of biceps femoris": 3, "short head of biceps femoris": 1, semitendinosus: 2, semimembranosus: 4,
    "medial head of gastrocnemius": 2, "lateral head of gastrocnemius": 5, soleus: 1,
    "external oblique": 3, "serratus anterior": 4, "tibialis anterior": 2, sartorius: 1
  };

  function canonicalMuscle(name) {
    return name.toLowerCase().replace(/\b(left|right)\s*/g, "").trim();
  }

  function muscleSurface(name, group) {
    if (name === "rectus femoris" || name === "acromial part of deltoid") return ["pennate", 6.1, .174];
    if (name.startsWith("vastus") || name.includes("gastrocnemius") || name === "soleus") return ["oblique", 5.3, .164];
    if (["chest", "hip", "cuff"].includes(group) || name.includes("trapezius")) return ["fan", 5.1, .166];
    if (["core", "serratus"].includes(group) || name === "platysma") return ["sheet", 6.4, .124];
    if (["forearm", "intrinsicHand", "intrinsicFoot", "neck", "spine"].includes(group)) return ["spindle", 4.1, .103];
    return ["spindle", 5.3, .144];
  }

  function muscleAxes(range, points) {
    const mirror = range.side === "right" ? -1 : 1;
    const center = range.min.map((value, i) => (value + range.max[i]) / 2);
    const variance = new Float64Array(9);
    // The principal mesh axis gives a stable teaching direction without changing the mesh.
    for (let i = range.pointStart; i < range.pointEnd; i += 6) {
      const x = mirror * (points[i] - center[0]);
      const y = points[i + 1] - center[1];
      const z = points[i + 2] - center[2];
      variance[0] += x * x;
      variance[1] += x * y;
      variance[2] += x * z;
      variance[4] += y * y;
      variance[5] += y * z;
      variance[8] += z * z;
    }
    const transform = ([x, y, z]) => [
      variance[0] * x + variance[1] * y + variance[2] * z,
      variance[1] * x + variance[4] * y + variance[5] * z,
      variance[2] * x + variance[5] * y + variance[8] * z
    ];
    let lengthAxis = [.36, .78, .45];
    for (let i = 0; i < 10; i += 1) lengthAxis = normalize(transform(lengthAxis));
    if (Math.hypot(...lengthAxis) < .9) lengthAxis = [0, 1, 0];
    const axis = lengthAxis.reduce((dominant, x, i) => Math.abs(x) > Math.abs(lengthAxis[dominant]) ? i : dominant, 0);
    if (lengthAxis[axis] < 0) lengthAxis = multiply(lengthAxis, -1);
    const viewAxis = Math.abs(lengthAxis[2]) < .8 ? [0, 0, 1] : [0, 1, 0];
    const widthAxis = normalize(cross(lengthAxis, viewAxis));
    return [lengthAxis, widthAxis, normalize(cross(widthAxis, lengthAxis))];
  }

  // The two faces of very thin muscle sheets have opposing normals. Give
  // neighboring vertices a consistent shading direction before interpolation.
  function smoothSheetNormals({points, indices}, {pointStart, pointEnd, first, count}) {
    for (let p = pointStart; p < pointEnd; p += 6) {
      if (points[p] * points[p+3] + points[p+2] * points[p+5] < 0) {
        for (let k = 3; k < 6; k++) points[p+k] *= -1;
      }
    }
    const sums = new Float32Array((pointEnd - pointStart) / 2);
    for (let pass = 0; pass < 3; pass++) {
      sums.fill(0);
      for (let t = first; t < first + count; t += 3) {
        const a = indices[t], b = indices[t+1], c = indices[t+2];
        for (let k = 0; k < 3; k++) {
          const normal = points[a+3+k] + points[b+3+k] + points[c+3+k];
          sums[(a-pointStart)/2+k] += normal;
          sums[(b-pointStart)/2+k] += normal;
          sums[(c-pointStart)/2+k] += normal;
        }
      }
      for (let p = pointStart, i = 0; p < pointEnd; p += 6, i += 3) {
        const length = Math.hypot(sums[i], sums[i+1], sums[i+2]);
        if (length > 0) {
          for (let k = 0; k < 3; k++) points[p+3+k] = sums[i+k] / length;
        }
      }
    }
  }

  function muscleMaterial(model) {
    const pieces = model.ranges.filter(range => range.tissue === "muscle");
    const byName = new Map();
    for (const range of pieces) {
      const name = canonicalMuscle(range.name || range.id);
      if (name === "external oblique" || name === "platysma") smoothSheetNormals(model, range);
      const key = range.id + ":" + name;
      if (!byName.has(key)) byName.set(key, { name, group: range.id, pieces: [] });
      byName.get(key).pieces.push(range);
    }
    const materials = new Float32Array(model.points.length / 3);
    const slots = [0, 3, 2, 1, 4, 6, 5];
    const used = new Map();
    for (const { name, group, pieces: pair } of [...byName.values()].sort((a, b) => a.name.localeCompare(b.name))) {
      const [style, frequency, strength] = muscleSurface(name, group);
      const representative = pair.find(range => range.side === "left") || pair[0];
      const [length, width, depth] = muscleAxes(representative, model.points);
      const next = used.get(group) || 0;
      const color = muscleColors[muscleAccents[name] ?? slots[next % slots.length]];
      used.set(group, next + 1);
      for (const range of pair) {
        range.texture = strength;
        if (model.atlas) range.color = color;
        const mirror = range.side === "right" ? -1 : 1;
        const center = range.min.map((value, i) => (value + range.max[i]) / 2);
        const points = model.points;
        const extent = [.01, .01, .01];
        const coordinates = new Float32Array((range.pointEnd - range.pointStart) / 2);
        for (let i = range.pointStart, j = 0; i < range.pointEnd; i += 6, j += 3) {
          const x = (points[i] - center[0]) * mirror;
          const y = points[i + 1] - center[1];
          const z = points[i + 2] - center[2];
          coordinates[j] = x * length[0] + y * length[1] + z * length[2];
          coordinates[j + 1] = x * width[0] + y * width[1] + z * width[2];
          coordinates[j + 2] = x * depth[0] + y * depth[1] + z * depth[2];
          for (let k = 0; k < 3; k += 1) extent[k] = Math.max(extent[k], Math.abs(coordinates[j + k]));
        }
        for (let j = 0, i = range.pointStart / 3; j < coordinates.length; j += 3, i += 2) {
          const along = coordinates[j] / extent[0];
          const across = coordinates[j + 1] / extent[1];
          const relief = coordinates[j + 2] / extent[2];
          const transverse = across + .17 * relief;
          let track = transverse * (1 + .22 * along * along) + .07 * along * relief;
          if (style === "pennate") track = Math.abs(transverse) + along * .49;
          if (style === "oblique") track = transverse + along * .52 + .12 * along * along;
          if (style === "fan") track = transverse * (1 + along * .38) + .13 * along * along;
          if (style === "sheet") track = transverse + along * .68 + .05 * relief * along;
          materials[i] = track * frequency * Math.PI;
          materials[i + 1] = Math.max(0, 1 - along * along * .92);
        }
      }
    }
    return materials;
  }

  function readAtlas() {
    const atlas = window.NSCAAtlasData;
    let model;
    if (atlas) {
      const decode = (data, Type) => new Type(Uint8Array.from(atob(data), char => char.charCodeAt(0)).buffer);
      const positions = decode(atlas.positions, Int16Array);
      const normals = decode(atlas.normals, Int8Array);
      const elements = decode(atlas.faces, Uint16Array);
      const points = new Float32Array(positions.length * 2);
      const indices = new Uint32Array(elements.length);
      for (let p = 0, out = 0; p < positions.length; p += 3, out += 6) {
        for (let axis = 0; axis < 3; axis++) {
          points[out + axis] = positions[p + axis] / 3200;
          points[out + 3 + axis] = normals[p + axis] / 127;
        }
      }
      let pointStart = 0, first = 0;
      const ranges = atlas.parts.map(([layer, id, side, tissue, code, name, n, count], number) => {
        const pointEnd = pointStart + n * 6;
        // Align the cut rim of the truncated inferior vena cava.
        if (name === "Inferior vena cava") {
          for (let i = pointStart+1; i < pointEnd; i+=6) points[i] = Math.max(5.75, points[i]);
        }
        const color = tissues[tissue];
        const range = { layer, id, side, tissue, code, name, number, color, pointStart, pointEnd, first, count };
        for (let i = first; i < first + count; i++) indices[i] = pointStart + 6 * elements[i];
        pointStart = pointEnd;
        first += count;
        return range;
      });
      model = { points, elements, indices, ranges, atlas: true };
      delete window.NSCAAtlasData;
    } else {
      model = buildModel();
    }
    model.ranges.forEach((range, number) => {
      range.number = number;
      range.min = [Infinity, Infinity, Infinity];
      range.max = [-Infinity, -Infinity, -Infinity];
      for (let p = range.pointStart; p < range.pointEnd; p += 6) {
        for (let k = 0; k < 3; k++) {
          range.min[k] = Math.min(range.min[k], model.points[p + k]);
          range.max[k] = Math.max(range.max[k], model.points[p + k]);
        }
      }
    });
    if (!window.NSCAMuscles) model.materials = muscleMaterial(model);
    else model.materials = new Float32Array(model.points.length / 3);
    if (window.NSCASpine) window.NSCASpine.prepare(model);
    if (window.NSCAMuscles) window.NSCAMuscles.prepare(model);
    if (model.atlas && window.NSCACardiac) model.strokes = window.NSCACardiac.prepare(model);
    return model;
  }

  const spineGroupIds = new Set(["spine", "cervical", "thoracic", "lumbar", "sacrum", "spinalNerves"]);
  const spineRegionIds = new Set(["cervical", "thoracic", "lumbar", "sacrum"]);
  const layerRanges = layer => geometry.ranges.filter(range => range.layer === layer);

  function boneVisible(range, state) {
    if (!range.isNerve) return true;
    const mode = state.nerveMode || "all";
    if (mode === "none") return false;
    if (mode === "roots") return range.nerveKind !== "plexus";
    return true;
  }

  function isSelected(range, state, forFraming = false) {
    if (range.layer !== state.layer) return false;
    if (state.layer === "bone") {
      if (state.element) {
        if (range.code === state.element) return true;
        // Highlight the paired spinal nerve root alongside a selected vertebra (or vice versa).
        const target = geometry.ranges.find(r => r.code === state.element);
        if (target && target.spineKind === "vertebra" && range.isNerve && range.code === "NR_" + target.level) return true;
        if (target && target.nerveKind === "root" && range.spineKind === "vertebra" && range.level === target.level) return true;
        return false;
      }
      if (state.active === "spine") {
        if (range.inSpine) return true;
        return !forFraming && state.mode === "isolated" && range.isNerve && range.nerveKind !== "plexus";
      }
      if (spineRegionIds.has(state.active)) {
        if (range.id === state.active) return true;
        if (!range.isNerve) return false;
        if (forFraming) return range.nerveKind === "root" && range.nerveRegion === state.active;
        if (state.mode === "isolated") {
          return range.nerveRegion === state.active ||
            (state.active === "cervical" && range.code === "SP_CORD") ||
            ((state.active === "lumbar" || state.active === "sacrum") && range.code === "SP_CAUDA");
        }
        return range.nerveRegion === state.active;
      }
      if (state.active === "spinalNerves") return !!range.isNerve;
    }
    return range.id === state.active && (!state.element || range.code === state.element);
  }

  function framing(state, aspect) {
    const { layer, mode, side, zoom } = state;
    const rawSection = layerRanges(layer);
    const section = layer === "bone" ? rawSection.filter(r => boneVisible(r, state)) : rawSection;
    let focus = section.filter(range => isSelected(range, state, true) && (!side || range.side === side));
    const close = !!focus.length && mode && mode !== "whole";
    if (close && mode === "region" && layer === "muscle" && !side && !state.element) {
      let minLeftX = Infinity, maxRightX = -Infinity;
      for (const r of focus) {
        if (r.side === "left") minLeftX = Math.min(minLeftX, r.min[0]);
        else if (r.side === "right") maxRightX = Math.max(maxRightX, r.max[0]);
      }
      // Upper-limb groups straddle the entire torso; frame the camera-facing arm in close-up region mode.
      if (minLeftX - maxRightX > .90) {
        const faceSide = Math.sin(state.yaw || 0) > .15 ? "right" : "left";
        const sideFocus = focus.filter(r => r.side === faceSide);
        if (sideFocus.length) focus = sideFocus;
      }
    }
    let visible = layer === "muscle" && geometry.atlas
      ? [...section, ...layerRanges("bone").filter(r => !r.isNerve)]
      : section;
    if (!close) focus = visible;
    const low = [Infinity, Infinity, Infinity], high = [-Infinity, -Infinity, -Infinity];
    for (const range of focus) {
      for (let i = 0; i < 3; i++) {
        low[i] = Math.min(low[i], range.min[i]);
        high[i] = Math.max(high[i], range.max[i]);
      }
    }
    const center = high.map((v, i) => (v + low[i]) / 2);
    const pan = state.pan;
    if (pan && (pan[0] || pan[1])) {
      const cy = Math.cos(state.yaw || 0), sy = Math.sin(state.yaw || 0);
      const cx = Math.cos(state.pitch || 0), sx = Math.sin(state.pitch || 0);
      center[0] += cy * pan[0] - sy * sx * pan[1];
      center[1] += cx * pan[1];
      center[2] += sy * pan[0] + cy * sx * pan[1];
    }
    const span = high.map((v, i) => v - low[i]);
    const cardiacPiece = layer === "cardiac" && state.highlightCardiac && state.element;
    const height = close ? Math.max(span[1], cardiacPiece ? .12 : .20) : span[1];
    const width = Math.max(span[0], span[2]);
    // Adapt region margin by structure height so tall structures (spine, femur) always zoom in closer than whole view.
    const regionMargin = clamp(2.1 - Math.max(0, height - 0.55) * 0.34, 1.18, 2.1);
    const margin = close && mode === "region" ? regionMargin : 1.12;
    // Include depth, so a long bone or a tibial plateau stays in view when rotated.
    const scale = 1.94 * zoom / (margin * Math.max(height, width / aspect, close ? width * .82 : 0, .08));
    if (close && mode === "isolated") {
      visible = section.filter(range => isSelected(range, state, false) && (!side || range.side === side));
    }
    let foreground;
    if (close && mode === "region") {
      const radius = 1.65 / scale * Math.max(1, aspect);
      visible = visible.filter(range => range.min.every((a, i) => a <= center[i] + radius && range.max[i] >= center[i] - radius));
      if (cardiacPiece) {
        // Reveal a selected detail through the translucent surroundings in close-up.
        foreground = focus[0];
        visible = visible.filter(range => range !== foreground);
        visible.push(foreground);
      }
    }
    return { visible, center, scale, foreground };
  }

  const cardiacAccent = [1, .81, .30];
  const cardiacContext = [.24, .34, .40];
  const mixColor = (a, b, t) => [a[0] * (1 - t) + b[0] * t, a[1] * (1 - t) + b[1] * t, a[2] * (1 - t) + b[2] * t];

  function surfaceStyle(range, state, revealDetail) {
    if (state.layer === "muscle" && window.NSCAMuscles) {
      return window.NSCAMuscles.surfaceStyle(range, state, isSelected, geometry);
    }
    const selected = isSelected(range, state) &&
      (!state.side || state.mode === "whole" || range.side === state.side);
    const cardiac = range.layer === "cardiac";
    let color = range.color;
    let opacity = 1;
    if (cardiac && state.seeThrough) {
      if (range.id === "heart" || range.id === "atria") opacity = .28;
      else if (range.id === "coronary" || range.id === "cardiacVeins") opacity = .6;
      else opacity = .34;
    }
    if (cardiac && state.highlightCardiac) {
      color = selected ? cardiacAccent : cardiacContext;
      // Keep the animated blood visible through both the selection and its surroundings.
      if (state.seeThrough) opacity = selected ? .64 : opacity * .72;
      else if (revealDetail && !selected) opacity = .46;
      return { color, opacity, highlighted: selected };
    }
    if (range.layer === "bone") {
      const regions = window.NSCASpine?.REGIONS;
      const inSpineFocus = spineGroupIds.has(state.active);
      const nervesOn = (state.nerveMode || "all") !== "none";
      if (range.isNerve) {
        if (state.element) {
          return {
            color: selected ? [1.0, .93, .44] : mixColor(color, [.32, .42, .44], .62),
            opacity: 1,
            highlighted: selected
          };
        }
        if (spineRegionIds.has(state.active)) {
          const match = range.nerveRegion === state.active ||
            (state.active === "cervical" && range.code === "SP_CORD") ||
            ((state.active === "lumbar" || state.active === "sacrum") && range.code === "SP_CAUDA");
          return {
            color: match ? color : mixColor(color, [.30, .40, .42], .58),
            opacity: 1,
            highlighted: match
          };
        }
        return { color, opacity: 1, highlighted: state.active === "spinalNerves" };
      }

      if (range.inSpine && regions && (inSpineFocus || nervesOn)) {
        const regColor = regions[range.spineRegion]?.boneColor || color;
        const isDisc = range.spineKind === "disc";
        if (state.element) {
          if (selected) {
            color = mixColor(color, [1.0, .82, .30], .62);
          } else {
            color = isDisc ? mixColor(color, regColor, .18) : mixColor(color, regColor, .25);
          }
        } else if (state.active === "spine" || state.active === "spinalNerves") {
          color = isDisc ? mixColor(color, regColor, .26) : mixColor(color, regColor, state.active === "spine" ? .58 : .36);
        } else if (spineRegionIds.has(state.active)) {
          color = selected
            ? (isDisc ? mixColor(color, regColor, .42) : mixColor(color, regColor, .68))
            : mixColor(color, [.56, .58, .54], .34);
        } else if (state.active === "") {
          color = isDisc ? color : mixColor(color, regColor, .30);
        }
      } else if (selected && state.mode !== "isolated") {
        color = mixColor(color, [.98, .76, .35], .46);
      }

      if (state.canalSeeThrough && nervesOn) {
        if (range.inSpine) opacity = selected && state.element ? .52 : (range.spineKind === "disc" ? .32 : .24);
        else if (["skull", "pelvis", "ribs", "scapula"].includes(range.id)) opacity = .22;
      }
      const highlighted = selected && (!!state.element || spineRegionIds.has(state.active));
      return { color, opacity, highlighted };
    }
    if (selected && state.mode !== "isolated" && (range.id !== "heart" || state.element)) {
      const strength = range.texture ? .34 : .46;
      color = color.map((v, i) => v * (1 - strength) + [.98, .76, .35][i] * strength);
    }
    return { color, opacity, highlighted: false };
  }

  const vertexCode = `
    attribute vec3 aPosition;
    attribute vec3 aNormal;
    attribute vec4 aTexture;
    attribute vec3 aAtrial;
    attribute vec3 aVentricular;
    uniform vec2 uBeat;
    uniform vec2 uAngle;
    uniform vec2 uSize;
    uniform vec3 uCenter;
    uniform float uDepthBias;
    varying vec3 vNormal;
    varying vec4 vTexture;
    varying vec3 vObject;

    vec3 rotate(vec3 p) {
      float cy = cos(uAngle.x);
      float sy = sin(uAngle.x);
      float cx = cos(uAngle.y);
      float sx = sin(uAngle.y);
      vec3 q = vec3(cy * p.x + sy * p.z, p.y, -sy * p.x + cy * p.z);
      return vec3(q.x, cx * q.y - sx * q.z, sx * q.y + cx * q.z);
    }

    void main() {
      vec3 point = rotate(aPosition + aAtrial*uBeat.x + aVentricular*uBeat.y - uCenter);
      // Thin superficial sheets get a sub-millimetre toward-camera bias against their underlay.
      gl_Position = vec4(point.x * uSize.x, point.y * uSize.y, -point.z * 0.13 - uDepthBias, 1.0);
      vNormal = rotate(aNormal);
      vTexture = aTexture;
      vObject = aPosition;
    }
  `;

  const fragmentCode = `
    #ifdef GL_FRAGMENT_PRECISION_HIGH
    precision highp float;
    #else
    precision mediump float;
    #endif
    varying vec3 vNormal;
    varying vec4 vTexture;
    varying vec3 vObject;
    uniform vec2 uAngle;
    uniform vec3 uColor;
    uniform float uPick;
    uniform float uHighlight;
    uniform float uWallOpacity;
    uniform vec2 uTissue;
    uniform vec3 uFiberCenter;
    uniform vec3 uFiberL;
    uniform vec3 uFiberW;
    uniform vec3 uFiberD;
    uniform vec3 uFiberParams;

    vec3 rotateVec(vec3 p) {
      float cy = cos(uAngle.x);
      float sy = sin(uAngle.x);
      float cx = cos(uAngle.y);
      float sx = sin(uAngle.y);
      vec3 q = vec3(cy * p.x + sy * p.z, p.y, -sy * p.x + cy * p.z);
      return vec3(q.x, cx * q.y - sx * q.z, sx * q.y + cx * q.z);
    }

    void main() {
      if (uPick > 0.5) {
        gl_FragColor = vec4(uColor, 1.0);
        return;
      }
      vec3 normal = normalize(vNormal);
      // Thin muscle sheets can present the reverse face to the camera.
      if (uTissue.x > 0.0) {
        float facing = clamp(normal.z * 8.0, -1.0, 1.0);
        normal = vec3(normal.xy * facing, abs(normal.z));
      }
      vec3 key = normalize(vec3(-0.42, 0.78, 0.89));
      vec3 bounceDir = normalize(vec3(0.79, -0.12, -0.60));
      vec3 halfway = normalize(key + vec3(0.0, 0.0, 1.0));
      float diffuse = max(0.0, dot(normal, key));
      float bounce = 0.09 * max(0.0, dot(normal, bounceDir));
      float reflectance = max(0.0, dot(normal, halfway));
      float edge = pow(1.0 - abs(normal.z), 3.0);
      float light = 0.49 + diffuse * 0.65 + bounce + edge * 0.10;
      float sheen = pow(reflectance, 18.0);
      vec3 baseColor = uColor;
      vec3 sss = vec3(0.0);
      if (uTissue.x > 0.0) {
        float phase = vTexture.x;
        float belly = vTexture.y;
        float ao = 1.0 - 0.86 * vTexture.z;
        float tendon = vTexture.w;

        if (uFiberParams.x > 0.5) {
          // Per-pixel analytic fiber coordinates & exact 3D surface-tangent gradient:
          // eliminates vertex-interpolation chevrons on pennate/fan muscles and 2x2 derivative blockiness.
          vec3 dp = vObject - uFiberCenter;
          float along = dot(dp, uFiberL);
          float across = dot(dp, uFiberW);
          float relief = dot(dp, uFiberD);
          float trans = across + 0.17 * relief;
          float arch = uFiberParams.x;
          float freqScale = uFiberParams.y;
          vec3 gradObj;
          float raphe = 0.0;

          if (arch < 1.5) {
            // 1: Fusiform spindle — seamless 360° meridian bundles around the belly core converging into both tendons.
            float rings = max(4.0, floor(freqScale * 0.46 + 0.5));
            float r2 = across * across + relief * relief + 0.016;
            phase = rings * atan(across, relief) + 0.18 * along;
            gradObj = 0.18 * uFiberL + (rings * relief / r2) * uFiberW - (rings * across / r2) * uFiberD;
          } else {
            float track = 0.0;
            float dAlong = 0.0;
            float dTrans = 1.0;
            float dRelief = 0.0;
            if (arch < 2.5) {
              float r = sqrt(trans * trans + 0.002025);
              track = (r - 0.045) + along * 0.52;
              dAlong = 0.52;
              dTrans = trans / r;
              raphe = exp(-trans * trans / 0.0032) * 0.48 * smoothstep(-0.68, -0.12, along) * (1.0 - smoothstep(0.68, 0.96, along));
            } else if (arch < 3.5) {
              float w = trans * 6.4;
              float s = sin(w);
              float c = cos(w);
              float r = sqrt(s * s + 0.014);
              track = (r - 0.118) * 0.52 + along * 0.56;
              dAlong = 0.56;
              dTrans = 0.52 * 6.4 * (s * c) / r;
              raphe = exp(-s * s / 0.020) * 0.42 * (1.0 - smoothstep(0.62, 0.94, abs(along)));
            } else if (arch < 4.5) {
              track = trans + along * 0.54 + 0.12 * along * along;
              dAlong = 0.54 + 0.24 * along;
              dTrans = 1.0;
            } else if (arch < 5.5) {
              track = trans * (1.0 + along * 0.42) + 0.13 * along * along;
              dAlong = 0.42 * trans + 0.26 * along;
              dTrans = 1.0 + along * 0.42;
            } else if (arch < 6.5) {
              track = trans + along * 0.68 + 0.05 * relief * along;
              dAlong = 0.68 + 0.05 * relief;
              dTrans = 1.0;
              dRelief = 0.05 * along;
            } else if (arch < 7.5) {
              track = trans * 1.04 + 0.04 * relief;
              dTrans = 1.04;
              dRelief = 0.04;
            } else {
              track = trans * 1.15 + 0.03 * along;
              dAlong = 0.03;
              dTrans = 1.15;
            }
            phase = track * freqScale;
            gradObj = freqScale * (dAlong * uFiberL + dTrans * (uFiberW + 0.17 * uFiberD) + dRelief * uFiberD);
          }
          tendon = clamp(max(tendon, raphe), 0.0, 1.0);

          vec3 gradView = rotateVec(gradObj);
          vec3 gradTan = gradView - dot(gradView, normal) * normal;
          float gradLen = length(gradTan);
          vec3 acrossDir = gradLen > 1e-6 ? gradTan / gradLen : vec3(1.0, 0.0, 0.0);
          float hasFlow = gradLen > 1e-6 ? 1.0 : 0.0;

          // Analytic pixel footprint (radians per pixel) for shimmer-free multi-scale LOD fade-in.
          float foreshorten = 1.0 / max(abs(normal.z), 0.24);
          float footprint = max(length(gradView.xy) * foreshorten, gradLen * 0.68) / max(uFiberParams.z, 1.0);
          float macroFade = 1.0 - smoothstep(0.85, 2.65, footprint);
          float fascicleFade = 1.0 - smoothstep(0.52, 1.50, footprint * 3.0);
          float fibrilFade = 1.0 - smoothstep(0.52, 1.50, footprint * 9.0);
          float ultraFade = 1.0 - smoothstep(0.52, 1.50, footprint * 24.0);

          // Taut longitudinal 4-scale hierarchy (integer ratios 1 : 3 : 9 : 24 keep 360° spindle meridians 100% seamless).
          float fascicle = phase * 3.0 + 0.32 * sin(phase + 0.8) + 0.12 * along;
          float fibril = phase * 9.0 + 0.26 * sin(fascicle) + 0.18 * along;
          float ultra = phase * 24.0 + 0.22 * cos(fibril);

          // Asymmetric bundle profile (cos(x) - 0.18*cos(2x)): broad plump fascicle crowns + narrow perimysium sulci.
          float macroCrown = sin(phase) - 0.18 * sin(2.0 * phase);
          float macroSlope = cos(phase) - 0.36 * cos(2.0 * phase);
          float fascCrown = cos(fascicle) - 0.18 * cos(2.0 * fascicle);
          float fascSlope = -sin(fascicle) + 0.36 * sin(2.0 * fascicle);

          // Smooth aponeurotic & tendinous sheets flatten broad muscle-belly domes while sharpening fine collagen fibrils.
          float bellyMute = 1.0 - 0.82 * smoothstep(0.18, 0.68, tendon);
          float collagenSharp = mix(1.0, 1.45, tendon);

          float slope = macroFade * 1.18 * macroSlope * bellyMute
            + fascicleFade * 0.58 * fascSlope * bellyMute
            + fibrilFade * 0.36 * cos(fibril) * collagenSharp
            + ultraFade * 0.22 * cos(ultra) * collagenSharp;
          slope *= uTissue.x * (0.52 + 0.48 * belly);

          vec3 bumped = normalize(normal - clamp(slope, -0.52, 0.52) * acrossDir);
          vec3 alongDir = normalize(cross(bumped, acrossDir));

          float bumpDiffuse = max(0.0, dot(bumped, key));
          float bumpBounce = 0.09 * max(0.0, dot(bumped, bounceDir));
          float wrap = max(0.0, (dot(bumped, key) + 0.44) / 1.44);
          float contour = (1.0 - abs(normal.z)) * (1.0 - abs(normal.z));
          float sulcus = clamp((-fascCrown - 0.35) * 0.65, 0.0, 1.0) * fascicleFade * bellyMute;
          float form = (0.37 + 0.75 * bumpDiffuse + 0.82 * bumpBounce - 0.12 * contour) * (0.93 + 0.125 * belly) * ao;
          float reliefAmt = mix(0.56 + 0.44 * belly, 0.24, tendon);
          light = form * (1.0 - 0.085 * sulcus)
            + uTissue.x * reliefAmt * (0.30 * macroFade * macroCrown * bellyMute + 0.09 * fibrilFade * sin(fibril));

          float specular = max(0.0, dot(bumped, halfway));
          float muscleSheen = 0.60 * pow(specular, 8.0) + 0.40 * pow(specular, 30.0);
          float tendonSheen = 0.86 * pow(specular, 13.5) + 0.54 * pow(specular, 44.0);
          // Anisotropic Kajiya-Kay highlight stretched along the taut fibers (epimysium & glistening collagen).
          float th = dot(alongDir, halfway);
          float streak = pow(sqrt(max(0.0, 1.0 - th * th)), mix(42.0, 86.0, tendon));
          streak *= hasFlow * mix(0.15, 0.34, tendon) * smoothstep(0.0, 0.36, bumpDiffuse);
          sheen = (mix(muscleSheen, tendonSheen, tendon) + streak) * (0.45 + 0.55 * ao);

          // Rich myoglobin warmth in perimysium sulci + natural subtle bundle tone variation.
          float bundleTone = sin(phase * 2.0 + 0.5) * 0.032 * fascicleFade * bellyMute;
          vec3 fleshColor = uColor * (vec3(1.0 + bundleTone) - vec3(0.04, 0.085, 0.085) * sulcus);
          vec3 collagen = mix(vec3(0.90, 0.82, 0.69), max(uColor, vec3(0.88, 0.80, 0.66)), 0.28 * uHighlight);
          baseColor = mix(fleshColor, collagen, tendon * 0.88);
          sss = vec3(0.092, 0.020, 0.014) * (1.0 - tendon) * wrap * (1.0 - 0.65 * bumpDiffuse) * ao;
        } else {
          float footprint = uTissue.y;
          float band = sin(phase);
          float macroFade = 1.0 - smoothstep(0.85, 2.75, footprint);
          float microFade = 1.0 - smoothstep(0.85, 2.75, footprint * 5.8);
          float strands = macroFade * 0.84 * band;
          strands += microFade * 0.30 * sin(phase * 5.8 + 0.55 * band + belly);
          float slope = macroFade * cos(phase);
          float fiberDiffuse = clamp(diffuse + uTissue.x * 0.52 * slope * (0.45 + 0.55 * belly), 0.0, 1.15);
          float wrap = max(0.0, (dot(normal, key) + 0.44) / 1.44);
          float contour = (1.0 - abs(normal.z)) * (1.0 - abs(normal.z));
          float form = (0.37 + 0.75 * fiberDiffuse + 0.82 * bounce - 0.13 * contour) * (0.93 + 0.125 * belly) * ao;
          float reliefAmt = mix(0.56 + 0.44 * belly, 0.42, tendon);
          light = form + uTissue.x * reliefAmt * strands;
          float specShift = clamp(reflectance + uTissue.x * 0.22 * slope, 0.0, 1.0);
          float muscleSheen = 0.70 * pow(specShift, 7.5) + 0.44 * pow(specShift, 28.0);
          float tendonSheen = 0.86 * pow(specShift, 13.0) + 0.52 * pow(specShift, 42.0);
          sheen = mix(muscleSheen, tendonSheen, tendon) * (0.45 + 0.55 * ao);
          vec3 collagen = mix(vec3(0.90, 0.82, 0.69), max(uColor, vec3(0.88, 0.80, 0.66)), 0.28 * uHighlight);
          baseColor = mix(uColor, collagen, tendon * 0.88);
          sss = vec3(0.092, 0.020, 0.014) * (1.0 - tendon) * wrap * (1.0 - 0.65 * diffuse) * ao;
        }
      }
      if (uTissue.x < 0.0) {
        if (uTissue.x < -2.5) {
          // Luminous 3D neural tissue: clear cylindrical form and fresnel rim on fine nerve trunks.
          float rim = pow(1.0 - abs(normal.z), 1.75);
          light = 0.56 + 0.58 * diffuse + 1.2 * bounce + 0.32 * rim;
          sheen = 0.88 * pow(reflectance, 16.0);
        } else if (uTissue.x < -1.5) {
          // Cortical bone & fibrocartilage: inter-bone crevice AO, shaft-to-epiphysis tone, and disc rings.
          float ao = 1.0 - 0.92 * vTexture.x;
          if (vTexture.y < -5.0) {
            float rings = 0.032 * sin(-vTexture.y);
            light = (0.50 + 0.64 * diffuse + 1.15 * bounce + 0.14 * edge) * ao + rings;
            sheen = 0.68 * pow(reflectance, 14.0);
          } else {
            float epiphysis = vTexture.y * vTexture.y;
            float periosteum = 1.03 - 0.09 * epiphysis;
            light = (0.45 + 0.72 * diffuse + 1.25 * bounce + 0.11 * edge) * ao * periosteum;
            sheen = 0.52 * pow(reflectance, 15.0) + 0.34 * pow(reflectance, 44.0);
          }
        } else {
          float grain = 0.025*sin(vTexture.y) + 0.012*sin(vTexture.y*2.24);
          light = (0.42 + 0.75*diffuse + bounce - edge*0.08)*(1.0-1.2*vTexture.x) + grain;
          sheen = 1.15*pow(reflectance,12.0) + 0.68*pow(reflectance,46.0);
        }
      }
      if (uHighlight > 0.5) light = 0.45 + 0.53 * light + 0.27 * edge;
      vec3 surface = baseColor * light + sss + vec3(0.105, 0.082, 0.064) * sheen;
      // The front surface stays more visible at grazing angles.
      float opacity = mix(uWallOpacity, 1.0, 0.58 * edge);
      gl_FragColor = vec4(surface * opacity, opacity);
    }
  `;

  let geometry;

  function webglRenderer(canvas) {
    const gl = canvas.getContext("webgl", {
      antialias: true,
      alpha: true,
      depth: true,
      preserveDrawingBuffer: true
    });
    if (!gl) return null;
    geometry ??= readAtlas();
    const program = gl.createProgram();
    const shaders = [];
    const derivatives = gl.getExtension("OES_standard_derivatives");
    const fragment = (derivatives ? "#extension GL_OES_standard_derivatives : enable\n#define HAS_DERIV 1\n" : "") + fragmentCode;
    for (const [type, code] of [[gl.VERTEX_SHADER, vertexCode], [gl.FRAGMENT_SHADER, fragment]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, code);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.warn("3D anatomy shader failed to compile:", gl.getShaderInfoLog(shader));
        gl.deleteShader(shader);
        shaders.forEach(item => gl.deleteShader(item));
        gl.deleteProgram(program);
        return null;
      }
      gl.attachShader(program, shader);
      shaders.push(shader);
    }
    gl.linkProgram(program);
    shaders.forEach(shader => gl.deleteShader(shader));
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return null;
    }
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    const vertices = geometry.elements ? geometry.points : geometry.vertices;
    const extra = geometry.muscleExtra;
    const shaded = new Float32Array(vertices.length / 6 * 10);
    for (let from = 0, to = 0; from < vertices.length; from += 6, to += 10) {
      for (let i = 0; i < 6; i += 1) shaded[to + i] = vertices[from + i];
      const rawIdx = geometry.elements ? from : geometry.indices[from / 6];
      const material = rawIdx / 3;
      shaded[to + 6] = geometry.materials[material];
      shaded[to + 7] = geometry.materials[material + 1];
      if (extra) {
        shaded[to + 8] = extra[material];
        shaded[to + 9] = extra[material + 1];
      }
    }
    gl.bufferData(gl.ARRAY_BUFFER, shaded, gl.STATIC_DRAW);
    const elementBuffer = geometry.elements && gl.createBuffer();
    if (elementBuffer) {
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, elementBuffer);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, geometry.elements, gl.STATIC_DRAW);
    }
    gl.useProgram(program);
    const attributes = [];
    for (const [name, size, byteOffset] of [["aPosition", 3, 0], ["aNormal", 3, 12], ["aTexture", 4, 24]]) {
      const location = gl.getAttribLocation(program, name);
      attributes.push([location, size, byteOffset]);
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location, size, gl.FLOAT, false, 40, byteOffset);
    }
    const beat = gl.getUniformLocation(program, "uBeat");
    const atrial = gl.getAttribLocation(program, "aAtrial");
    const ventricular = gl.getAttribLocation(program, "aVentricular");
    const strokes = geometry.strokes && gl.createBuffer();
    if (strokes) {
      gl.bindBuffer(gl.ARRAY_BUFFER, strokes);
      gl.bufferData(gl.ARRAY_BUFFER, geometry.strokes, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    }
    const angle = gl.getUniformLocation(program, "uAngle");
    const size = gl.getUniformLocation(program, "uSize");
    const center = gl.getUniformLocation(program, "uCenter");
    const color = gl.getUniformLocation(program, "uColor");
    const picking = gl.getUniformLocation(program, "uPick");
    const highlight = gl.getUniformLocation(program, "uHighlight");
    const opacity = gl.getUniformLocation(program, "uWallOpacity");
    const tissue = gl.getUniformLocation(program, "uTissue");
    const depthBias = gl.getUniformLocation(program, "uDepthBias");
    const fiberCenter = gl.getUniformLocation(program, "uFiberCenter");
    const fiberL = gl.getUniformLocation(program, "uFiberL");
    const fiberW = gl.getUniformLocation(program, "uFiberW");
    const fiberD = gl.getUniformLocation(program, "uFiberD");
    const fiberParams = gl.getUniformLocation(program, "uFiberParams");
    gl.uniform1f(depthBias, 0);
    gl.uniform3f(fiberParams, 0, 0, 0);
    const debugInfo = gl.getExtension("WEBGL_debug_renderer_info");
    const rendererInfo = debugInfo ? String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || "") : "";
    const softwareGL = /SwiftShader|llvmpipe|Software|softpipe|Microsoft Basic Render/i.test(rendererInfo);
    let redraw = null;
    // Zoom-adaptive refinement of muscle meshes (curved subdivision built in idle time).
    const detail = geometry.atlas && window.NSCAMuscleDetail
      ? window.NSCAMuscleDetail.createCache(gl, geometry, {
          uint32: !!gl.getExtension("OES_element_index_uint"),
          paced: softwareGL,
          onReady: () => redraw?.()
        })
      : null;
    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(0, 0, 0, 0);

    // Conservative screen-space test of a range's bounding box, mirroring the vertex shader rotation.
    function onScreen(range, frame, yaw, pitch, sx, sy) {
      const cy = Math.cos(yaw), syaw = Math.sin(yaw), cx = Math.cos(pitch), spitch = Math.sin(pitch);
      let loX = Infinity, hiX = -Infinity, loY = Infinity, hiY = -Infinity;
      for (let corner = 0; corner < 8; corner++) {
        const px = (corner & 1 ? range.max[0] : range.min[0]) - frame.center[0];
        const py = (corner & 2 ? range.max[1] : range.min[1]) - frame.center[1];
        const pz = (corner & 4 ? range.max[2] : range.min[2]) - frame.center[2];
        const qx = cy * px + syaw * pz;
        const qz = -syaw * px + cy * pz;
        const ry = cx * py - spitch * qz;
        loX = Math.min(loX, qx * sx); hiX = Math.max(hiX, qx * sx);
        loY = Math.min(loY, ry * sy); hiY = Math.max(hiY, ry * sy);
      }
      return hiX > -1 && loX < 1 && hiY > -1 && loY < 1;
    }

    function draw(state, pick = false) {
      const { yaw, pitch } = state;
      const viewportAspect = canvas.width / canvas.height;
      const frame = framing(state, viewportAspect);
      const scale = frame.scale;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      if (pick) gl.disable(gl.DITHER);
      gl.uniform1f(picking, Number(pick));
      gl.uniform2f(angle, yaw, pitch);
      gl.uniform2f(size, scale / viewportAspect, scale);
      gl.uniform3fv(center, frame.center);
      // Refinement uploads happen between frames and change buffer bindings; restore the shared ones.
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      if (elementBuffer) gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, elementBuffer);
      if (detail && !pick) detail.beginFrame();
      const pixelsPerUnit = scale * canvas.height / 2;
      let boundDetail = null;
      let fiberActive = false;
      const cardiac = state.layer === "cardiac" && strokes;
      gl.uniform2f(beat, state.atrial || 0, state.ventricular || 0);
      if (cardiac) {
        gl.enableVertexAttribArray(atrial);
        gl.enableVertexAttribArray(ventricular);
      } else {
        gl.disableVertexAttribArray(atrial);
        gl.disableVertexAttribArray(ventricular);
      }
      const boneGlass = state.layer === "bone" && state.canalSeeThrough && (state.nerveMode || "all") !== "none";
      const muscleGlass = state.layer === "muscle" &&
        frame.visible.some(r => r.layer === "muscle" && surfaceStyle(r, state, frame.foreground).opacity < 0.99);
      const layerGlass = boneGlass || muscleGlass;
      const translucent = state.seeThrough || !!frame.foreground || layerGlass;
      if (!translucent) gl.uniform1f(opacity, 1);
      const useHighlight = state.highlightCardiac || state.layer === "bone" || state.layer === "muscle";
      if (!useHighlight) gl.uniform1f(highlight, 0);

      let drawList = frame.visible;
      let glassSplit = -1;
      if (layerGlass) {
        const solid = [], glass = [], bones = [];
        for (const r of frame.visible) {
          const st = surfaceStyle(r, state, frame.foreground);
          if (st.opacity < 0.99) glass.push(r);
          else if (muscleGlass && r.layer === "bone") bones.push(r);
          else solid.push(r);
        }
        // In pick mode draw translucent outer layer first, clear depth, then write skeleton depth barrier + opaque deep targets;
        // in visual mode draw opaque core/skeleton/deep structures first, then blend translucent glass layer over them.
        if (pick) {
          drawList = [...glass, ...bones, ...solid];
          glassSplit = glass.length;
        } else {
          drawList = [...bones, ...solid, ...glass];
          glassSplit = bones.length + solid.length;
        }
      }

      let colorMasked = false;
      for (let idx = 0; idx < drawList.length; idx++) {
        const range = drawList[idx];
        if (layerGlass && idx === glassSplit) {
          if (pick) {
            gl.clear(gl.DEPTH_BUFFER_BIT);
          } else {
            gl.enable(gl.BLEND);
            gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
            gl.depthMask(false);
          }
        }
        if (range === frame.foreground) gl.clear(gl.DEPTH_BUFFER_BIT);
        // Background bones inside the muscle view act as depth-only barriers during picking so clicks stay on muscles.
        const depthOnlyPick = pick && state.layer === "muscle" && range.layer === "bone";
        if (depthOnlyPick !== colorMasked) {
          colorMasked = depthOnlyPick;
          gl.colorMask(!colorMasked, !colorMasked, !colorMasked, !colorMasked);
        }
        if (pick) {
          const hit = range.number + 1;
          gl.uniform3f(color, (hit & 255) / 255, (hit >> 8) / 255, 0);
        } else {
          const style = surfaceStyle(range, state, frame.foreground);
          gl.uniform3fv(color, style.color);
          if (translucent) gl.uniform1f(opacity, style.opacity);
          if (useHighlight) gl.uniform1f(highlight, Number(style.highlighted));
        }
        const texture = range.texture || 0;
        const footprint = texture && !derivatives
          ? 125 / Math.max(1, Math.max(range.max[0] - range.min[0], range.max[2] - range.min[2]) * scale * canvas.height / 2)
          : 0;
        const tissueMode = cardiac ? -1 : range.isNerve ? -3 : (range.layer === "bone" && geometry.atlas ? -2 : texture);
        gl.uniform2f(tissue, tissueMode, footprint);
        gl.uniform1f(depthBias, (range.depthBias || 0) * 0.13);
        const fb = !pick && tissueMode > 0 && range.fiber;
        if (fb && fb.uCenter) {
          gl.uniform3fv(fiberCenter, fb.uCenter);
          gl.uniform3fv(fiberL, fb.uL);
          gl.uniform3fv(fiberW, fb.uW);
          gl.uniform3fv(fiberD, fb.uD);
          gl.uniform3f(fiberParams, fb.archCode, fb.freqPi, pixelsPerUnit);
          fiberActive = true;
        } else if (fiberActive) {
          gl.uniform3f(fiberParams, 0, 0, 0);
          fiberActive = false;
        }
        if (cardiac) {
          gl.bindBuffer(gl.ARRAY_BUFFER, strokes);
          gl.vertexAttribPointer(atrial, 3, gl.FLOAT, false, 24, range.strokeOffset*4);
          gl.vertexAttribPointer(ventricular, 3, gl.FLOAT, false, 24, range.strokeOffset*4+12);
          gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        }
        // Close-up muscles use a curved, subdivided mesh once it has been built.
        let refined = null;
        if (detail && range.layer === "muscle" && range.fiber) {
          const level = detail.level(range, pixelsPerUnit);
          if (level > 0 && onScreen(range, frame, yaw, pitch, scale / viewportAspect, scale)) {
            refined = detail.get(range, level, !pick);
          }
        }
        if (refined) {
          if (boundDetail !== refined) {
            gl.bindBuffer(gl.ARRAY_BUFFER, refined.buffer);
            gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, refined.elements);
            for (const [location, size, byteOffset] of attributes) {
              gl.vertexAttribPointer(location, size, gl.FLOAT, false, 40, byteOffset);
            }
            boundDetail = refined;
          }
          gl.drawElements(gl.TRIANGLES, refined.count, refined.type, 0);
          continue;
        }
        if (boundDetail) {
          gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
          gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, elementBuffer);
          boundDetail = null;
        }
        if (elementBuffer) {
          for (const [location, size, byteOffset] of attributes) {
            gl.vertexAttribPointer(location, size, gl.FLOAT, false, 40, range.pointStart / 6 * 40 + byteOffset);
          }
          gl.drawElements(gl.TRIANGLES, range.count, gl.UNSIGNED_SHORT, range.first * 2);
        } else gl.drawArrays(gl.TRIANGLES, range.first, range.count);
      }
      if (boundDetail) {
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, elementBuffer);
      }
      if (fiberActive) gl.uniform3f(fiberParams, 0, 0, 0);
      gl.uniform1f(depthBias, 0);
      if (colorMasked) gl.colorMask(true, true, true, true);
      if (layerGlass && !pick) {
        gl.depthMask(true);
        gl.disable(gl.BLEND);
      }
      if (pick) gl.enable(gl.DITHER);
    }

    return {
      webgl: true,
      paced: softwareGL,
      draw,
      // mount() installs its draw so newly refined close-up meshes appear without user input.
      setRedraw(fn) {
        redraw = fn;
      },
      detailStats: () => detail?.stats() || null,
      pick(state, x, y) {
        const rect = canvas.getBoundingClientRect();
        const pixels = new Uint8Array(4);
        draw(state, true);
        gl.readPixels(
          Math.max(0, Math.min(canvas.width - 1, Math.floor((x - rect.left) * canvas.width / rect.width))),
          Math.max(0, Math.min(canvas.height - 1, canvas.height - 1 - Math.floor((y - rect.top) * canvas.height / rect.height))),
          1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixels
        );
        draw(state);
        return geometry.ranges[pixels[0] + 256 * pixels[1] - 1];
      },
      dispose() {
        redraw = null;
        detail?.dispose();
        gl.deleteBuffer(buffer);
        if (strokes) gl.deleteBuffer(strokes);
        if (elementBuffer) gl.deleteBuffer(elementBuffer);
        gl.deleteProgram(program);
        gl.getExtension("WEBGL_lose_context")?.loseContext();
      }
    };
  }

  function softwareRenderer(canvas) {
    const context = canvas.getContext("2d");
    if (!context) return null;
    const scratch = canvas.ownerDocument.createElement("canvas");
    const surface = scratch.getContext("2d");
    if (!surface) return null;
    geometry ??= readAtlas();
    const model = geometry.points;
    const { indices, materials, muscleExtra } = geometry;
    const keyLight = normalize([-.42, .78, .89]);
    const sideLight = normalize([.79, -.12, -.60]);
    const specularLight = normalize([keyLight[0], keyLight[1], keyLight[2] + 1]);
    const projected = new Float32Array(model.length);
    let pixelData, depthData, hitData, width, height, last;

    function fiberFilter(footprint) {
      const t = Math.max(0, Math.min(1, (footprint - .85) / 1.9));
      return 1 - t * t * (3 - 2 * t);
    }

    function draw(state) {
      const { yaw, pitch, zoom, layer, active, preview } = state;
      const sampling = Math.min(1, 520 / canvas.height, 610 / canvas.width);
      const nextWidth = Math.max(1, Math.round(canvas.width * sampling));
      const nextHeight = Math.max(1, Math.round(canvas.height * sampling));
      if (nextWidth !== width || nextHeight !== height) {
        width = scratch.width = nextWidth;
        height = scratch.height = nextHeight;
        pixelData = surface.createImageData(width, height);
        depthData = new Float32Array(width * height);
        hitData = new Uint16Array(width * height);
        last = null;
      }
      const frameState = [yaw, pitch, zoom, layer, active, preview, state.element, state.side, state.mode,
        canvas.width, canvas.height, state.atrial, state.ventricular, state.seeThrough, state.highlightCardiac,
        state.nerveMode, state.canalSeeThrough, state.spineLevel, state.muscleDepth, state.muscleAction, state.hoverCode];
      if (last && frameState.every((value, index) => value === last[index])) {
        return;
      }
      last = frameState;
      const pixels = pixelData.data;
      pixels.fill(0);
      depthData.fill(-Infinity);
      hitData.fill(0);
      const frame = framing(state, width / height);
      const scale = frame.scale * height / 2;
      const cy = Math.cos(yaw);
      const sy = Math.sin(yaw);
      const cx = Math.cos(pitch);
      const sx = Math.sin(pitch);
      const center = frame.center;
      const strokes = layer === "cardiac" && geometry.strokes;
      const boneGlass = layer === "bone" && state.canalSeeThrough && (state.nerveMode || "all") !== "none";
      const muscleGlass = layer === "muscle" &&
        frame.visible.some(r => r.layer === "muscle" && surfaceStyle(r, state, frame.foreground).opacity < .99);
      const layerGlass = boneGlass || muscleGlass;
      const orderedRanges = layerGlass
        ? [...frame.visible.filter(r => r.layer === "bone" && surfaceStyle(r, state, frame.foreground).opacity >= .99),
           ...frame.visible.filter(r => r.layer !== "bone" && surfaceStyle(r, state, frame.foreground).opacity >= .99),
           ...frame.visible.filter(r => surfaceStyle(r, state, frame.foreground).opacity < .99)]
        : frame.visible;
      for (const range of orderedRanges) {
        if (range === frame.foreground) depthData.fill(-Infinity);
        const { first, count, pointStart, pointEnd } = range;
        const { color: tone, opacity, highlighted } = surfaceStyle(range, state, frame.foreground);
        const glassPass = layerGlass && opacity < .99;
        const scaffoldBone = layer === "muscle" && range.layer === "bone";
        const texture = range.texture || 0;
        const identifier = scaffoldBone ? 0 : range.number + 1;
        for (let i = pointStart; i < pointEnd; i += 6) {
          let x = model[i] - center[0];
          let y = model[i + 1] - center[1];
          let z = model[i + 2] - center[2];
          if (strokes) {
            const j = i - pointStart + range.strokeOffset;
            x += state.atrial*strokes[j] + state.ventricular*strokes[j+3];
            y += state.atrial*strokes[j+1] + state.ventricular*strokes[j+4];
            z += state.atrial*strokes[j+2] + state.ventricular*strokes[j+5];
          }
          const front = -sy * x + cy * z;
          const normalFront = -sy * model[i + 3] + cy * model[i + 5];
          const normalZ = sx * model[i + 4] + cx * normalFront;
          const facing = texture ? Math.max(-1, Math.min(1, normalZ * 8)) : 1;
          const nx = (cy * model[i + 3] + sy * model[i + 5]) * facing;
          const ny = (cx * model[i + 4] - sx * normalFront) * facing;
          const nz = texture ? Math.abs(normalZ) : normalZ;
          const diffuse = Math.max(0, nx * keyLight[0] + ny * keyLight[1] + nz * keyLight[2]);
          const reflection = Math.max(0, nx * specularLight[0] + ny * specularLight[1] + nz * specularLight[2]);
          const edge = 1 - Math.abs(nz);
          projected[i] = width / 2 + (cy * x + sy * z) * scale;
          projected[i + 1] = height / 2 - (cx * y - sx * front) * scale;
          projected[i + 2] = sx * y + cx * front + (range.depthBias || 0);
          if (opacity < 1) projected[i + 5] = opacity + (1 - opacity) * .58 * Math.max(0, edge)**3;
          if (texture) {
            const bounce = .09 * Math.max(0, nx * sideLight[0] + ny * sideLight[1] + nz * sideLight[2]);
            const mIdx = i / 3;
            const belly = materials[mIdx + 1];
            const ao = muscleExtra ? 1 - .86 * muscleExtra[mIdx] : 1;
            const tendon = muscleExtra ? muscleExtra[mIdx + 1] : 0;
            const light = (.37 + .75 * diffuse + .82 * bounce - .13 * edge * edge) * (.93 + .125 * belly) * ao;
            projected[i + 3] = light;
            const mSheen = .70 * reflection ** 7.5 + .44 * reflection ** 28;
            const tSheen = .86 * reflection ** 13 + .52 * reflection ** 42;
            projected[i + 4] = (mSheen * (1 - tendon) + tSheen * tendon) * (.45 + .55 * ao);
          } else if (strokes) {
            const grain = .025*Math.sin(materials[i/3+1]);
            projected[i + 3] = (.43 + .75*diffuse - .08*edge**3)*(1-1.2*materials[i/3]) + grain;
            projected[i + 4] = 1.15*reflection**12 + .68*reflection**46;
          } else if (range.isNerve) {
            const bounce = .09 * Math.max(0, nx * sideLight[0] + ny * sideLight[1] + nz * sideLight[2]);
            projected[i + 3] = .56 + .58 * diffuse + 1.2 * bounce + .32 * Math.max(0, edge) ** 1.75;
            projected[i + 4] = .88 * reflection ** 16;
          } else if (range.layer === "bone" && geometry.atlas) {
            const bounce = .09 * Math.max(0, nx * sideLight[0] + ny * sideLight[1] + nz * sideLight[2]);
            const ao = 1 - .92 * materials[i / 3];
            const m1 = materials[i / 3 + 1];
            if (m1 < -5) {
              projected[i + 3] = (.50 + .64 * diffuse + 1.15 * bounce + .14 * edge ** 3) * ao + .032 * Math.sin(-m1);
              projected[i + 4] = .68 * reflection ** 14;
            } else {
              projected[i + 3] = (.45 + .72 * diffuse + 1.25 * bounce + .11 * edge ** 3) * ao * (1.03 - .09 * m1 * m1);
              projected[i + 4] = .52 * reflection ** 15 + .34 * reflection ** 44;
            }
          } else {
            projected[i + 3] = .49 + .65 * diffuse + .08 * edge ** 3;
            projected[i + 4] = reflection ** 16;
          }
          if (highlighted) projected[i + 3] = .45 + .53 * projected[i + 3] + .27 * Math.max(0, edge) ** 3;
        }

        const end = first + count;
        const collR = highlighted ? Math.max(tone[0], .88) * .28 + .90 * .72 : .90;
        const collG = highlighted ? Math.max(tone[1], .80) * .28 + .82 * .72 : .82;
        const collB = highlighted ? Math.max(tone[2], .66) * .28 + .69 * .72 : .69;
        for (let triangle = first; triangle < end; triangle += 3) {
          const firstPoint = indices[triangle];
          const secondPoint = indices[triangle + 1];
          const thirdPoint = indices[triangle + 2];
          const ax = projected[firstPoint];
          const ay = projected[firstPoint + 1];
          const bx = projected[secondPoint];
          const by = projected[secondPoint + 1];
          const cX = projected[thirdPoint];
          const cY = projected[thirdPoint + 1];
          const denominator = (by - cY) * (ax - cX) + (cX - bx) * (ay - cY);
          if (Math.abs(denominator) < .0001) continue;
          const startX = Math.max(0, Math.floor(Math.min(ax, bx, cX)));
          const endX = Math.min(width, Math.ceil(Math.max(ax, bx, cX)));
          const startY = Math.max(0, Math.floor(Math.min(ay, by, cY)));
          const endY = Math.min(height, Math.ceil(Math.max(ay, by, cY)));
          if (startX >= endX || startY >= endY) continue;
          let fiber = 0, fineFiber = 0, phaseA = 0, phaseB = 0, phaseC = 0, bellyA = 0, bellyB = 0, bellyC = 0;
          let tendA = 0, tendB = 0, tendC = 0;
          if (texture) {
            const ma = firstPoint / 3, mb = secondPoint / 3, mc = thirdPoint / 3;
            phaseA = materials[ma];
            phaseB = materials[mb];
            phaseC = materials[mc];
            bellyA = materials[ma + 1];
            bellyB = materials[mb + 1];
            bellyC = materials[mc + 1];
            if (muscleExtra) {
              tendA = muscleExtra[ma + 1];
              tendB = muscleExtra[mb + 1];
              tendC = muscleExtra[mc + 1];
            }
            const dX = ((by - cY) * (phaseA - phaseC) + (cY - ay) * (phaseB - phaseC)) / denominator;
            const dY = ((cX - bx) * (phaseA - phaseC) + (ax - cX) * (phaseB - phaseC)) / denominator;
            const footprint = Math.abs(dX) + Math.abs(dY);
            fiber = texture * .84 * fiberFilter(footprint);
            fineFiber = texture * .30 * fiberFilter(footprint * 5.8);
          }
          for (let y = startY; y < endY; y += 1) {
            const shiftedY = y + .5 - cY;
            for (let x = startX; x < endX; x += 1) {
              const shiftedX = x + .5 - cX;
              const a = ((by - cY) * shiftedX + (cX - bx) * shiftedY) / denominator;
              const b = ((cY - ay) * shiftedX + (ax - cX) * shiftedY) / denominator;
              const c = 1 - a - b;
              if (a < 0 || b < 0 || c < 0) continue;
              const index = y * width + x;
              const depth = a * projected[firstPoint + 2] + b * projected[secondPoint + 2] + c * projected[thirdPoint + 2];
              if (depth <= depthData[index]) continue;
              let light = a * projected[firstPoint + 3] + b * projected[secondPoint + 3] + c * projected[thirdPoint + 3];
              let tMix = 0;
              if (texture) {
                const tendon = a * tendA + b * tendB + c * tendC;
                tMix = tendon * .88;
                if (fiber > .002) {
                  const phase = a * phaseA + b * phaseB + c * phaseC;
                  const belly = a * bellyA + b * bellyB + c * bellyC;
                  const band = Math.sin(phase);
                  const fine = fineFiber > .002 ? fineFiber * Math.sin(phase * 5.8 + .55 * band + belly) : 0;
                  const reliefAmt = (.56 + .44 * belly) * (1 - tendon) + .42 * tendon;
                  light += reliefAmt * (fiber * band + fine);
                }
              }
              const shine = a * projected[firstPoint + 4] + b * projected[secondPoint + 4] + c * projected[thirdPoint + 4];
              const br = tone[0] * (1 - tMix) + collR * tMix;
              const bg = tone[1] * (1 - tMix) + collG * tMix;
              const bb = tone[2] * (1 - tMix) + collB * tMix;
              const sss = texture ? (1 - tMix) * .038 : 0;
              const sr = Math.min(255, Math.max(0, (br * light + sss + .105 * shine) * 255));
              const sg = Math.min(255, Math.max(0, (bg * light + sss * .22 + .082 * shine) * 255));
              const sb = Math.min(255, Math.max(0, (bb * light + sss * .15 + .064 * shine) * 255));
              if (glassPass) {
                const sa = clamp(a * projected[firstPoint + 5] + b * projected[secondPoint + 5] + c * projected[thirdPoint + 5], 0, 1);
                const da = pixels[index * 4 + 3] / 255;
                const outA = sa + da * (1 - sa);
                if (outA > 0.001) {
                  pixels[index * 4] = (sr * sa + pixels[index * 4] * da * (1 - sa)) / outA;
                  pixels[index * 4 + 1] = (sg * sa + pixels[index * 4 + 1] * da * (1 - sa)) / outA;
                  pixels[index * 4 + 2] = (sb * sa + pixels[index * 4 + 2] * da * (1 - sa)) / outA;
                  pixels[index * 4 + 3] = outA * 255;
                }
                if (identifier && !hitData[index]) hitData[index] = identifier;
              } else {
                depthData[index] = depth;
                if (identifier) hitData[index] = identifier;
                pixels[index * 4] = sr;
                pixels[index * 4 + 1] = sg;
                pixels[index * 4 + 2] = sb;
                pixels[index * 4 + 3] = opacity === 1 ? 255 :
                  255 * (a * projected[firstPoint + 5] + b * projected[secondPoint + 5] + c * projected[thirdPoint + 5]);
              }
            }
          }
        }
      }
      surface.putImageData(pixelData, 0, 0);
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.drawImage(scratch, 0, 0, canvas.width, canvas.height);
    }

    return {
      paced: true,
      draw,
      pick(state, clientX, clientY) {
        draw(state);
        const { left, top, width: rectWidth, height: rectHeight } = canvas.getBoundingClientRect();
        const x = Math.floor((clientX - left) * width / rectWidth);
        const y = Math.floor((clientY - top) * height / rectHeight);
        if (x < 0 || y < 0 || x >= width || y >= height) return undefined;
        return geometry.ranges[hitData[y * width + x] - 1];
      },
      dispose() {
        scratch.width = scratch.height = 1;
      }
    };
  }

  function renderer(canvas) {
    return webglRenderer(canvas) || softwareRenderer(canvas);
  }

  function resizeCanvas(canvas, draw) {
    function resize() {
      const rect = canvas.getBoundingClientRect();
      const scale = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(1, Math.round(rect.width * scale));
      const height = Math.max(1, Math.round(rect.height * scale));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      draw();
    }
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    return () => observer.disconnect();
  }

  const atlasGroups = {
    muscle: ["neck", "shoulder", "cuff", "chest", "serratus", "back", "lats", "biceps", "triceps", "forearm",
      "intrinsicHand", "core", "spine", "hip", "deepHip", "adductors", "sartorius", "quadriceps",
      "hamstrings", "popliteus", "calf", "shin", "intrinsicFoot"],
    bone: ["spine", "cervical", "thoracic", "lumbar", "sacrum", "spinalNerves", "skull", "ribs",
      "scapula", "humerus", "radius", "hand", "pelvis", "femur", "knee", "tibia", "foot"],
    cardiac: ["heart", "atria", "aorta", "pulmonary", "caval", "coronary", "cardiacVeins"]
  };
  const localNames = {
    "acromial part of deltoid": "三角肌肩峰部", "clavicular part of deltoid": "三角肌锁骨部", "spinal part of deltoid": "三角肌肩胛冈部",
    "abdominal part of pectoralis major": "胸大肌腹部", "sternocostal part of pectoralis major": "胸大肌胸肋部",
    "clavicular part of pectoralis major": "胸大肌锁骨部", "pectoralis minor": "胸小肌", subclavius: "锁骨下肌",
    "serratus anterior": "前锯肌", "infraspinatus muscle": "冈下肌", subscapularis: "肩胛下肌", supraspinatus: "冈上肌",
    "teres minor": "小圆肌", "teres major": "大圆肌", "latissimus dorsi": "背阔肌", "ascending part of trapezius": "斜方肌下束",
    "descending part of trapezius": "斜方肌上束", "transverse part of trapezius": "斜方肌中束",
    "levator scapulae": "肩胛提肌", "rhomboid major": "大菱形肌", "rhomboid minor": "小菱形肌",
    "serratus posterior inferior": "下后锯肌", "serratus posterior superior": "上后锯肌",
    "long head of biceps brachii": "肱二头肌长头", "short head of biceps brachii": "肱二头肌短头",
    brachialis: "肱肌", coracobrachialis: "喙肱肌", brachioradialis: "肱桡肌", anconeus: "肘肌",
    "medial head of triceps brachii": "肱三头肌内侧头", "lateral head of triceps brachii": "肱三头肌外侧头",
    "long head of triceps brachii": "肱三头肌长头", "external oblique": "腹外斜肌", "rectus abdominis": "腹直肌", "linea alba": "腹白线",
    "flexor retinaculum of wrist": "腕屈肌支持带", "extensor carpi ulnaris": "尺侧腕伸肌",
    "extensor carpi radialis brevis": "桡侧腕短伸肌", "extensor carpi radialis longus": "桡侧腕长伸肌",
    "extensor digiti minimi": "小指伸肌", "extensor digitorum": "指伸肌", "extensor indicis": "示指伸肌",
    "extensor pollicis brevis": "拇短伸肌", "extensor pollicis longus": "拇长伸肌", "abductor pollicis longus": "拇长展肌",
    "flexor carpi radialis": "桡侧腕屈肌", "humeral head of flexor carpi ulnaris": "尺侧腕屈肌肱骨头",
    "ulnar head of flexor carpi ulnaris": "尺侧腕屈肌尺骨头", "palmaris longus": "掌长肌",
    "flexor digitorum superficialis": "指浅屈肌", "flexor digitorum profundus": "指深屈肌",
    "flexor pollicis longus": "拇长屈肌", "humeral head of pronator teres": "旋前圆肌肱骨头",
    "ulnar head of pronator teres": "旋前圆肌尺骨头", "pronator quadratus": "旋前方肌", supinator: "旋后肌",
    "abductor pollicis brevis": "拇短展肌", "flexor pollicis brevis": "拇短屈肌",
    "superficial head of flexor pollicis brevis": "拇短屈肌浅头", "opponens pollicis": "拇对掌肌",
    "oblique head of adductor pollicis": "拇收肌斜头", "transverse head of adductor pollicis": "拇收肌横头",
    "abductor digiti minimi of hand": "小指展肌", "flexor digiti minimi brevis of hand": "小指短屈肌",
    "opponens digiti minimi of hand": "小指对掌肌", "set of lumbricals of hand": "手蚓状肌群",
    "set of dorsal interossei of hand": "手骨间背侧肌群", "set of palmar interossei of hand": "手骨间掌侧肌群",
    "iliocostalis cervicis": "颈髂肋肌", "iliocostalis thoracis": "胸髂肋肌", "iliocostalis lumborum": "腰髂肋肌",
    "longissimus capitis": "头最长肌", "longissimus cervicis": "颈最长肌", "longissimus thoracis": "胸最长肌",
    spinalis: "棘肌", "spinalis thoracis": "胸棘肌", "semispinalis capitis": "头半棘肌",
    "semispinalis cervicis": "颈半棘肌", "semispinalis thoracis": "胸半棘肌",
    "splenius capitis": "头夹肌", "splenius cervicis": "颈夹肌",
    "cervical rotator": "颈回旋肌", "thoracic rotator": "胸回旋肌", "lumbar rotator": "腰回旋肌",
    "interspinalis thoracis": "胸棘间肌", "set of interspinales cervicis": "颈棘间肌群", "set of interspinales lumborum": "腰棘间肌群",
    "lateral lumbar intertransversarius": "腰横突间外侧肌", "medial lumbar intertransversarius": "腰横突间内侧肌",
    "set of anterior cervical intertransversarii": "颈前横突间肌群", "set of posterior cervical intertransversarii": "颈后横突间肌群",
    "gluteus maximus": "臀大肌", "gluteus medius": "臀中肌", "gluteus minimus": "臀小肌", "tensor fasciae latae": "阔筋膜张肌",
    "iliotibial tract": "髂胫束", "psoas major": "腰大肌", iliacus: "髂肌", piriformis: "梨状肌", sartorius: "缝匠肌",
    "obturator externus": "闭孔外肌", "obturator internus": "闭孔内肌", "quadratus femoris": "股方肌",
    "gemellus inferior": "下孖肌", "gemellus superior": "上孖肌", gracilis: "股薄肌", pectineus: "耻骨肌",
    "adductor longus": "长收肌", "adductor brevis": "短收肌", "adductor magnus": "大收肌", "adductor minimus": "小收肌",
    "rectus femoris": "股直肌", "vastus intermedius": "股中间肌", "vastus lateralis": "股外侧肌", "vastus medialis": "股内侧肌",
    "long head of biceps femoris": "股二头肌长头", "short head of biceps femoris": "股二头肌短头",
    semitendinosus: "半腱肌", semimembranosus: "半膜肌", popliteus: "腘肌", "calcaneal tendon": "跟腱", soleus: "比目鱼肌",
    "lateral head of gastrocnemius": "腓肠肌外侧头", "medial head of gastrocnemius": "腓肠肌内侧头", plantaris: "跖肌",
    "tibialis anterior": "胫骨前肌", "tibialis posterior": "胫骨后肌", "fibularis brevis": "腓骨短肌", "fibularis longus": "腓骨长肌",
    "fibularis tertius": "第三腓骨肌", "extensor digitorum longus": "趾长伸肌", "flexor digitorum longus": "趾长屈肌",
    "extensor hallucis longus": "踇长伸肌", "flexor hallucis longus": "踇长屈肌",
    "abductor hallucis": "踇展肌", "extensor hallucis brevis": "踇短伸肌",
    "medial head of flexor hallucis brevis": "踇短屈肌内侧头", "lateral head of flexor hallucis brevis": "踇短屈肌外侧头",
    "oblique head of adductor hallucis": "踇收肌斜头", "transverse head of adductor hallucis": "踇收肌横头",
    "flexor digitorum brevis": "趾短屈肌", "flexor accessorius": "跖方肌（趾长屈肌副肌）",
    "abductor digiti minimi of foot": "小趾展肌", "flexor digiti minimi brevis of foot": "小趾短屈肌",
    "opponens digiti minimi of foot": "小趾对跖肌",
    "first lumbrical of foot": "足第 1 蚓状肌", "second lumbrical of foot": "足第 2 蚓状肌",
    "third lumbrical of foot": "足第 3 蚓状肌", "fourth lumbrical of foot": "足第 4 蚓状肌",
    "first plantar interosseous of foot": "足第 1 骨间足底肌", "second plantar interosseous of foot": "足第 2 骨间足底肌",
    "third plantar interosseous of foot": "足第 3 骨间足底肌",
    sternocleidomastoid: "胸锁乳突肌", platysma: "颈阔肌", "scalenus anterior": "前斜角肌", "scalenus medius": "中斜角肌", "scalenus posterior": "后斜角肌",
    digastric: "二腹肌", "intermediate tendon": "二腹肌中间腱", geniohyoid: "颏舌骨肌", mylohyoid: "下颌舌骨肌", stylohyoid: "茎突舌骨肌",
    omohyoid: "肩胛舌骨肌", sternohyoid: "胸骨舌骨肌", sternothyroid: "胸骨甲状肌", thyrohyoid: "甲状舌骨肌",
    "longus capitis": "头长肌", "inferior oblique part of longus colli": "颈长肌下斜部",
    "superior oblique part of longus colli": "颈长肌上斜部", "vertical intermediate part of longus colli": "颈长肌垂直部",
    "rectus capitis anterior": "头前直肌", "rectus capitis lateralis": "头外侧直肌",
    "rectus capitis posterior major": "头后大直肌", "rectus capitis posterior minor": "头后小直肌",
    "obliquus capitis inferior": "头下斜肌", "obliquus capitis superior": "头上斜肌",
    frontal: "额部", "frontal bone": "额骨", mandible: "下颌骨", maxilla: "上颌骨", "occipital bone": "枕骨",
    "parietal bone": "顶骨", "temporal bone": "颞骨", "zygomatic bone": "颧骨", "nasal bone": "鼻骨",
    "hyoid bone": "舌骨", "sphenoid bone": "蝶骨", ethmoid: "筛骨", vomer: "犁骨", "palatine bone": "腭骨",
    "inferior nasal concha": "下鼻甲", "lacrimal bone": "泪骨", atlas: "寰椎", axis: "枢椎", sacrum: "骶骨",
    scapula: "肩胛骨", clavicle: "锁骨", humerus: "肱骨", radius: "桡骨", ulna: "尺骨", "hip bone": "髋骨",
    femur: "股骨", tibia: "胫骨", fibula: "腓骨", patella: "髌骨", manubrium: "胸骨柄", "body of sternum": "胸骨体", "xiphoid process": "剑突",
    scaphoid: "手舟骨", lunate: "月骨", triquetral: "三角骨", pisiform: "豌豆骨", trapezium: "大多角骨", trapezoid: "小多角骨",
    capitate: "头状骨", hamate: "钩骨", calcaneus: "跟骨", talus: "距骨", "cuboid bone": "骰骨", "navicular bone of foot": "足舟骨",
    "medial cuneiform bone": "内侧楔骨", "lateral cuneiform bone": "外侧楔骨", "intermediate cuneiform bone": "中间楔骨",
    "intervertebral disk": "椎间盘", "intervertebral disk of axis": "枢椎下椎间盘",
    "wall of ventricle": "心室壁", "wall of atrium": "心房壁", "ascending aorta": "升主动脉", "arch of aorta": "主动脉弓",
    "pulmonary trunk": "肺动脉干", "pulmonary artery": "肺动脉", "superior vena cava": "上腔静脉", "inferior vena cava": "下腔静脉",
    "coronary sinus": "冠状窦", "great cardiac vein": "心大静脉", "middle cardiac vein": "心中静脉", "small cardiac vein": "心小静脉",
    "trunk of coronary artery": "冠状动脉主干", "circumflex branch of coronary artery": "冠状动脉旋支",
    "trunk of anterior interventricular branch of coronary artery": "前室间支主干",
    "posterior interventricular branch of coronary artery": "后室间支", "marginal branch of coronary artery": "冠状动脉缘支",
    "conus artery": "圆锥动脉", "conus branch of anterior interventricular branch of coronary artery": "前室间支圆锥支",
    "diagonal branch of anterior descending branch of coronary artery": "前降支对角支",
    "first anterior branch of anterior interventricular branch of coronary artery": "前室间支第 1 前支",
    "second anterior branch of anterior interventricular branch of coronary artery": "前室间支第 2 前支",
    "third anterior branch of anterior interventricular branch of coronary artery": "前室间支第 3 前支",
    "first anterior ventricular branch of coronary artery": "冠状动脉第 1 室前支",
    "first posterior ventricular branch of coronary artery": "冠状动脉第 1 室后支",
    "first septal branch of posterior interventricular artery": "后室间支第 1 室间隔支",
    "second septal branch of posterior interventricular artery": "后室间支第 2 室间隔支"
  };

  function elementName(range) {
    if (range.cnName) return range.cnName;
    const raw = range.name.toLowerCase().trim();
    const n = raw.replace(/\b(left|right)\s*/g, "").replace(/\s+/g, " ").trim();
    let name = localNames[n];
    const ordinals = ["first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth", "eleventh", "twelfth"];
    const numbered = n.match(/^(?:intervertebral disk of )?(\w+) (rib|costal cartilage|metacarpal bone|metatarsal bone|cervical vertebra|thoracic vertebra|lumbar vertebra)$/);
    if (!name && numbered) {
      const number = ordinals.indexOf(numbered[1]) + 1;
      const isDisk = n.startsWith("intervertebral disk of ");
      const noun = {rib:"肋骨", "costal cartilage":"肋软骨", "metacarpal bone":"掌骨", "metatarsal bone":"跖骨",
        "cervical vertebra":"颈椎", "thoracic vertebra":"胸椎", "lumbar vertebra":"腰椎"}[numbered[2]];
      if (number) name = "第 " + number + " " + noun + (isDisk ? "椎间盘" : "");
    }
    if (!name) {
      const phalanx = n.match(/^(proximal|middle|distal) phalanx of (thumb|index finger|middle finger|ring finger|little finger|big toe|second toe|third toe|fourth toe|little toe)$/);
      if (phalanx) {
        const seg = { proximal: "近节", middle: "中节", distal: "远节" }[phalanx[1]];
        const digit = {
          thumb: "拇指指骨", "index finger": "食指指骨", "middle finger": "中指指骨",
          "ring finger": "环指指骨", "little finger": "小指指骨",
          "big toe": "踇趾趾骨", "second toe": "第 2 趾趾骨", "third toe": "第 3 趾趾骨",
          "fourth toe": "第 4 趾趾骨", "little toe": "小趾趾骨"
        }[phalanx[2]];
        name = digit.slice(0, -2) + seg + digit.slice(-2);
      } else if (n === "sesamoid bone of foot") {
        name = "足籽骨";
      } else {
        const tooth = n.match(/^(upper|lower) (?:(first|second|third) )?(?:(central|lateral) )?secondary (incisor|canine|premolar|molar) tooth$/);
        if (tooth) {
          const jaw = tooth[1] === "upper" ? "上颌" : "下颌";
          const ord = { first: "第一", second: "第二", third: "第三" }[tooth[2]] || "";
          const pos = { central: "中", lateral: "侧" }[tooth[3]] || "";
          const kind = { incisor: "切牙", canine: "尖牙", premolar: "前磨牙", molar: "磨牙" }[tooth[4]];
          name = jaw + ord + pos + kind;
        }
      }
    }
    return name ? (range.side === "left" ? "左" : range.side === "right" ? "右" : "") + name : range.name;
  }

  const clamp = (value, min, max) => Math.max(min, Math.min(value, max));
  const reverse = new Set(["back", "lats", "spine", "cervical", "thoracic", "lumbar", "sacrum", "spinalNerves", "triceps", "hip", "hamstrings", "popliteus", "calf", "cardiacVeins"]);
  const spineAngles = { spine: Math.PI - .34, cervical: Math.PI - .38, thoracic: Math.PI - .38, lumbar: Math.PI - .38, sacrum: Math.PI - .32, spinalNerves: Math.PI - .48 };

  function mount(container, { focus, compact = false, onSearchReady } = {}) {
    geometry ??= readAtlas();
    const groups = geometry.atlas ? atlasGroups : layerParts;
    const key = String(focus || "").toLowerCase();
    const initialId = focusAliases[key] || (structures[key] ? key : "");
    const initialLayer = preferred[key] || preferred[initialId] ||
      Object.keys(groups).find(layer => groups[layer].includes(initialId)) || "muscle";
    const initMuscleAngle = initialLayer === "muscle" && initialId && window.NSCAMuscles
      ? window.NSCAMuscles.optimalAngle(initialId)
      : null;
    const state = {
      layer: initialLayer,
      active: initialId,
      element: "",
      side: "",
      mode: compact && initialId && initialLayer !== "cardiac" ? "region" : "whole",
      highlightCardiac: false,
      nerveMode: "all",
      canalSeeThrough: initialId === "spinalNerves",
      spineLevel: "",
      muscleDepth: "surface",
      muscleAction: "",
      muscleRegion: "all",
      hoverCode: "",
      yaw: initMuscleAngle ? initMuscleAngle[0] : (spineAngles[initialId] ?? (reverse.has(initialId) ? Math.PI - .17 : -.17)),
      pitch: initMuscleAngle ? initMuscleAngle[1] : 0,
      zoom: 1,
      pan: [0, 0]
    };
    container.innerHTML = `
      <div class="nsca-anatomy${compact ? " nsca-anatomy--compact" : ""}">
        <div class="na-stage">
          <div class="na-stage-plane" aria-hidden="true"></div>
          <div class="na-stage-grid" aria-hidden="true"></div>
          <canvas class="na-canvas" tabindex="0" aria-label="互动三维人体。方向键旋转，加减键缩放，双击聚焦局部。"></canvas>
          <div class="na-top">
            <div class="na-caption"><span></span>人体解剖模型</div>
            <div class="na-tabs" role="group" aria-label="组织层">
              ${Object.entries(layerNames).map(([layer, name]) => `<button type="button" data-na-layer="${layer}">${name}</button>`).join("")}
            </div>
          </div>
          <div class="na-bottom">
            <div class="na-alignment" aria-hidden="true"><span class="na-axis"></span><span data-na-orientation>前侧</span></div>
            <div class="na-tools" role="group" aria-label="模型视角">
              <button type="button" data-na-action="front">正面</button>
              <button type="button" data-na-action="back">背面</button>
              <button type="button" data-na-action="minus" aria-label="缩小">−</button>
              <button type="button" data-na-action="plus" aria-label="放大">＋</button>
              <button type="button" data-na-action="reset">复位</button>
            </div>
          </div>
        </div>
        <div class="na-panel">
          ${compact ? '<div class="na-instruction">拖动旋转，点选模型可辨认具体结构，双击可在局部放大与整体间切换。</div>' : ''}
          <article class="na-detail" aria-live="polite">
            <span class="na-layer-label" data-na-label></span>
            <h3 data-na-title></h3>
            <p data-na-description></p>
            <div class="na-study" hidden>
              <label class="na-element-label">细分结构<select data-na-element aria-label="细分结构"></select></label>
              <div class="na-modes" role="group" aria-label="观察方式">
                <button type="button" data-na-mode="whole">整体位置</button>
                <button type="button" data-na-mode="region">局部放大</button>
                <button type="button" data-na-mode="isolated">单独观察</button>
              </div>
            </div>
            ${compact ? '' : '<nav class="na-related" aria-label="关联学习"><a data-chapter></a><a data-practice>本章测验 ↗</a></nav>'}
          </article>
          ${compact ? '' : '<h2 class="na-locate"></h2>'}
          <div class="na-parts" aria-label="可查看的结构"></div>
          <details class="na-note"><summary>图谱来源与显示说明</summary>
            <p>模型基于 BodyParts3D 4.0 数据并补充背阔肌、胸腰筋膜、深层腹直肌及三维脊神经。色调用来区分相邻肌肉、肌腱/腱膜移形与动作募集角色，肌束纹理与沟裂遮蔽用于示意走向和层次体积。</p>
            <a href="anatomy-license.txt" target="_blank" rel="noopener">查看数据署名与许可</a></details>
        </div>
      </div>`;
    const canvas = container.querySelector("canvas");
    const view = renderer(canvas);
    const stage = container.querySelector(".na-stage");
    const orientation = container.querySelector("[data-na-orientation]");
    const label = container.querySelector("[data-na-label]");
    const title = container.querySelector("[data-na-title]");
    const description = container.querySelector("[data-na-description]");
    const panel = container.querySelector(".na-panel");
    const locate = panel.querySelector(".na-locate");
    const related = panel.querySelector(".na-related");
    const parts = container.querySelector(".na-parts");
    const study = container.querySelector(".na-study");
    const elementSelect = container.querySelector("[data-na-element]");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let camRaf = 0;

    function cancelGlide() {
      if (camRaf) {
        cancelAnimationFrame(camRaf);
        camRaf = 0;
      }
    }

    function animateTo(targetYaw, targetPitch = 0) {
      cancelGlide();
      if (!view || view.paced || reducedMotion.matches) {
        state.yaw = targetYaw;
        state.pitch = targetPitch;
        draw();
        return;
      }
      const startYaw = state.yaw;
      const startPitch = state.pitch;
      const deltaYaw = Math.atan2(Math.sin(targetYaw - startYaw), Math.cos(targetYaw - startYaw));
      const deltaPitch = targetPitch - startPitch;
      if (Math.abs(deltaYaw) < .004 && Math.abs(deltaPitch) < .004) {
        state.yaw = targetYaw;
        state.pitch = targetPitch;
        draw();
        return;
      }
      const startTime = performance.now();
      const duration = 200;
      function step(now) {
        const t = Math.min(1, (now - startTime) / duration);
        const ease = 1 - (1 - t) * (1 - t) * (1 - t);
        state.yaw = t < 1 ? startYaw + deltaYaw * ease : targetYaw;
        state.pitch = t < 1 ? startPitch + deltaPitch * ease : targetPitch;
        draw();
        camRaf = t < 1 ? requestAnimationFrame(step) : 0;
      }
      camRaf = requestAnimationFrame(step);
    }

    function showElements() {
      let pieces;
      if (state.layer === "bone" && state.active === "spine") {
        pieces = layerRanges("bone").filter(r => r.inSpine && r.code);
      } else if (state.layer === "bone" && spineRegionIds.has(state.active)) {
        pieces = layerRanges("bone").filter(r => r.code && (r.id === state.active || (r.isNerve && r.nerveRegion === state.active)));
      } else {
        pieces = layerRanges(state.layer).filter(range => range.id === state.active && range.code);
      }
      elementSelect.replaceChildren(new Option("整组结构", ""));
      const sides = [...new Set(pieces.map(range => range.side).filter(Boolean))];
      if (sides.length === 2 && state.layer !== "cardiac") {
        elementSelect.add(new Option("整组 · 右侧", "side:right"));
        elementSelect.add(new Option("整组 · 左侧", "side:left"));
      }
      const sorted = pieces.slice().sort((a, b) => {
        if (a.isNerve !== b.isNerve) return a.isNerve ? 1 : -1;
        if (a.spineOrder != null && b.spineOrder != null) return a.spineOrder - b.spineOrder;
        return elementName(a).localeCompare(elementName(b), "zh-Hans");
      });
      for (const range of sorted) {
        const label = elementName(range);
        elementSelect.add(new Option(label, range.code));
      }
      elementSelect.parentElement.hidden = !pieces.length;
      elementSelect.value = state.element || (state.side ? "side:" + state.side : "");
    }

    if (!view) {
      canvas.hidden = true;
      canvas.insertAdjacentHTML("afterend", '<p class="na-unavailable">当前浏览器无法绘制三维模型。可在结构列表中查看各部位说明。</p>');
    }

    const root = container.firstElementChild;
    const heartbeat = view && geometry.strokes
      ? window.NSCACardiac.mount(root, state, draw, framing, updateDetails, view.paced)
      : null;
    const spineView = view && window.NSCASpine
      ? window.NSCASpine.mount(root, geometry, state, {
          draw,
          framing,
          choose: (id, opts) => choose(id, opts)
        })
      : null;
    const muscleView = view && window.NSCAMuscles
      ? window.NSCAMuscles.mount(root, geometry, state, {
          draw,
          framing,
          choose: (id, opts) => choose(id, opts),
          animateTo,
          elementName,
          structureCopy,
          refreshParts: showParts,
          updateDetails,
          showElements
        })
      : null;

    function draw() {
      heartbeat?.updateOverlay();
      spineView?.updateOverlay();
      muscleView?.updateOverlay();
      const facing = Math.cos(state.yaw);
      const direction = facing > .73 ? "前侧" : facing < -.73 ? "后侧" : Math.sin(state.yaw) > 0 ? "右侧" : "左侧";
      orientation.textContent = direction;
      view?.draw(state);
    }
    view?.setRedraw?.(() => view.draw(state));

    function updateDetails() {
      const selected = state.element && geometry.ranges.find(range => range.code === state.element);
      root.classList.toggle("na-heart--highlighted", state.highlightCardiac && !!view);
      label.textContent = selected ? layerNames[state.layer] + " / " + elementName(selected) : layerNames[state.layer];
      study.hidden = !state.active || !view;
      study.querySelectorAll("[data-na-mode]").forEach(button => {
        button.setAttribute("aria-pressed", button.dataset.naMode === state.mode);
      });
      const actionNote = state.layer === "muscle" && !state.active && !selected
        ? muscleView?.actionSummary()
        : null;
      const [heading, detail] = actionNote
        ? [actionNote.title, actionNote.description]
        : structureCopy(state.active, state.layer) || {
            muscle: ["选择肌群或训练动作", "点选模型或列表中的肌群，查看起止点和训练功能。选择模型下方的动作，对照原动肌、协同肌和拮抗肌。"],
            bone: ["选择脊柱节段、脊神经或骨骼", "可按颈椎、胸椎、腰椎、骶尾段查看椎骨与 31 对脊神经分布，或点选任意骨骼观察关节构成。"],
            cardiac: ["选择心脏或大血管", "沿着心房、心室和大血管的连接，追踪体循环与肺循环的血流方向。"]
          }[state.layer];
      const specificNote = selected && (spineView?.levelNote(selected) || muscleView?.elementNote(selected));
      title.textContent = specificNote ? specificNote[0] : (selected ? elementName(selected) : heading);
      if (actionNote) label.textContent = actionNote.label;
      else if (selected) label.textContent = heading + (selected.name === elementName(selected) ? "" : " / " + selected.name);
      description.textContent = specificNote ? specificNote[1] : detail;
      muscleView?.updateStudy();
      if (!compact) {
        if (state.layer === "muscle" && parts.dataset.action !== state.muscleAction) showParts();
        const action = state.layer === "muscle" && state.muscleAction;
        const [chapter, name] = action
          ? (action === "sprint" ? [17, "增强式与速度训练"] : [13, "抗阻训练技术"])
          : (state.layer === "cardiac" ? [2, "心血管呼吸系统"] : [1, "肌肉与骨骼系统"]);
        const link = related.querySelector("[data-chapter]");
        link.textContent = `第 ${chapter} 章 · ${name} ↗`;
        link.href = "#chapter/" + chapter;
        related.querySelector("[data-practice]").href = "#quiz/" + chapter;
      }
      container.querySelectorAll("[data-na-layer]").forEach(button => {
        button.setAttribute("aria-pressed", button.dataset.naLayer === state.layer);
      });
      parts.querySelectorAll("button").forEach(button => {
        button.setAttribute("aria-pressed", button.dataset.naPart === state.active);
      });
    }

    function showParts() {
      parts.dataset.action = state.layer === "muscle" ? state.muscleAction : "";
      if (locate) locate.textContent = {
        muscle: "身体分区", bone: "骨骼与脊神经", cardiac: "心脏与血管"
      }[state.layer];
      const list = state.layer === "muscle" && muscleView
        ? muscleView.filterGroups(groups[state.layer])
        : groups[state.layer];
      if (locate) {
        const count = document.createElement("small");
        count.textContent = list.length + (state.layer === "muscle" ? " 组肌群" : " 处结构");
        locate.append(count);
      }
      parts.replaceChildren(...list.map(id => {
        const button = document.createElement("button");
        button.type = "button";
        button.dataset.naPart = id;
        button.textContent = structureCopy(id, state.layer)[0];
        if (!compact && parts.dataset.action) {
          const role = muscleView.groupRole(id);
          const name = { agonist: "原动", synergist: "协同", antagonist: "拮抗" }[role];
          if (name) {
            const badge = document.createElement("small");
            badge.textContent = name;
            button.dataset.role = role;
            button.append(badge);
          }
        }
        return button;
      }));
      parts.querySelectorAll("button").forEach(button => {
        button.setAttribute("aria-pressed", button.dataset.naPart === state.active);
      });
    }

    function choose(id, { faceStructure = false, piece, highlight = true, keepAction = false } = {}) {
      heartbeat?.pause();
      cancelGlide();
      if (!compact) panel.scrollTop = 0;
      state.active = id;
      state.element = piece?.code || "";
      state.spineLevel = piece?.level || "";
      state.side = "";
      state.zoom = 1;
      state.pan = [0, 0];
      if (state.layer === "muscle" && !keepAction) state.muscleAction = "";
      if (piece && piece.layer !== state.layer) {
        state.layer = piece.layer;
        showParts();
      } else if (state.layer === "muscle" && muscleView?.ensureRegionIncludes(id)) {
        showParts();
      }
      if (state.layer === "bone" && id === "spinalNerves" && !piece) {
        if (state.nerveMode === "none") state.nerveMode = "all";
        state.canalSeeThrough = true;
      }
      state.highlightCardiac = state.layer === "cardiac" && highlight;
      showElements();
      updateDetails();
      if (faceStructure) {
        if (state.layer === "muscle" && window.NSCAMuscles && id) {
          const [ty, tp] = window.NSCAMuscles.optimalAngle(id, piece);
          animateTo(ty, tp);
          return;
        }
        const targetYaw = (state.layer === "bone" && spineAngles[id]) ?? (reverse.has(id) ? Math.PI - .17 : -.17);
        animateTo(targetYaw, 0);
        return;
      }
      draw();
    }

    study.addEventListener("click", event => {
      const mode = event.target.closest("[data-na-mode]")?.dataset.naMode;
      if (!mode) return;
      heartbeat?.pause();
      cancelGlide();
      state.mode = mode;
      if (mode !== "whole" && state.muscleAction) state.muscleAction = "";
      state.zoom = 1;
      state.pan = [0, 0];
      updateDetails();
      draw();
    });

    elementSelect.addEventListener("change", () => {
      heartbeat?.pause();
      cancelGlide();
      const value = elementSelect.value;
      state.side = value.startsWith("side:") ? value.slice(5) : "";
      state.element = state.side ? "" : value;
      const picked = state.element && geometry.ranges.find(r => r.code === state.element);
      state.spineLevel = picked?.level || "";
      if (state.layer === "muscle") state.muscleAction = "";
      if (picked?.isNerve && state.nerveMode === "none") state.nerveMode = "all";
      if (picked && (picked.code === "SP_CORD" || picked.code === "SP_CAUDA")) state.canalSeeThrough = true;
      state.highlightCardiac = state.layer === "cardiac";
      state.zoom = 1;
      state.pan = [0, 0];
      if (value && state.mode === "whole") state.mode = "region";
      updateDetails();
      if (state.layer === "muscle" && picked && window.NSCAMuscles) {
        const [ty, tp] = window.NSCAMuscles.optimalAngle(picked.id, picked);
        animateTo(ty, tp);
        return;
      }
      draw();
    });

    // The WebGL view keeps beating while the reader turns or zooms the model.
    // The software fallback pauses, because each frame is costly.
    const holdBeat = () => view?.paced ? heartbeat?.pause() : false;

    function zoom(amount, clientX, clientY) {
      cancelGlide();
      holdBeat();
      const prevZoom = state.zoom;
      const nextZoom = clamp(prevZoom * amount, .68, 4.6);
      if (nextZoom === prevZoom) return;
      if (clientX !== undefined && clientY !== undefined && canvas.width && canvas.height) {
        const rect = canvas.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          const aspect = canvas.width / canvas.height;
          const beforeFrame = framing(state, aspect);
          state.zoom = nextZoom;
          const afterScale = beforeFrame.scale * (nextZoom / prevZoom);
          if (amount > 1) {
            const nx = ((clientX - rect.left) / rect.width * 2 - 1) * aspect;
            const ny = 1 - (clientY - rect.top) / rect.height * 2;
            const shift = 1 / beforeFrame.scale - 1 / afterScale;
            const limit = state.mode === "whole" ? 3.8 : 1.6;
            state.pan = [
              clamp(state.pan[0] + nx * shift, -limit, limit),
              clamp(state.pan[1] + ny * shift, -limit, limit)
            ];
          } else {
            const relax = nextZoom <= 1.02 ? 0 : clamp((nextZoom - 1) / Math.max(prevZoom - 1, .01), 0, 1);
            state.pan = [state.pan[0] * relax, state.pan[1] * relax];
          }
          draw();
          return;
        }
      }
      state.zoom = nextZoom;
      if (nextZoom <= 1.02) state.pan = [0, 0];
      draw();
    }

    function switchLayer(layer) {
      cancelGlide();
      state.layer = layer;
      state.mode = "whole";
      state.zoom = 1;
      state.pan = [0, 0];
      state.pitch = 0;
      state.hoverCode = "";
      showParts();
    }
    container.querySelector(".na-tabs").addEventListener("click", event => {
      const tab = event.target.closest("[data-na-layer]");
      if (!tab || tab.dataset.naLayer === state.layer) return;
      switchLayer(tab.dataset.naLayer);
      choose(state.layer === "cardiac" ? "heart" : state.layer === "bone" ? "spine" : "", { faceStructure: true, highlight: false });
    });
    if (onSearchReady) {
      const actions = muscleView ? Object.entries(window.NSCAMuscles.TRAINING_ACTIONS).map(([key, action]) => ({
        category: "动作", name: action.name,
        select() {
          switchLayer("muscle");
          muscleView.selectAction(key);
        }
      })) : [];
      const targets = Object.entries(groups).flatMap(([layer, ids]) => ids.map(id => ({
        category: layerNames[layer], name: structureCopy(id, layer)[0],
        select() {
          switchLayer(layer);
          choose(id, { faceStructure: true });
        }
      })));
      onSearchReady([...actions, ...targets]);
    }
    parts.addEventListener("click", event => {
      const button = event.target.closest("[data-na-part]");
      if (button) choose(button.dataset.naPart, { faceStructure: true, keepAction: !compact });
    });
    container.querySelector(".na-tools").addEventListener("click", event => {
      const action = event.target.closest("[data-na-action]")?.dataset.naAction;
      if (!action) return;
      if (action === "plus" || action === "minus") {
        zoom(action === "plus" ? 1.20 : 1 / 1.20);
      } else {
        holdBeat();
        const targetYaw = action === "back" ? Math.PI : action === "reset" ? -.17 : 0;
        if (action === "reset") {
          state.zoom = 1;
          state.pan = [0, 0];
          state.mode = "whole";
          state.highlightCardiac = false;
          if (state.layer === "muscle") {
            state.active = "";
            state.element = "";
            state.side = "";
            state.muscleAction = "";
            state.muscleDepth = "surface";
            showElements();
          }
          updateDetails();
        }
        animateTo(targetYaw, 0);
      }
    });

    const pointers = new Map();
    let traveled = 0;
    let multi = false;
    let panning = false;
    let suppressMenu = false;
    let lastHoverCheck = 0;
    const distance = (one, two) => Math.hypot(one.x - two.x, one.y - two.y);
    canvas.addEventListener("contextmenu", event => {
      if (suppressMenu) {
        event.preventDefault();
        suppressMenu = false;
      }
    });
    canvas.addEventListener("pointerdown", event => {
      if (!view) return;
      cancelGlide();
      if (!pointers.size) {
        traveled = 0;
        multi = false;
        panning = event.shiftKey || event.button === 1 || event.button === 2;
      } else multi = true;
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      canvas.setPointerCapture(event.pointerId);
      stage.classList.add("na-stage--dragging");
      if (holdBeat()) draw();
    });
    canvas.addEventListener("pointermove", event => {
      const before = pointers.get(event.pointerId);
      if (!before) {
        if (!view || !view.webgl || event.pointerType === "touch" || state.layer !== "muscle") return;
        const now = performance.now();
        if (now - lastHoverCheck < (view.paced ? 180 : 75)) return;
        lastHoverCheck = now;
        const hovered = view.pick(state, event.clientX, event.clientY);
        canvas.style.cursor = hovered ? "pointer" : "";
        muscleView?.setHover(hovered);
        return;
      }
      holdBeat();
      const after = { x: event.clientX, y: event.clientY };
      const other = [...pointers].find(([id]) => id !== event.pointerId)?.[1];
      pointers.set(event.pointerId, after);
      if (other) {
        zoom(distance(after, other) / Math.max(1, distance(before, other)));
        return;
      }
      const dx = after.x - before.x;
      const dy = after.y - before.y;
      traveled += Math.hypot(dx, dy);
      if (panning || event.shiftKey) {
        if (traveled > 3 && event.buttons & 2) suppressMenu = true;
        const rect = canvas.getBoundingClientRect();
        const aspect = (canvas.width || 1) / (canvas.height || 1);
        const frame = framing(state, aspect);
        const unitsPerPx = 2 / Math.max(1, rect.height * frame.scale);
        const limit = state.mode === "whole" ? 3.8 : 1.6;
        state.pan = [
          clamp(state.pan[0] - dx * unitsPerPx, -limit, limit),
          clamp(state.pan[1] + dy * unitsPerPx, -limit, limit)
        ];
      } else {
        state.yaw += dx * .010;
        state.pitch = clamp(state.pitch + dy * .008, -1.19, 1.19);
      }
      draw();
    });
    canvas.addEventListener("pointerleave", () => {
      if (pointers.size) return;
      canvas.style.cursor = "";
      muscleView?.setHover(null);
    });
    function endPointer(event) {
      const hit = pointers.delete(event.pointerId);
      if (!pointers.size) stage.classList.remove("na-stage--dragging");
      if (hit && event.type === "pointerup" && !multi && !panning && traveled < 5) {
        const piece = view.pick(state, event.clientX, event.clientY);
        if (piece) choose(piece.id, { piece, keepAction: !!state.muscleAction });
      }
      if (!pointers.size) panning = false;
    }
    canvas.addEventListener("pointerup", endPointer);
    canvas.addEventListener("pointercancel", endPointer);
    canvas.addEventListener("lostpointercapture", endPointer);
    canvas.addEventListener("dblclick", event => {
      if (!view) return;
      const piece = view.pick(state, event.clientX, event.clientY);
      if (piece) {
        state.muscleAction = "";
        const nextMode = state.active === piece.id && state.mode === "region" ? "whole" : "region";
        state.mode = nextMode;
        choose(piece.id, { piece, faceStructure: nextMode === "region" });
      } else if (state.mode !== "whole" || state.zoom !== 1 || state.pan[0] || state.pan[1]) {
        state.mode = "whole";
        state.zoom = 1;
        state.pan = [0, 0];
        updateDetails();
        draw();
      }
    });
    canvas.addEventListener("keydown", event => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const { key } = event;
      if (key === " " && heartbeat?.toggle()) {
        event.preventDefault();
        return;
      }
      if (state.layer === "muscle" && (key === "d" || key === "D")) {
        event.preventDefault();
        if (event.repeat) return;
        state.muscleDepth = state.muscleDepth === "deep" ? "surface" : "deep";
        draw();
        return;
      }
      if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "-", "+", "="].includes(key)) return;
      event.preventDefault();
      cancelGlide();
      if (key === "-" || key === "+" || key === "=") zoom(key === "-" ? 1 / 1.20 : 1.20);
      else {
        holdBeat();
        if (key === "ArrowLeft") state.yaw -= .18;
        if (key === "ArrowRight") state.yaw += .18;
        if (key === "ArrowUp") state.pitch = clamp(state.pitch - .16, -1.19, 1.19);
        if (key === "ArrowDown") state.pitch = clamp(state.pitch + .16, -1.19, 1.19);
        draw();
      }
    });
    canvas.addEventListener("wheel", event => {
      if (compact && !(event.ctrlKey || document.activeElement === canvas)) return;
      event.preventDefault();
      zoom(Math.exp(-event.deltaY * .0016), event.clientX, event.clientY);
    }, { passive: false });

    showParts();
    showElements();
    updateDetails();
    const stopResize = view && resizeCanvas(canvas, draw);
    return () => {
      cancelGlide();
      stopResize?.();
      heartbeat?.dispose();
      spineView?.dispose();
      muscleView?.dispose();
      view?.dispose();
      container.replaceChildren();
    };
  }

  function mountPreview(container, { interactive = true } = {}) {
    const canvas = document.createElement("canvas");
    canvas.className = "na-preview-canvas";
    canvas.setAttribute("aria-hidden", "true");
    container.replaceChildren(canvas);
    const view = renderer(canvas);
    if (!view) return () => canvas.remove();
    const state = { layer: "muscle", active: "", yaw: -.47, pitch: .02, zoom: 1, preview: true };
    const stopResize = resizeCanvas(canvas, () => view.draw(state));
    let frame = 0;
    let timer = 0;
    let tracking = false;
    let frameInterval = 65;
    const stopLoop = () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      timer = frame = 0;
    };
    function render(time) {
      frame = 0;
      if (!inView || motion.matches || view.paced) return;
      if (!tracking) {
        state.yaw = -.47 + Math.sin(time * .00058) * .27;
        state.pitch = .02;
        const start = performance.now();
        view.draw(state);
        const cost = performance.now() - start;
        frameInterval = cost > 25 ? Math.min(900, Math.round(cost * 5)) : 65;
      }
      timer = setTimeout(() => {
        frame = requestAnimationFrame(render);
      }, frameInterval);
    }
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let inView = true;
    const syncMotion = () => {
      stopLoop();
      if (!view.paced && !motion.matches && inView) frame = requestAnimationFrame(render);
      else view.draw(state);
    };
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      syncMotion();
    });
    observer.observe(canvas);
    motion.addEventListener("change", syncMotion);
    if (interactive) {
      let lastHover = 0;
      canvas.addEventListener("pointermove", event => {
        if (event.pointerType === "touch" || performance.now() - lastHover < (view.paced ? 120 : 48)) return;
        lastHover = performance.now();
        tracking = true;
        const rect = canvas.getBoundingClientRect();
        state.yaw = -.47 + ((event.clientX - rect.left) / rect.width - .5) * 1.05;
        state.pitch = ((event.clientY - rect.top) / rect.height - .5) * -.25;
        state.active = view.pick(state, event.clientX, event.clientY)?.id || "";
        view.draw(state);
      });
      canvas.addEventListener("pointerleave", () => {
        state.active = "";
        tracking = false;
        view.draw(state);
      });
    }
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", syncMotion);
      stopLoop();
      stopResize();
      view.dispose();
      canvas.remove();
    };
  }

  window.NSCAAnatomy = { mount, mountPreview };
})();
