(() => {
  'use strict';

  const clamp = (value, from, to) => Math.max(from, Math.min(to, value));
  let mountCount = 0;

  function mount(host, lesson, labels = {}) {
    if (!lesson) return () => {};
    const [lessonTitle, caption, , variant, lessonStages] = lesson;
    const chapter = Number(host.dataset.chapterId || Object.keys(window.NSCA_MOTIONS || {}).find(id => window.NSCA_MOTIONS[id] === lesson));
    const movement = window.NSCAMovementScenes?.scenes[variant];
    const format = labels.format || '动态讲解';
    const title = labels.title || lessonTitle;
    const lead = labels.lead || caption;
    const stages = movement?.stages || lessonStages;
    const stops = movement?.stops || stages.map((_, i) => i / Math.max(1, stages.length - 1));
    const boundaries = movement?.boundaries || stops.map((stop, i) => i ? (stops[i - 1] + stop) / 2 : 0);
    const duration = movement?.duration || Math.max(4700, stages.length * 1800);
    const stamp = ++mountCount;
    const readingId = `motion-reading-${stamp}`;
    const trackId = `motion-track-${stamp}`;

    host.innerHTML = `
      <section class="motion${movement ? ' motion--movement' : ''}">
        <header class="motion-h">
          <p class="eyebrow" data-motion-format></p><h2 data-motion-title></h2><p data-motion-lead></p>
        </header>
        <div class="motion-stage">
          <canvas role="img" aria-describedby="${readingId}">使用下方的阶段按钮查看动作讲解。</canvas>
          <span class="motion-view-label" data-motion-view hidden></span>
        </div>
        <div class="motion-legend" aria-label="图例" hidden></div>
        <div class="sv-motion-deck motion-transport">
          <div class="motion-step-buttons" role="group" aria-label="动画播放控制">
            <button type="button" class="outline motion-prev">上一步</button>
            <button type="button" class="outline motion-play">播放</button>
            <button type="button" class="outline motion-next">下一步</button>
          </div>
          <div class="motion-track">
            <label for="${trackId}">进度</label>
            <input id="${trackId}" type="range" min="0" max="1000" step="5" value="0">
            <output for="${trackId}" aria-hidden="true">0%</output>
          </div>
        </div>
        <div class="motion-tabs" role="group" aria-label="选择阶段"></div>
        <section class="motion-reading" id="${readingId}" aria-live="polite" aria-atomic="true">
          <span class="eyebrow" data-motion-step></span>
          <h3 data-motion-phase></h3>
          <p data-motion-explanation></p>
          <p class="motion-cue" data-motion-cue hidden></p>
        </section>
      </section>`;
    const lookup = selector => host.querySelector(selector);
    const canvas = lookup('canvas');
    const context = canvas.getContext('2d');
    const buttons = lookup('.motion-tabs');
    const play = lookup('.motion-play');
    const prev = lookup('.motion-prev');
    const next = lookup('.motion-next');
    const track = lookup('input[type=range]');
    const output = lookup('output');
    const cue = lookup('[data-motion-cue]');
    const controller = new AbortController();
    const listen = (element, event, handler) => element.addEventListener(event, handler, { signal: controller.signal });
    let progress = 0;
    let active = -1;
    let animation = 0;
    let clock = 0;
    let visible = true;

    lookup('[data-motion-format]').textContent = format;
    lookup('[data-motion-title]').textContent = title;
    lookup('[data-motion-lead]').textContent = lead;
    canvas.setAttribute('aria-label', `${title}示意图`);
    if (movement) {
      const viewLabel = lookup('[data-motion-view]');
      viewLabel.textContent = movement.label;
      viewLabel.hidden = false;
      const legend = lookup('.motion-legend');
      legend.hidden = false;
      for (const [key, text] of movement.legend) {
        const item = document.createElement('span');
        item.className = `motion-legend-${key}`;
        item.textContent = text;
        legend.append(item);
      }
    }

    stages.forEach((stage, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = stage[2];
      listen(button, 'click', () => seek(i));
      buttons.append(button);
    });

    function draw() {
      if (!context || !visible) return;
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!width || !height) return;
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      const backingWidth = Math.round(width * ratio);
      const backingHeight = Math.round(height * ratio);
      if (canvas.width !== backingWidth || canvas.height !== backingHeight) {
        canvas.width = backingWidth;
        canvas.height = backingHeight;
      }
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.clearRect(0, 0, width, height);
      context.lineCap = 'round';
      context.lineJoin = 'round';
      if (movement) window.NSCAMovementScenes.draw(context, variant, width, height, progress, active);
      else window.NSCAScienceMotion.draw(context, chapter, width, height, progress * (stages.length - 1), stages);
    }

    function displayPhase(index) {
      active = index;
      const stage = stages[active];
      lookup('[data-motion-step]').textContent = `阶段 ${active + 1} / ${stages.length}`;
      lookup('[data-motion-phase]').textContent = stage[0];
      lookup('[data-motion-explanation]').textContent = stage[1];
      const reminder = movement?.cues[active];
      if (reminder) {
        const name = document.createElement('strong');
        name.textContent = reminder[0];
        cue.replaceChildren(name, ` ${reminder[1]}`);
        cue.hidden = false;
      }
      Array.from(buttons.children).forEach((button, i) => button.setAttribute('aria-pressed', String(i === active)));
      prev.disabled = active === 0;
      next.disabled = active === stages.length - 1;
    }

    function update(value) {
      progress = clamp(value, 0, 1);
      const index = boundaries.findLastIndex(boundary => progress >= boundary);
      if (index !== active) displayPhase(index);
      const percent = `${Math.round(progress * 100)}%`;
      track.value = String(Math.round(progress * 1000));
      track.setAttribute('aria-valuetext', `${stages[active][2]}，${percent}`);
      output.value = percent;
      draw();
    }

    function pause() {
      cancelAnimationFrame(animation);
      animation = 0;
      clock = 0;
      play.textContent = '播放';
    }

    function seek(index) {
      pause();
      update(stops[clamp(index, 0, stages.length - 1)]);
    }

    function tick(now) {
      const elapsed = clock ? Math.min(70, now - clock) : 0;
      clock = now;
      update(progress + elapsed / duration);
      if (progress >= 1) pause();
      else animation = requestAnimationFrame(tick);
    }

    listen(prev, 'click', () => seek(active - 1));
    listen(next, 'click', () => seek(active + 1));
    listen(play, 'click', () => {
      if (animation) { pause(); return; }
      if (progress >= 1) update(0);
      play.textContent = '暂停';
      animation = requestAnimationFrame(tick);
    });
    listen(track, 'input', () => {
      pause();
      update(Number(track.value) / 1000);
    });

    const resize = typeof ResizeObserver === 'function' ? new ResizeObserver(draw) : null;
    if (resize) resize.observe(canvas);
    else listen(window, 'resize', draw);
    const intersection = typeof IntersectionObserver === 'function' ? new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) draw();
      else pause();
    }) : null;
    intersection?.observe(canvas);
    update(0);

    return () => {
      pause();
      controller.abort();
      resize?.disconnect();
      intersection?.disconnect();
    };
  }

  window.NSCAMotion = { mount };
})();
