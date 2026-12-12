const test = require('node:test');
const assert = require('node:assert/strict');

global.window = {};
require('../dist/study-progress.js');
const { create } = window.NSCAStudyProgress;
const bank = { 1: [
  ['A', ['yes', 'no'], 0],
  ['B', ['yes', 'no'], 1],
  ['C', ['yes', 'no'], 0]
] };
const order = () => [2, 0, 1];

function storageFor(state) {
  const storage = new Map([['nsca-cpt-study-v1', JSON.stringify(state)]]);
  return { getItem: storage.get.bind(storage), setItem: storage.set.bind(storage) };
}

test('v1 sessions keep their seed, replies and cursor when the bank grows', () => {
  const old = { order: [0, 1], answers: { 0: 0 }, replies: { 0: 'yes' }, cursor: 1, seed: 17 };
  const storage = storageFor({ runs: { '1-full': old } });
  const progress = create(bank, order, storage);
  const { run } = progress.openQuiz(1, false);
  assert.deepEqual(run.order, [0, 1, 2]);
  assert.equal(run.seed, 17);
  assert.equal(run.cursor, 1);
  assert.equal(run.replies[0], 'yes');
  assert.deepEqual(progress.summary(1), { answered: 1, total: 3, done: false });
});

test('completed full quizzes and retries retain their original question sets', () => {
  const completed = { order: [0], answers: { 0: 0 }, done: true };
  const retry = { order: [1], answers: {}, cursor: 0 };
  const storage = storageFor({ runs: { '1-full': completed, '1-retry': retry } });
  const progress = create(bank, order, storage);
  assert.deepEqual(progress.summary(1), { answered: 1, total: 1, done: true });
  assert.deepEqual(progress.openQuiz(1, true).run.order, [1]);
});

test('stale indices and invalid answers cannot strand the learner or break review', () => {
  const run = { order: [9, 0, 0, 1], cursor: 8, answers: { 0: 1, 1: 9 }, done: true };
  const wrong = { '1:0': { id: 1, i: 0, sel: 1 }, '1:9': { id: 1, i: 9, sel: 1 }, bad: null };
  const progress = create(bank, order, storageFor({ runs: { '1-full': run }, wrong }));
  const quiz = progress.openQuiz(1, false);
  assert.deepEqual(quiz.run.order, [0, 1, 2]);
  assert.equal(quiz.run.cursor, 1);
  assert.deepEqual(quiz.run.answers, { 0: 1 });
  assert.equal(quiz.run.done, false);
  assert.deepEqual(progress.mistakes(), [wrong['1:0']]);
});

test('answers, mistakes and scores survive reload and a successful retry', () => {
  const storage = storageFor({});
  const progress = create(bank, order, storage);
  const quiz = progress.openQuiz(1, false);
  quiz.step(1);
  assert.equal(quiz.run.cursor, 0);
  quiz.answer(2, 1, 'no');
  quiz.answer(2, 0);
  quiz.step(1);
  quiz.answer(0, 0);
  quiz.step(1);
  quiz.answer(1, 1);
  quiz.step(1);
  assert.deepEqual(quiz.incorrect(), [2]);
  const resumed = create(bank, order, storage);
  assert.equal(resumed.mistakes()[0].reply, 'no');
  const retry = resumed.openQuiz(1, true);
  assert.deepEqual(retry.run.order, [2]);
  retry.answer(2, 0);
  retry.step(1);
  assert.deepEqual(create(bank, order, storage).mistakes(), []);
  assert.equal(JSON.parse(storage.getItem('nsca-cpt-study-v1')).best[1], 2);
});
