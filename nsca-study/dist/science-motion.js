(() => {
  const palette = {
    text: "#e7f4e9",
    muted: "#b8d1c1",
    dim: "#44655a",
    panel: "#23453b",
    dark: "#153229",
    lime: "#e8fa7b",
    aqua: "#a0e0cc",
    blue: "#a6d4ff",
    salmon: "#ff9f92",
    gold: "#ffc88f",
  };

  const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));
  const mix = (a, b, fraction) => a + (b - a) * fraction;

  function line(ctx, points, color, width = 2, dash = []) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    points.slice(1).forEach(point => ctx.lineTo(...point));
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.setLineDash(dash);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function dot(ctx, x, y, radius, color, outline) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    if (outline) {
      ctx.strokeStyle = outline;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }

  function oval(ctx, x, y, rx, ry, color, angle = 0) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function slab(ctx, x, y, width, height, color, radius = 8, outline) {
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, radius);
    ctx.fillStyle = color;
    ctx.fill();
    if (outline) {
      ctx.strokeStyle = outline;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
  }

  function label(ctx, value, x, y, color = palette.text, size = 15, align = "center") {
    ctx.font = `600 ${size}px system-ui,"PingFang SC",sans-serif`;
    ctx.textAlign = align;
    ctx.textBaseline = "middle";
    ctx.fillStyle = color;
    ctx.fillText(value, x, y);
  }

  function arrow(ctx, x, y, angle, color, size = 7) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - size * Math.cos(angle - 0.55), y - size * Math.sin(angle - 0.55));
    ctx.lineTo(x - size * Math.cos(angle + 0.55), y - size * Math.sin(angle + 0.55));
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }

  function curvedPoint(path, t) {
    const [a, b, c, d] = path;
    const q = 1 - t;
    return a.map((value, index) => q ** 3 * value + 3 * q ** 2 * t * b[index]
      + 3 * q * t ** 2 * c[index] + t ** 3 * d[index]);
  }

  function vessel(ctx, path, color, emphasis) {
    const [start, control1, control2, end] = path;
    ctx.beginPath();
    ctx.moveTo(...start);
    ctx.bezierCurveTo(...control1, ...control2, ...end);
    ctx.strokeStyle = color;
    ctx.lineWidth = emphasis ? 4 : 2.5;
    ctx.globalAlpha = emphasis ? 0.95 : 0.54;
    ctx.stroke();
    const point = curvedPoint(path, 0.54);
    const next = curvedPoint(path, 0.55);
    arrow(ctx, ...point, Math.atan2(next[1] - point[1], next[0] - point[0]), color, 9);
    ctx.globalAlpha = 1;
  }

  function firingAndFilaments(ctx, width, position) {
    const active = Math.round(position);
    const signal = clamp(position);
    const calcium = clamp(position * 1.28) * (1 - clamp((position - 2.05) / 0.95));
    const contraction = clamp(position - 1) * (1 - clamp(position - 2));
    const nerveX = width < 500 ? 73 : 98;
    const middle = (nerveX * 1.9 + width) / 2;
    const region = width - nerveX * 1.9;
    const zLeft = middle - region * (0.43 - contraction * 0.105);
    const zRight = middle + region * (0.43 - contraction * 0.105);
    const thinLength = region * 0.317;
    const thickLength = region * 0.42;

    slab(ctx, 12, 24, nerveX * 1.65, 192, palette.panel, 14, palette.dim);
    label(ctx, "神经肌肉接头", nerveX * 0.99, 43);
    const neuralPath = [[nerveX * 0.48, 59], [nerveX * 0.82, 96], [nerveX * 1.12, 82], [nerveX * 1.08, 115]];
    ctx.beginPath();
    ctx.moveTo(...neuralPath[0]);
    ctx.bezierCurveTo(...neuralPath[1], ...neuralPath[2], ...neuralPath[3]);
    ctx.lineWidth = 6;
    ctx.strokeStyle = palette.blue;
    ctx.stroke();
    const pulse = curvedPoint(neuralPath, signal);
    dot(ctx, ...pulse, 5, palette.lime);
    oval(ctx, nerveX * 1.08, 118, 20, 10, palette.blue);
    [0, 1, 2, 3, 4].forEach((index) => {
      const x = nerveX * 0.83 + index * 8;
      const y = 127 + signal * 16 + Math.sin(index * 2) * 3;
      dot(ctx, x, y, 2.6, active === 1 ? palette.lime : palette.dim);
    });
    line(ctx, [[nerveX * 0.42, 154], [nerveX * 1.52, 154]], palette.aqua, 5);
    const membranePulse = mix(nerveX * 0.68, nerveX * 1.46, clamp((position - 0.55) * 1.6));
    dot(ctx, membranePulse, 154, 4, active > 0 ? palette.lime : palette.dim);
    label(ctx, "肌纤维膜", nerveX * 0.99, 186, palette.muted, 14);

    label(ctx, "肌节", middle, 37);
    line(ctx, [[middle, 77], [middle, 171]], palette.dim, 1, [3, 4]);
    for (const x of [zLeft, zRight]) {
      line(ctx, [[x, 75], [x, 175]], palette.gold, 5);
      label(ctx, "Z 线", x, 193, palette.muted, 12);
    }
    for (const y of [103, 151]) {
      for (const [x, direction] of [[zLeft, 1], [zRight, -1]]) {
        const end = x + direction * thinLength;
        line(ctx, [[x, y], [end, y]], palette.aqua, 2.5);
        for (let index = 0; index <= 12; index++) {
          const beadX = mix(x, end, index / 12);
          dot(ctx, beadX, y + (index % 2 ? 2 : -2), 3.6, palette.aqua, palette.dark);
        }
      }
    }
    line(ctx, [[middle - thickLength / 2, 126], [middle + thickLength / 2, 126]], palette.salmon, 7);
    for (const direction of [-1, 1]) {
      for (let index = 1; index <= 4; index++) {
        const x = middle + direction * (4 + (thickLength / 2 - 5) * index / 4);
        for (const sign of [-1, 1]) {
          const angleReach = mix(9, 3, contraction);
          const tipX = x + direction * angleReach;
          const tipY = mix(126 + 12 * sign, 126 + 22 * sign, calcium);
          line(ctx, [[x, 126], [tipX, tipY]], palette.salmon, 2.4);
          oval(ctx, tipX, tipY, 5, 2.6, palette.salmon, sign * 0.32);
        }
      }
    }
    if (calcium > 0.03) {
      ctx.globalAlpha = calcium;
      for (let index = 0; index < 6; index++) {
        const x = middle + (index - 2.5) * region * 0.12;
        const y = mix(59 + index % 2 * 9, 88 + index % 2 * 4, signal);
        dot(ctx, x, y, 3, palette.lime);
      }
      ctx.globalAlpha = 1;
    }
    const rulerY = 211;
    line(ctx, [[zLeft, 204], [zLeft, rulerY], [zRight, rulerY], [zRight, 204]], palette.dim, 1.5);
    const column = region / 3;
    label(ctx, "细肌丝", middle - column, 231, palette.aqua, 13);
    label(ctx, "粗肌丝", middle, 231, palette.salmon, 13);
    label(ctx, "钙离子", middle + column, 231, palette.lime, 13);
  }

  function drawLungs(ctx, x, y) {
    line(ctx, [[x, y - 25], [x, y - 10], [x - 15, y + 4], [x + 15, y + 4], [x, y - 10]], palette.aqua, 3);
    for (const sign of [-1, 1]) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(sign, 1);
      ctx.beginPath();
      ctx.moveTo(6, -13);
      ctx.bezierCurveTo(15, -24, 29, -12, 34, 13);
      ctx.bezierCurveTo(34, 22, 19, 28, 8, 22);
      ctx.bezierCurveTo(5, 12, 5, 0, 6, -13);
      ctx.fillStyle = "#7794a6";
      ctx.fill();
      line(ctx, [[2, -12], [14, 1], [25, 12]], palette.aqua, 2.5);
      line(ctx, [[14, 1], [25, 1]], palette.aqua, 1.6);
      ctx.restore();
    }
  }

  function drawHeart(ctx, x, y, position) {
    const emphasis = Math.max(clamp(1 - position), clamp(1 - Math.abs(position - 2)));
    const scale = 1 + Math.sin(Math.PI * (position % 1)) * 0.045;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.beginPath();
    ctx.moveTo(0, -20);
    ctx.bezierCurveTo(-40, -40, -48, 5, -19, 23);
    ctx.bezierCurveTo(-10, 29, -4, 35, 4, 40);
    ctx.bezierCurveTo(32, 31, 48, 9, 32, -11);
    ctx.bezierCurveTo(22, -35, 8, -34, 0, -20);
    ctx.fillStyle = "#883f46";
    ctx.fill();
    ctx.strokeStyle = "#bd6770";
    ctx.lineWidth = 1.8;
    ctx.stroke();
    oval(ctx, -16, -7, 12, 12, position < 1 ? palette.blue : "#6385a6", -0.38);
    oval(ctx, -11, 15, 11, 15, position < 1 ? palette.blue : "#6385a6", -0.46);
    oval(ctx, 15, -11, 11, 11, position >= 1 ? palette.salmon : "#af6874", 0.35);
    oval(ctx, 14, 12, 12, 17, position >= 1 ? palette.salmon : "#af6874", 0.39);
    line(ctx, [[-25, 2], [-13, 4]], "#e3e8d8", 2);
    line(ctx, [[11, 1], [21, 0]], "#e3e8d8", 2);
    line(ctx, [[0, -7], [1, 27]], "#cd8387", 2.5);
    if (emphasis > 0.6) dot(ctx, position < 1 ? -17 : 15, -8, 4, palette.lime, palette.dark);
    ctx.restore();
  }

  function circulation(ctx, width, position) {
    const middle = width / 2;
    const spread = Math.min(144, width * 0.26);
    const pulmonaryUp = [[middle - 29, 105], [middle - spread, 104], [middle - spread, 52], [middle - 33, 52]];
    const pulmonaryDown = [[middle + 33, 52], [middle + spread, 42], [middle + spread, 96], [middle + 28, 105]];
    const bodyDown = [[middle + 29, 127], [middle + spread, 127], [middle + spread, 202], [middle + 43, 202]];
    const bodyUp = [[middle - 43, 202], [middle - spread, 204], [middle - spread, 134], [middle - 29, 122]];
    const arterial = palette.salmon;
    const venous = palette.blue;
    vessel(ctx, pulmonaryUp, venous, position < 1);
    vessel(ctx, pulmonaryDown, arterial, position >= 1 && position < 2);
    vessel(ctx, bodyDown, arterial, position >= 2 && position < 2.79);
    vessel(ctx, bodyUp, venous, position >= 2.79);

    drawLungs(ctx, middle, 57);
    drawHeart(ctx, middle, 117, position);
    slab(ctx, middle - 43, 183, 86, 34, palette.panel, 9, palette.dim);
    for (let index = 0; index < 5; index++) {
      const x = middle - 28 + index * 14;
      oval(ctx, x, 195, 6, 4, index <= 2 ? "#bd7377" : "#7da4be", -0.42);
      oval(ctx, x, 205, 6, 4, index <= 1 ? "#bd7377" : "#7da4be", 0.4);
    }
    label(ctx, "肺泡交换", middle, 19, Math.abs(position - 1) < 0.3 ? palette.lime : palette.text);
    label(ctx, "右心", middle - 63, 118, venous, 13);
    label(ctx, "左心", middle + 63, 118, arterial, 13);
    label(ctx, "周围组织", middle, 232, position >= 2.75 ? palette.lime : palette.text);
    label(ctx, "肺动脉", middle - spread, 58, venous, 13, "right");
    label(ctx, "肺静脉", middle + spread, 58, arterial, 13, "left");
    label(ctx, "静脉回流", middle - spread, 183, venous, 13, "right");
    label(ctx, "主动脉", middle + spread, 183, arterial, 13, "left");
    if (Math.abs(position - 1) <= 0.36) {
      label(ctx, "氧进入血液", middle, 89, palette.lime, 11);
    }

    const index = Math.min(2, Math.floor(position));
    const returning = position >= 2.79;
    const t = index < 2 ? clamp(position - index)
      : returning ? clamp((position - 2.79) / 0.21)
      : clamp((position - 2) / 0.79);
    const segment = returning ? bodyUp : [pulmonaryUp, pulmonaryDown, bodyDown][index];
    const color = index === 0 || returning ? venous : arterial;
    dot(ctx, ...curvedPoint(segment, t), 6, color, palette.text);
  }

  function nutrientPaths(ctx, width, position) {
    const edge = width < 500 ? 89 : 120;
    const plateX = edge * 0.72;
    const start = edge * 1.47;
    const destination = width - 13;
    const end = destination - 104;
    const laneWidth = end - start;
    const rows = [
      { y: 63, color: palette.lime, title: "碳水化合物", sink: "供能与糖原", step: 1 },
      { y: 111, color: palette.salmon, title: "蛋白质", sink: "组织修复", step: 2 },
      { y: 159, color: palette.gold, title: "脂肪", sink: "能量和脂肪酸", step: 2 },
      { y: 207, color: palette.blue, title: "水", sink: "液体平衡", step: 3 },
    ];

    const radius = edge * 0.53;
    dot(ctx, plateX, 118, radius, "#3c6253", palette.aqua);
    dot(ctx, plateX, 118, radius - 6, "#2b4c42", palette.dim);
    const foodScale = radius / 49;
    ctx.save();
    ctx.translate(plateX, 118);
    ctx.scale(foodScale, foodScale);
    oval(ctx, -14, -9, 17, 11, "#d9e196", -0.22);
    for (const [x, y, tilt] of [[-21, -13, 0.38], [-15, -6, -0.32], [-7, -11, 0.56], [-21, -5, 0.6], [-10, -15, -0.5]]) {
      oval(ctx, x, y, 3.4, 1.4, palette.lime, tilt);
    }
    oval(ctx, 17, -4, 12, 9, palette.salmon, -0.25);
    arrow(ctx, 20, -3, 0, palette.salmon, 17);
    dot(ctx, 12, -4, 1.5, palette.dark);
    for (const [x, y] of [[-17, 19], [-6, 23], [2, 16]]) oval(ctx, x, y, 4, 7, palette.gold, -0.5);
    ctx.restore();
    ctx.beginPath();
    ctx.moveTo(plateX + 15, 180);
    ctx.bezierCurveTo(plateX - 6, 203, plateX + 10, 214, plateX + 19, 207);
    ctx.bezierCurveTo(plateX + 29, 200, plateX + 26, 193, plateX + 15, 180);
    ctx.fillStyle = palette.blue;
    ctx.fill();
    label(ctx, "一顿饭", plateX, 48);
    label(ctx, "活动需求", plateX, 222, position < 0.5 ? palette.lime : palette.muted, 13);

    for (const item of rows) {
      const flowStart = [start, item.y + 8];
      const flowEnd = [end, item.y + 8];
      const intensity = clamp(1 - Math.abs(position - item.step));
      const color = intensity < 0.12 ? palette.dim : item.color;
      line(ctx, [[plateX + radius * 0.88, item.step === 3 ? 190 : 118], [start - 10, item.y + 8], flowStart], color, 1.7);
      line(ctx, [flowStart, flowEnd], color, 2);
      arrow(ctx, ...flowEnd, 0, color);
      label(ctx, item.title, start, item.y - 8, intensity > 0.15 ? item.color : palette.muted, 14, "left");
      slab(ctx, end + 6, item.y - 7, 98, 27, intensity > 0.29 ? palette.panel : palette.dark, 6, color);
      label(ctx, item.sink, end + 55, item.y + 7, palette.text, 13);
      if (intensity > 0.02) {
        const offset = clamp(position - item.step + 1);
        const x = start + laneWidth * (0.1 + offset * 0.83);
        dot(ctx, x, flowStart[1], mix(2.5, 5, intensity), item.color, palette.dark);
      }
    }
  }

  function cuffLesson(ctx, width, position) {
    const split = width * 0.49;
    const personX = split * 0.28;
    const cuffX = split * 0.54;
    const chartLeft = split + 16;
    const chartRight = width - 29;
    const pressure = position < 1 ? 154 * position : position < 2 ? mix(154, 120, position - 1) : mix(120, 67, position - 2);
    const inflate = clamp((pressure - 30) / 125);
    const cuffWidth = 34 + 4 * inflate;
    const stage = Math.round(position);

    label(ctx, "袖带与手臂支撑", split / 2, 29);
    line(ctx, [[personX - 24, 108], [personX - 24, 169], [personX + 18, 169], [personX + 12, 216]], palette.dim, 6);
    line(ctx, [[personX - 20, 218], [personX + 84, 218]], palette.dim, 1.5);
    oval(ctx, personX, 75, 13, 16, "#be9f86", -0.1);
    line(ctx, [[personX, 94], [personX, 157]], "#789e91", 29);
    line(ctx, [[personX, 157], [personX + 36, 161], [personX + 36, 207], [personX + 57, 207]], "#91b3a3", 14);
    line(ctx, [[personX + 5, 116], [cuffX + 39, 117], [split - 17, 117]], "#c29a87", 15);
    line(ctx, [[cuffX - 12, 129], [split - 10, 129]], palette.dim, 5);
    line(ctx, [[split - 23, 130], [split - 23, 194]], palette.dim, 3);
    line(ctx, [[personX - 9, 116], [split - 11, 116]], palette.gold, 1, [5, 4]);
    dot(ctx, personX + 3, 116, 4, palette.salmon);
    if (position >= 0.18) {
      slab(ctx, cuffX - cuffWidth / 2, 104 - 2 * inflate, cuffWidth, 27 + inflate * 4, "#3b718b", 4, stage === 1 ? palette.lime : palette.blue);
      line(ctx, [[cuffX, 134], [cuffX + 1, 151], [cuffX + 23, 163], [cuffX + 26, 180]], palette.blue, 2.7);
      oval(ctx, cuffX + 27, 185, 9, 13, "#59869b", 0.4);
    }
    label(ctx, "上臂与心脏同高", split / 2, 231, palette.muted, 13);

    label(ctx, "放气压力示意", (chartLeft + chartRight) / 2, 29);
    const y = value => 194 - value * 0.83;
    line(ctx, [[chartLeft, 55], [chartLeft, 194], [chartRight, 194]], palette.dim, 1.5);
    line(ctx, [[chartLeft, y(120)], [chartRight, y(120)]], palette.salmon, 1, [4, 4]);
    line(ctx, [[chartLeft, y(78)], [chartRight, y(78)]], palette.aqua, 1, [4, 4]);
    const xStart = chartLeft + 8;
    const xEnd = chartRight - 8;
    const xMiddle = (xStart + xEnd) / 2;
    const x = position < 1 ? xStart : mix(xStart, xEnd, (position - 1) / 2);
    const trajectory = [[xStart, y(154)], [xMiddle, y(120)], [xEnd, y(67)]];
    line(ctx, trajectory, palette.dim, 2, [4, 4]);
    if (position >= 1) {
      const reached = position >= 2 ? trajectory.slice(0, 2) : [trajectory[0]];
      line(ctx, [...reached, [x, y(pressure)]], palette.lime, 3);
    }
    dot(ctx, x, y(pressure), 5, palette.lime, palette.dark);
    label(ctx, "收缩压 120", chartRight, y(120) - 12, palette.salmon, 12, "right");
    label(ctx, "舒张压 78", chartRight, y(78) + 12, palette.aqua, 12, "right");
    label(ctx, "mmHg · 示例", chartLeft + 2, 51, palette.muted, 11, "left");
    if (stage >= 2 && pressure > 78) {
      const waves = Array.from({ length: 23 }, (_, index) => {
        const value = Math.sin(index * Math.PI / 3) * Math.sin(index * Math.PI / 22) * 7;
        return [mix(chartLeft, chartRight, index / 22), 222 + value];
      });
      line(ctx, waves, palette.salmon, 2);
      label(ctx, "听到柯氏音", (chartLeft + chartRight) / 2, 238, palette.salmon, 12);
    } else {
      line(ctx, [[chartLeft, 222], [chartRight, 222]], palette.dim, 1.5);
      if (stage === 3) label(ctx, "声音消失 · 120/78", (chartLeft + chartRight) / 2, 238, palette.aqua, 12);
    }
  }

  const diagrams = {
    1: firingAndFilaments,
    2: circulation,
    7: nutrientPaths,
    11: cuffLesson,
  };

  function draw(ctx, chapterId, width, height, position, stages) {
    const diagram = diagrams[chapterId];
    if (!diagram || width <= 0 || height <= 0) return false;
    const sceneWidth = width < 500 ? 425 : 620;
    const sceneHeight = 247;
    const scale = Math.min(width / sceneWidth, height / sceneHeight);
    ctx.save();
    ctx.translate((width - sceneWidth * scale) / 2, (height - sceneHeight * scale) / 2);
    ctx.scale(scale, scale);
    diagram(ctx, sceneWidth, clamp(position, 0, stages.length - 1));
    ctx.restore();
    return true;
  }

  window.NSCAScienceMotion = { draw };
})();
