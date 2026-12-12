(() => {
  'use strict';

  function create({ main, progress, practice, refreshNav, updateMistakeCount, catalog, display }) {
    const { chapters, sections, bank, questionCount } = catalog;
    const { esc, num, sectionHead } = display;

    function list() {
      const groups = sections.map(({ name, chapters }) => {
        const rows = chapters.map(c => {
          const { answered, total, done } = progress.summary(c.id);
          const status = done ? '查看成绩' : answered ? '继续测验' : '开始测验';
          return `<a class="quiz-row" data-active="${!!answered && !done}" href="#quiz/${c.id}">
            <span class="quiz-num">${num(c.id)}</span><strong>${esc(c.title)}</strong>
            <span class="quiz-progress"><progress value="${answered}" max="${total}" aria-label="作答进度"></progress>${answered} / ${total} 题</span>
            <span class="quiz-action">${status} →</span></a>`;
        }).join('');
        return `<section class="quiz-group"><h2>${esc(name)}</h2>${rows}</section>`;
      }).join('');
      main.innerHTML = `<div class="page-head quiz-head"><p class="eyebrow">${chapters.length} 章 · ${questionCount} 道题</p>
        <h1>章节测验</h1></div><div class="quiz-list">${groups}</div>`;
    }

    function wrongCard(id, i, selection, reply) {
      const [stem, options, correct, explanation] = bank[id][i];
      return `<details class="wrong-card"><summary>${esc(stem)}</summary>
        <p>你的作答 · ${esc(reply ?? options[selection])}</p>
        <p><b>正确答案 · ${esc(options[correct])}</b></p><p>${esc(explanation)}</p></details>`;
    }

    function review() {
      const items = progress.mistakes();
      const groups = chapters.map(c => {
        const mistakes = items.filter(item => item.id === c.id);
        if (!mistakes.length) return '';
        const retry = `<button class="outline" data-retry="${c.id}">重练本章错题</button>`;
        return sectionHead(`第 ${num(c.id)} 章`, esc(c.title), retry) +
          mistakes.map(item => wrongCard(c.id, item.i, item.sel, item.reply)).join('');
      }).join('');
      main.innerHTML = `<div class="page-head"><p class="eyebrow">个人练习记录</p><h1>错题本</h1>
        <p>${items.length ? `有 ${items.length} 道题待复习。重练答对后会从这里移除。` : '答错的题会按章节收在这里，可以逐题看解析，也可以重新练习。'}</p></div>` +
        (groups || '<div class="empty"><h2>目前没有待复习的错题</h2><a class="button primary" href="#quiz">选择章节测验</a></div>');
      main.querySelectorAll('[data-retry]').forEach(button => {
        button.onclick = () => {
          const id = Number(button.dataset.retry);
          progress.begin(id, true);
          location.hash = 'retry/' + id;
        };
      });
    }

    function results(host, id, retry, session) {
      const { run } = session;
      const revisit = session.incorrect();
      const total = run.order.length;
      const right = total - revisit.length;
      host.innerHTML = `<section class="pr-result"><div><span>本次练习成绩</span>
        <h2>${Math.round(right * 100 / total)}<small>%</small></h2><p>答对 ${right} / ${total} 题</p></div>
        <div class="action-row"><button class="button primary" data-restart>${retry ? '重练剩余错题' : '重新练习'}</button>
        <a class="outline button" href="#review">查看错题本</a></div></section>
        ${revisit.length ? `<details class="pr-revisit"><summary>查看本次错题 · ${revisit.length} 题</summary>
          ${revisit.map(i => wrongCard(id, i, run.answers[i], run.replies[i])).join('')}</details>` : ''}`;
    }

    function quiz(chapter, retry = false) {
      const { id, title } = chapter;
      main.innerHTML = `<div class="page-head quiz-head">
        <div class="quiz-trail"><a href="${retry ? '#review' : '#quiz'}">← ${retry ? '错题本' : '全部测验'}</a>
          <a href="#chapter/${id}">返回本章</a></div>
        <p class="eyebrow">${retry ? '错题重练' : '章节测验'} · 第 ${num(id)} 章</p>
        <h1>${esc(title)}</h1></div><div id="quiz-workspace"></div>`;
      const host = main.querySelector('#quiz-workspace');
      if (!bank[id]?.length) {
        host.innerHTML = '<div class="empty">本章题库未能加载，请刷新页面重试。</div>';
        return;
      }
      let session = progress.openQuiz(id, retry);
      let cleanup;
      function draw() {
        cleanup?.();
        cleanup = undefined;
        const { run } = session;
        if (!run.order.length) {
          host.innerHTML = '<div class="empty"><h2>本章暂无待重练错题</h2><a href="#review">返回错题本</a></div>';
          return;
        }
        if (run.done) {
          results(host, id, retry, session);
          host.querySelector('[data-restart]').onclick = () => {
            progress.begin(id, retry);
            session = progress.openQuiz(id, retry);
            refreshNav();
            draw();
          };
          return;
        }
        const index = run.order[run.cursor];
        cleanup = practice.render(host, {
          question: bank[id][index], cursor: run.cursor, total: run.order.length,
          answered: Object.hasOwn(run.answers, index), choice: run.answers[index],
          replyText: run.replies[index], optionSeed: run.seed + index * 3907,
          onAnswer(selection, reply) {
            session.answer(index, selection, reply);
            updateMistakeCount();
            draw();
            host.querySelector('[data-next]')?.focus({ preventScroll: true });
          },
          onStep(direction) {
            session.step(direction);
            if (run.done) refreshNav();
            draw();
            const stem = host.querySelector('.pr-stem,.pr-result h2');
            stem.tabIndex = -1;
            stem.focus({ preventScroll: true });
          }
        });
      }
      draw();
      return () => cleanup?.();
    }

    return { list, review, quiz };
  }

  window.NSCAQuizPages = { create };
})();
