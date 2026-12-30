const test = require('node:test');
const assert = require('node:assert');
const { memoryOf, DAY } = require('./memory.js');

const start = 1_700_000_000_000;
const check = (rating, days) => ({ id: 'nash', rating, at: start + days * DAY });

test('a new idea comes back after a day', () => {
  assert.deepEqual(memoryOf('nash', [], start), { level: 0, dueAt: start + DAY });
});

test('remembering on time widens the gap to 3, then 7 days', () => {
  assert.equal(memoryOf('nash', [check('remembered', 1)], start).dueAt, start + 4 * DAY);
  const m = memoryOf('nash', [check('remembered', 1), check('remembered', 4)], start);
  assert.deepEqual(m, { level: 2, dueAt: start + 11 * DAY });
});

test('checking again too early changes nothing', () => {
  const m = memoryOf('nash', [check('remembered', 1), check('remembered', 1.1)], start);
  assert.deepEqual(m, { level: 1, dueAt: start + 4 * DAY });
});

test('forgetting goes back to a day', () => {
  const m = memoryOf('nash', [check('remembered', 1), check('revisit', 4)], start);
  assert.deepEqual(m, { level: 0, dueAt: start + 5 * DAY });
});

test('other ideas do not count, and the gap stops at 90 days', () => {
  assert.equal(memoryOf('kelly', [check('remembered', 1)], start).level, 0);
  const many = Array.from({ length: 12 }, (_, i) => check('remembered', (i + 1) * 100));
  assert.equal(memoryOf('nash', many, start).level, 5);
});
