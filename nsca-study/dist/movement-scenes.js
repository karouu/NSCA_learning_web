(() => {
  'use strict';

  const moss = '#e1f379';
  const teal = '#8bdfc1';
  const orange = '#ffbb91';
  const bone = '#f6edda';
  const muted = '#b8cbbd';
  const floor = 300;
  const worldHeight = 330;
  const rad = degrees => degrees * Math.PI / 180;
  const mix = (a, b, f) => a + (b - a) * f;
  const clamp = (value, from, to) => Math.max(from, Math.min(to, value));
  const offset = ([x, y], dx, dy) => [x + dx, y + dy];

  const scenes = {
    squat: {
      label: '杠铃深蹲 · 侧面', duration: 5700,
      boundaries: [0, .115, .455, .57], stops: [0, .32, .49, .76],
      legend: [['joint', '髋、膝、踝'], ['path', '杠铃路径'], ['contact', '足底支撑']],
      cues: [
        ['足底支撑', '确认足底着地与杠铃起点，再准备下降。'],
        ['髋膝同时屈曲', '跟着髋和膝的标记，看负重如何沿支撑范围下降。'],
        ['深度与控制', '比较髋部位置和躯干角度，留意足底是否保持支撑。'],
        ['髋膝伸展', '观察杠铃上升和髋、膝打开的先后关系。']
      ],
      keyframes: [
        [0, 3, 5, 6], [.115, 3, 5, 6], [.32, 17, 47, 4],
        [.455, 27, 80, 2], [.49, 28, 82, 3], [.57, 28, 82, 3],
        [.76, 14, 48, 5], [.93, 3, 5, 6], [1, 3, 5, 6]
      ]
    },
    row: {
      label: '划船测功仪 · 侧面', duration: 6600,
      boundaries: [0, .125, .465, .57], stops: [0, .287, .487, .716],
      legend: [['joint', '髋与肘'], ['path', '手柄与座椅路径'], ['contact', '足部固定']],
      cues: [
        ['抓水位置', '脚固定在踏板上，座椅前移，手臂向前伸展。'],
        ['先腿，再躯干和手臂', '脚向踏板施力，座椅先沿滑轨后移。'],
        ['手柄靠近下胸', '驱动结束时躯干略向后倾，肘朝后。'],
        ['先手臂，再髋，最后膝', '手柄先向前送，随后身体前倾，屈膝让座椅滑回。']
      ],
      keyframes: [
        [0, 43, 20, 119, 149], [.125, 43, 20, 119, 149], [.287, 0, 20, 78, 150],
        [.39, -34, 7, 37, 151], [.465, -47, -13, -29, 155], [.57, -47, -13, -29, 155],
        [.705, -47, -13, -4, 149], [.815, -44, 17, 37, 149], [1, 43, 20, 119, 149]
      ]
    },
    jump: {
      label: '反向跳 · 侧面', duration: 6300,
      boundaries: [0, .125, .36, .47, .81], stops: [0, .275, .395, .63, .93],
      legend: [['joint', '髋、膝、踝'], ['path', '骨盆轨迹'], ['contact', '地面接触']],
      stages: [
        ['准备', '先确认练习区域和落地条件，双脚稳定支撑，身体为下沉做好准备。', '准备'],
        ['离心制动', '下沉时髋、膝屈曲，相关伸肌在负荷下拉长，制动下降。', '离心制动'],
        ['缓冲转换', '快速完成由下降到上升的方向变化，同时守住动作控制。', '缓冲转换'],
        ['蹬伸与腾空', '髋、膝、踝协同伸展。身体离地后，地面接触标记消失。', '蹬伸与腾空'],
        ['落地制动', '接触地面后，用可控的屈髋、屈膝和踝背屈吸收冲击，再恢复稳定。', '落地制动']
      ],
      cues: [
        ['准备落点', '观察双脚和地面标记，确认预备站姿。'],
        ['下沉制动', '关注髋膝屈曲与骨盆下移。'],
        ['换向', '找到骨盆由下降转为上升的位置。'],
        ['脚离开地面', '把蹬伸和离地后的腾空区分开。'],
        ['屈髋屈膝缓冲', '脚重新触地后，骨盆下降用于制动。']
      ],
      keyframes: [
        [0, 0, 3, 6, 7, 0, -9, 26],
        [.125, 0, 3, 6, 7, 0, -9, 26],
        [.275, 0, 20, 49, 26, 0, -40, 16],
        [.395, 0, 24, 63, 29, 0, -58, 8],
        [.47, 0, 24, 62, 29, 0, -54, 8],
        [.53, 0, 9, 19, 13, 17, 96, 21],
        [.565, 5, 2, 7, 6, 29, 142, 18],
        [.63, 35, 1, 7, 6, 22, 143, 20],
        [.685, 45, 1, 11, 9, 17, 119, 28],
        [.75, 34, 5, 14, 13, 8, 84, 37],
        [.81, 9, 9, 17, 14, 2, 54, 28],
        [.835, 0, 12, 22, 18, 0, 43, 26],
        [.93, 0, 25, 55, 28, 0, 30, 27],
        [1, 0, 13, 24, 16, 0, 11, 21]
      ]
    }
  };

  function sample(frames, progress) {
    if (progress >= 1) return frames.at(-1).slice(1);
    const next = frames.findIndex(frame => frame[0] > progress);
    const from = frames[Math.max(0, next - 1)];
    const to = frames[next];
    const before = frames[next - 2];
    const after = frames[next + 1];
    const interval = to[0] - from[0];
    const t = (progress - from[0]) / interval;
    const tangent = (left, right) => left * right > 0 ? 2 * left * right / (left + right) : 0;
    return from.slice(1).map((value, index) => {
      const i = index + 1;
      const nextValue = to[i];
      const slope = (nextValue - value) / interval;
      const left = before ? tangent((value - before[i]) / (from[0] - before[0]), slope) : 0;
      const right = after ? tangent(slope, (after[i] - nextValue) / (after[0] - to[0])) : 0;
      const base = mix(value, nextValue, t * t * (3 - 2 * t));
      return clamp(base + interval * t * (1 - t) * ((1 - t) * left - t * right),
        Math.min(value, nextValue), Math.max(value, nextValue));
    });
  }

  function fromUp([x, y], length, degrees) {
    return [x + length * Math.sin(rad(degrees)), y - length * Math.cos(rad(degrees))];
  }

  function fromDown([x, y], length, degrees) {
    return [x + length * Math.sin(rad(degrees)), y + length * Math.cos(rad(degrees))];
  }

  function bend(start, end, first, second, side = 1) {
    const tx = end[0] - start[0];
    const ty = end[1] - start[1];
    const distance = Math.hypot(tx, ty) || 1;
    const reach = Math.min(distance, first + second - .005);
    const along = (first ** 2 - second ** 2 + reach ** 2) / (2 * reach);
    const across = Math.sqrt(Math.max(0, first ** 2 - along ** 2)) * side;
    return [
      start[0] + (tx * along - ty * across) / distance,
      start[1] + (ty * along + tx * across) / distance
    ];
  }

  function standingPose(progress, variant) {
    const frame = sample(scenes[variant].keyframes, progress);
    const squash = variant === 'squat';
    const [lift, shin, thigh, torso, footAngle, upperArm, armFlex] = squash
      ? [0, ...frame, 0, 0, 0]
      : frame;
    const footPitch = rad(footAngle);
    const toe = [22, floor - 3 - lift];
    const ankle = [toe[0] - 22 * Math.cos(footPitch) - 13 * Math.sin(footPitch),
      toe[1] - 13 * Math.cos(footPitch) - 22 * Math.sin(footPitch)];
    const knee = fromUp(ankle, 62, shin);
    const hip = fromUp(knee, 71, -thigh);
    const tilt = squash ? Math.asin(clamp((torso + 8 - hip[0]) / 68, -.98, .98)) / rad(1) : torso;
    const shoulder = fromUp(hip, 68, tilt);
    const bar = offset(shoulder, -8, -5);
    const hand = squash ? offset(bar, 6, -4) : fromDown(fromDown(shoulder, 35, upperArm), 31, upperArm + armFlex);
    const elbow = squash ? bend(shoulder, hand, 33, 31, -1) : fromDown(shoulder, 35, upperArm);
    return { toe, ankle, knee, hip, shoulder, elbow, hand, tilt, footAngle, lift, bar };
  }

  function rowingPose(progress) {
    const [seat, tilt, handleX, handleY] = sample(scenes.row.keyframes, progress);
    const ankle = [97, 220];
    const toe = [111, 199];
    const hip = [seat, 213];
    const shoulder = fromUp(hip, 68, tilt);
    const hand = [handleX, handleY];
    const knee = bend(hip, ankle, 76, 74, -1);
    const elbow = bend(shoulder, hand, 36, 35, 1);
    return { toe, ankle, knee, hip, shoulder, elbow, hand, tilt, seat, footAngle: 53 };
  }

  function line(ctx, points, stroke, width = 1, dash = []) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.setLineDash(dash);
    ctx.beginPath();
    points.forEach(([x, y], index) => index ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function ellipse(ctx, [x, y], rx, ry, fill, stroke, width = 1) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.stroke();
    }
  }

  function shape(ctx, commands, fill, stroke, width = 1) {
    ctx.beginPath();
    commands.forEach(([method, ...values]) => ctx[method](...values));
    ctx.closePath();
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.stroke();
    }
  }

  function segment(ctx, top, bottom, wideTop, wideBottom, highlight, shadow, bulge = 0) {
    const dx = bottom[0] - top[0];
    const dy = bottom[1] - top[1];
    const length = Math.hypot(dx, dy) || 1;
    const normal = [dy / length, -dx / length];
    const at = (p, wide) => offset(p, normal[0] * wide, normal[1] * wide);
    const midpoint = [mix(top[0], bottom[0], .47), mix(top[1], bottom[1], .47)];
    const a = at(top, wideTop);
    const b = at(bottom, wideBottom);
    const c = at(bottom, -wideBottom);
    const d = at(top, -wideTop);
    const gradient = ctx.createLinearGradient(...at(midpoint, Math.max(wideTop, wideBottom)), ...at(midpoint, -Math.max(wideTop, wideBottom)));
    gradient.addColorStop(0, highlight);
    gradient.addColorStop(1, shadow);
    shape(ctx, [
      ['moveTo', ...a],
      ['quadraticCurveTo', ...at(midpoint, (wideTop + wideBottom) / 2 + bulge), ...b],
      ['quadraticCurveTo', ...offset(bottom, dx * .09, dy * .09), ...c],
      ['quadraticCurveTo', ...at(midpoint, -(wideTop + wideBottom) / 2 - bulge), ...d],
      ['quadraticCurveTo', ...offset(top, -dx * .12, -dy * .12), ...a]
    ], gradient, '#18352d', .8);
  }

  function shoe(ctx, ankle, toe, distant = false) {
    const heel = offset(ankle, -8, 12);
    const sole = offset(toe, 1, 2);
    shape(ctx, [
      ['moveTo', ...offset(ankle, -7, -2)], ['quadraticCurveTo', ...offset(ankle, 8, -4), ...offset(ankle, 10, 1)],
      ['quadraticCurveTo', ...offset(toe, -5, -6), ...offset(toe, 4, -4)],
      ['quadraticCurveTo', ...offset(toe, 8, 2), ...sole],
      ['lineTo', ...heel], ['quadraticCurveTo', ...offset(heel, -5, -4), ...offset(ankle, -7, -2)]
    ], distant ? '#4a6d5d' : '#e7efdc', '#15342b');
    line(ctx, [heel, sole], distant ? '#759687' : teal, 2);
  }

  function head(ctx, shoulder, tilt) {
    ctx.save();
    ctx.translate(shoulder[0], shoulder[1]);
    ctx.rotate(rad(tilt * .38));
    segment(ctx, [2, 1], [4, -16], 8, 6, '#e8ae88', '#ae7055');
    const tone = ctx.createLinearGradient(18, -40, -15, -16);
    tone.addColorStop(0, '#efbb96');
    tone.addColorStop(1, '#b4795d');
    shape(ctx, [
      ['moveTo', -7, -16], ['bezierCurveTo', -18, -26, -15, -45, -4, -48],
      ['bezierCurveTo', 6, -52, 16, -47, 17, -38], ['lineTo', 18, -33],
      ['lineTo', 23, -27], ['lineTo', 18, -25], ['lineTo', 17, -18],
      ['quadraticCurveTo', 11, -13, 2, -18], ['lineTo', -7, -16]
    ], tone, '#18352d');
    shape(ctx, [
      ['moveTo', -8, -23], ['bezierCurveTo', -18, -29, -16, -44, -6, -48],
      ['bezierCurveTo', 4, -54, 16, -48, 17, -40], ['quadraticCurveTo', 11, -42, 7, -43],
      ['quadraticCurveTo', 4, -36, -1, -34], ['lineTo', -4, -26]
    ], '#264034');
    ellipse(ctx, [1, -32], 2.4, 3.6, '#c28a6d', '#a96e55', .8);
    line(ctx, [[12, -32], [16, -32]], '#5a4233', 1);
    ctx.restore();
  }

  function athlete(ctx, pose) {
    const { ankle, knee, hip, shoulder, elbow, hand, toe, tilt } = pose;
    const far = point => offset(point, -6, 4);
    ctx.globalAlpha = .82;
    segment(ctx, far(knee), far(ankle), 8, 5.8, '#839a7c', '#526f5e');
    segment(ctx, far(hip), far(knee), 13, 9, '#799980', '#456550', 3);
    shoe(ctx, far(ankle), far(toe), true);
    segment(ctx, far(shoulder), far(elbow), 8, 6, '#bb896c', '#8c5b48', 2);
    segment(ctx, far(elbow), far(hand), 6, 5, '#b8896a', '#866454');
    ctx.globalAlpha = 1;
    segment(ctx, knee, ankle, 8.8, 5.6, '#b8ccaa', '#708e74', 3);
    segment(ctx, hip, knee, 15.5, 9.3, '#a2bfa1', '#557c67', 5);
    shoe(ctx, ankle, toe);
    segment(ctx, hip, shoulder, 13, 19, '#a1b69a', '#4f735d', 5);
    const shoulderEdge = offset(shoulder, 12, 5);
    line(ctx, [shoulderEdge, offset(hip, 8, -5)], '#b9cdb1', 1.2);
    ellipse(ctx, hip, 13, 10, '#76987bac');
    head(ctx, shoulder, tilt);
    segment(ctx, shoulder, elbow, 9.7, 6.3, '#efb58e', '#b37355', 2.3);
    segment(ctx, elbow, hand, 6.9, 4.2, '#efba94', '#b57357', 1.6);
    ellipse(ctx, hand, 5.9, 5.4, '#e6aa84', '#18352d');
  }

  function marker(ctx, position, color = moss) {
    ellipse(ctx, position, 5.5, 5.5, '#17382f', color, 1.6);
    ellipse(ctx, position, 2, 2, color);
  }

  function floorMarks(ctx, x, width, active) {
    const size = width / 2;
    line(ctx, [[x - size, floor + 1], [x + size, floor + 1]], active ? teal : '#577468', active ? 3 : 1, active ? [] : [3, 5]);
    if (active) {
      for (let i = x - size + 4; i < x + size; i += 7) {
        line(ctx, [[i - 2, floor + 6], [i + 2, floor + 2]], '#609e88', 1);
      }
    }
  }

  function trace(ctx, keyframes, pointAt, progress, color) {
    const stops = Array.from({ length: 44 }, (_, i) => i / 43);
    const full = stops.map(pointAt);
    const travelled = stops.filter(i => i < progress).map(pointAt);
    travelled.push(pointAt(progress));
    line(ctx, full, color + '52', 1.5, [4, 6]);
    if (travelled.length > 1) line(ctx, travelled, color, 2);
    for (const stop of keyframes) ellipse(ctx, pointAt(stop), 2.6, 2.6, color + '8f');
  }

  function callout(ctx, text, point, anchor, color = bone, align = 'left') {
    const [x, y] = anchor;
    const direction = align === 'right' ? 1 : -1;
    line(ctx, [point, [x + 12 * direction, y], [x + 3 * direction, y]], color + 'a0', 1);
    ellipse(ctx, point, 2.25, 2.25, color);
    ctx.textBaseline = 'middle';
    ctx.font = '650 13px system-ui, sans-serif';
    ctx.textAlign = align;
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
  }

  function squat(ctx, progress, stage) {
    const pose = standingPose(progress, 'squat');
    line(ctx, [[9, 44], [9, floor]], '#9acbb56c', 1, [4, 6]);
    floorMarks(ctx, 6, 41, true);
    trace(ctx, scenes.squat.stops, value => standingPose(value, 'squat').bar, progress, orange);
    athlete(ctx, pose);
    const barTone = ctx.createRadialGradient(pose.bar[0] - 4, pose.bar[1] - 5, 2, ...pose.bar, 17);
    barTone.addColorStop(0, '#f7bd8e');
    barTone.addColorStop(1, '#8d573e');
    ellipse(ctx, pose.bar, 16.3, 16.3, barTone, orange, 1.3);
    ellipse(ctx, pose.bar, 10.6, 10.6, null, '#ffd1ad9c');
    ellipse(ctx, pose.bar, 4.8, 4.8, '#2d4739', '#f3d9b9', 1.3);
    [pose.hip, pose.knee, pose.ankle].forEach(point => marker(ctx, point));
    callout(ctx, ['杠铃起点', '杠铃缓慢下降', '负重路径', '杠铃上升'][stage], pose.bar, [74, 55 + stage * 7], orange);
    callout(ctx, ['足底支撑', '髋膝共同屈曲', '髋部控制深度', '髋膝伸展'][stage],
      stage === 0 ? [1, floor + 1] : stage === 1 ? pose.knee : pose.hip, [-68, stage === 0 ? 270 : 202], stage === 0 ? teal : moss, 'right');
  }

  function machine(ctx, pose, progress) {
    const railTone = ctx.createLinearGradient(0, 230, 0, 244);
    railTone.addColorStop(0, '#91ae9c');
    railTone.addColorStop(.38, '#4e7464');
    railTone.addColorStop(1, '#2d5446');
    shape(ctx, [['moveTo', -147, 231], ['lineTo', 130, 231], ['lineTo', 132, 243], ['lineTo', -147, 243]], railTone);
    line(ctx, [[-145, 234], [127, 234]], '#b9d2c0', 1.5);
    line(ctx, [[-125, 246], [-130, 286], [-151, 294], [-100, 294]], '#779a87', 7);
    line(ctx, [[111, 237], [140, 287], [114, 296], [175, 296]], '#779a87', 7);
    line(ctx, [[92, 226], [115, 200]], '#80a18e', 7);
    line(ctx, [[121, 222], [140, 167]], '#6e9580', 8);
    ellipse(ctx, [144, 157], 30, 32, '#253e36', '#91ae9e', 2.8);
    ellipse(ctx, [144, 157], 23, 24.5, '#3d5e50', '#719184', 1.2);
    for (let blade = 0; blade < 6; blade += 1) {
      const a = blade / 6 * Math.PI * 2 + progress * 15;
      line(ctx, [[144 + 5 * Math.cos(a), 157 + 5 * Math.sin(a)],
        [144 + 18 * Math.cos(a + .34), 157 + 19 * Math.sin(a + .34)]], '#92b39f', 1.5);
    }
    ellipse(ctx, [144, 157], 4, 4, '#b0c4b1', '#304c40', 1);
    line(ctx, [pose.hand, [139, 149]], '#c9a37d', 1.8);
    line(ctx, [[pose.seat - 14, 223], [pose.seat + 12, 223]], '#173e30', 8);
    line(ctx, [[pose.seat - 12, 222], [pose.seat + 10, 222]], '#d4e2ca', 2.5);
    ellipse(ctx, [pose.seat - 7, 231], 3, 3, '#99ac97', '#244537');
    ellipse(ctx, [pose.seat + 7, 231], 3, 3, '#99ac97', '#244537');
    line(ctx, [[147, 127], [159, 98], [151, 89]], '#a1bca5', 3);
    shape(ctx, [['moveTo', 134, 79], ['lineTo', 154, 82], ['lineTo', 155, 93], ['lineTo', 135, 91]], '#578370', '#a7c5aa');
  }

  function row(ctx, progress, stage) {
    const pose = rowingPose(progress);
    machine(ctx, pose, progress);
    trace(ctx, scenes.row.stops, t => offset(rowingPose(t).hip, 0, 43), progress, orange);
    trace(ctx, scenes.row.stops, t => offset(rowingPose(t).hand, 0, -10), progress, orange);
    athlete(ctx, pose);
    ellipse(ctx, pose.hand, 4, 6, '#e4b594', '#576f60', 1.4);
    line(ctx, [[98, 219], [108, 207]], teal, 3);
    [pose.hip, pose.elbow].forEach(point => marker(ctx, point));
    callout(ctx, ['手臂前伸', '腿先推动座椅', '手柄近下胸', '先把手柄送前'][stage],
      stage === 1 ? pose.knee : pose.hand, [0, 51], stage === 1 ? moss : orange, 'right');
    if (stage !== 1) callout(ctx, '固定踏板', pose.toe, [133, 220], teal);
    else callout(ctx, '座椅滑移', [pose.seat, 253], [-87, 271], orange, 'right');
  }

  function jump(ctx, progress, stage) {
    const pose = standingPose(progress, 'jump');
    const inContact = pose.lift < .22;
    floorMarks(ctx, 6, 43, inContact);
    trace(ctx, scenes.jump.stops, t => standingPose(t, 'jump').hip, progress, orange);
    if (!inContact) line(ctx, [pose.toe, [pose.toe[0], floor - 3]], '#96b5a587', 1.2, [4, 4]);
    athlete(ctx, pose);
    [pose.hip, pose.knee, pose.ankle].forEach(point => marker(ctx, point));
    callout(ctx, ['预备站姿', '骨盆下移', '下沉转上升', '髋膝踝蹬伸', '屈髋膝缓冲'][stage],
      stage === 3 ? pose.knee : pose.hip, [-61, stage === 4 ? 183 : 135], moss, 'right');
    callout(ctx, inContact ? '接触地面' : '腾空', inContact ? [20, floor + 1] : pose.toe,
      [64, inContact ? 278 : 242], inContact ? teal : orange);
  }

  function draw(ctx, variant, width, height, progress, active) {
    if (!scenes[variant] || !width || !height) return false;
    const scale = Math.min(width / (variant === 'row' ? 392 : 330), height / worldHeight, 1.55);
    const surface = ctx.createRadialGradient(width * .5, height * .55, height * .15, width * .5, height * .55, Math.max(width * .55, height * .75));
    surface.addColorStop(0, '#285548');
    surface.addColorStop(1, '#122e25');
    ctx.fillStyle = surface;
    ctx.fillRect(0, 0, width, height);
    for (let x = width % 24 / 2; x < width; x += 24) line(ctx, [[x, 0], [x, height]], '#b7e3c315', 1);
    for (let y = height % 24 / 2; y < height; y += 24) line(ctx, [[0, y], [width, y]], '#b7e3c315', 1);
    ctx.save();
    ctx.translate(width / 2 + (variant === 'row' ? -6 : 0), (height - worldHeight * scale) / 2);
    ctx.scale(scale, scale);
    ellipse(ctx, [0, floor + 1], variant === 'row' ? 164 : 109, 12, '#112c2592');
    line(ctx, [[-width / (2 * scale), floor + 1], [width / (2 * scale), floor + 1]], '#8ba89a78', 1.2);
    ({ squat, row, jump })[variant](ctx, clamp(progress, 0, 1), active);
    ctx.restore();
    return true;
  }

  window.NSCAMovementScenes = { draw, scenes };
})();
