(() => {
  'use strict';

  const storageKey = 'nsca-cpt-study-v1';
  const runKey = (id, retry) => `${id}-${retry ? 'retry' : 'full'}`;
  const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  const validChoice = (question, choice) =>
    Number.isInteger(choice) && choice >= 0 && choice < question[1].length;

  // Saved answers use the original bank indices, even when a quiz shows new items first.
  function restoreRun(saved, questions) {
    if (!Array.isArray(saved?.order)) return null;
    const order = [...new Set(saved.order.filter(i => Number.isInteger(i) && questions[i]))];
    if (!order.length) return null;

    const answers = {};
    const replies = {};
    for (const i of order) {
      if (!validChoice(questions[i], saved.answers?.[i])) continue;
      answers[i] = saved.answers[i];
      if (typeof saved.replies?.[i] === 'string') replies[i] = saved.replies[i];
    }
    const firstBlank = order.findIndex(i => !Object.hasOwn(answers, i));
    const done = saved.done === true && firstBlank === -1;
    const last = firstBlank === -1 ? order.length - 1 : firstBlank;
    const cursor = Number.isInteger(saved.cursor) ? Math.max(0, Math.min(saved.cursor, last)) : 0;
    const seed = Number.isFinite(saved.seed) ? saved.seed : 0;
    return { order, answers, replies, cursor, seed, done };
  }

  function create(bank, questionOrder, storage) {
    let state;
    try {
      storage ??= window.localStorage;
      state = JSON.parse(storage.getItem(storageKey));
    } catch {
      // Storage can be blocked, or a previous write may contain invalid JSON.
    }
    if (!isRecord(state)) state = {};
    for (const name of ['read', 'runs', 'wrong', 'best']) {
      if (!isRecord(state[name])) state[name] = {};
    }

    function persist() {
      try {
        storage?.setItem(storageKey, JSON.stringify(state));
      } catch {
        // Keep the in-memory session usable if browser storage is full or blocked.
      }
    }

    function mistakes() {
      const valid = [];
      for (const [key, item] of Object.entries(state.wrong)) {
        if (!Number.isInteger(item?.id) || !Number.isInteger(item.i)) continue;
        const question = bank[item.id]?.[item.i];
        if (key !== `${item.id}:${item.i}` || !question || !validChoice(question, item.sel)) continue;
        if (item.sel !== question[2]) valid.push(item);
      }
      return valid;
    }

    function visit(id) {
      state.last = id;
      persist();
    }

    function toggleRead(id) {
      if (state.read[id]) delete state.read[id];
      else state.read[id] = true;
      persist();
      return !!state.read[id];
    }

    function summary(id) {
      const run = restoreRun(state.runs[runKey(id, false)], bank[id] || []);
      return {
        answered: run ? Object.keys(run.answers).length : 0,
        total: run?.done ? run.order.length : bank[id]?.length || 0,
        done: !!run?.done
      };
    }

    function begin(id, retry) {
      const order = retry
        ? mistakes().filter(item => item.id === id).map(item => item.i).sort((a, b) => a - b)
        : questionOrder(bank[id]);
      const run = { order, answers: {}, replies: {}, cursor: 0, seed: Math.floor(Math.random() * 1e9), done: false };
      state.runs[runKey(id, retry)] = run;
      persist();
      return run;
    }

    function openQuiz(id, retry) {
      const questions = bank[id];
      const key = runKey(id, retry);
      const run = restoreRun(state.runs[key], questions) || begin(id, retry);
      state.runs[key] = run;
      // Only expand unfinished full quizzes. Completed results and retries have fixed question sets.
      if (!retry && !run.done && run.order.length < questions.length) {
        const preferred = questionOrder(questions);
        if (!Object.keys(run.answers).length && !run.cursor) run.order = preferred;
        else run.order.push(...preferred.filter(i => !run.order.includes(i)));
        persist();
      }

      function incorrect() {
        return run.order.filter(i => run.answers[i] !== questions[i][2]);
      }

      function answer(index, selection, reply) {
        if (run.done || index !== run.order[run.cursor] || Object.hasOwn(run.answers, index)) return;
        const question = questions[index];
        if (!question || !validChoice(question, selection)) return;
        run.answers[index] = selection;
        if (reply !== undefined) run.replies[index] = reply;
        const key = `${id}:${index}`;
        if (selection === question[2]) delete state.wrong[key];
        else state.wrong[key] = { id, i: index, sel: selection, reply };
        persist();
      }

      function step(direction) {
        if (run.done || !run.order.length) return;
        if (direction === -1 && run.cursor > 0) {
          run.cursor--;
        } else if (direction === 1 && Object.hasOwn(run.answers, run.order[run.cursor])) {
          if (run.cursor < run.order.length - 1) run.cursor++;
          else {
            run.done = true;
            const right = run.order.length - incorrect().length;
            if (!retry) state.best[id] = Math.max(state.best[id] || 0, right);
          }
        } else return;
        persist();
      }

      return { run, incorrect, answer, step };
    }

    return {
      get last() { return state.last; },
      isRead: id => !!state.read[id],
      visit, toggleRead, mistakes, summary, begin, openQuiz
    };
  }

  window.NSCAStudyProgress = { create };
})();
