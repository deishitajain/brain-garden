const test = require('node:test');
const assert = require('node:assert');
const m = require('./models.js');

const near = (a, b, gap) => assert.ok(Math.abs(a - b) <= gap, `${a} is not within ${gap} of ${b}`);

test('any slips pull two tit for tat players down to coin flipping, and forgiving helps', () => {
  near(m.match('copy', 'copy', 4000, 0, m.randomFrom(1)).forA, 3, 0);
  near(m.match('copy', 'copy', 200000, 0.05, m.randomFrom(1)).forA, 2.25, 0.05);
  assert.ok(m.match('forgive', 'forgive', 20000, 0.05, m.randomFrom(1)).forA > 2.6);
});

test('tit for tat needs just under 6% of the crowd to take over', () => {
  assert.ok(m.crowd(0.05, 400).at(-1) < 0.05);
  assert.ok(m.crowd(0.07, 400).at(-1) > 0.99);
});

test('the extortion rule keeps three times your gain, however you play', () => {
  for (const q of [0.1, 0.4, 0.75, 1]) {
    const { it, you } = m.extort(q);
    near(it - 1, 3 * (you - 1), 1e-6);
  }
  assert.ok(m.extort(1).you > m.extort(0.5).you);
  near(m.extort(0).you, 1, 1e-6);
});

test('betting 20% grows a 60% coin fastest, and that growth equals the information', () => {
  const best = Array.from({ length: 99 }, (_, i) => i / 100).sort((a, b) => m.growth(b, 0.6) - m.growth(a, 0.6))[0];
  assert.equal(best, 0.2);
  for (const p of [0.55, 0.6, 0.9, 1]) near(m.growth(2 * p - 1, p), m.infoIn(p), 1e-9);
  near(m.growth(0.1, 0.6) / m.growth(0.2, 0.6), 0.75, 0.02);
  near(m.growth(0.39, 0.6), 0, 0.001);
});

test('queue formulas match a long simulation', () => {
  const mean = list => list.reduce((a, b) => a + b) / list.length;
  for (const [a, s] of [[true, true], [true, false], [false, true], [false, false]]) {
    near(mean(m.waits(a, s, m.randomFrom(5), 400000)), m.longRunWait(a, s), 0.4);
  }
  assert.equal(m.timeInShop(19, 20), 60);
  near(m.ownLines(0.9), 27, 1e-9);
  near(m.oneLine(0.9), 12.8, 0.05);
});

test('the shortcut takes everyone from 65 to 80 minutes, and nobody gains by leaving it', () => {
  assert.equal(m.roads(0).average, 65);
  assert.equal(m.roads(4000).average, 80);
  assert.ok(m.roads(4000).outer > m.roads(4000).through);
});

test('both sides reach the same secret, and loops give the factors of 15', () => {
  for (let a = 1; a < 22; a++) {
    assert.equal(m.clockPower(8, a, 23), m.clockPower(m.clockPower(5, a, 23), 6, 23));
  }
  assert.deepEqual(m.loopOf(7, 15).powers, [7, 4, 13, 1]);
  assert.deepEqual([2, 4, 7, 8, 11, 13, 14].map(b => m.loopOf(b, 15).works), [true, true, true, true, true, true, false]);
});

test('the guesser learns a rhythm but cannot beat a real coin', () => {
  const score = presses => {
    const g = m.makeGuesser();
    let right = 0;
    for (const p of presses) { right += g.guess() === p; g.learn(p); }
    return right / presses.length;
  };
  assert.ok(score('HTTHTTHTTHTTHTTHTTHTTHTTHTTHTTHTTHTTHTTH') > 0.85);
  const r = m.randomFrom(9);
  near(score(Array.from({ length: 40000 }, () => (r() < 0.5 ? 'H' : 'T'))), 0.5, 0.02);
});

test('birthdays match after about 24 people, and the recipe alternates odd and even', () => {
  const r = m.randomFrom(2);
  const mean = Array.from({ length: 20000 }, () => m.birthdayRoom(r).people).reduce((a, b) => a + b) / 20000;
  near(mean, 24.6, 0.3);
  const next = m.makeRecipe(2024);
  let last = next();
  for (let i = 0; i < 100; i++) { const now = next(); assert.notEqual(now % 2, last % 2); last = now; }
});

test('one calm person decides whether the crowd runs', () => {
  const limits = Array.from({ length: 50 }, (_, i) => i);
  assert.equal(m.rush(limits).flat().length, 50);
  assert.equal(m.rush(limits, 1).flat().length, 1);
  assert.equal(m.rush(limits, 30).flat().length, 30);
});

test('five invites together fill the grid and five apart do nothing', () => {
  assert.equal(m.spreadApp([44, 45, 46, 54, 55]).on.size, 100);
  assert.equal(m.spreadApp([0, 9, 90, 99, 45]).on.size, 5);
});

test('following the crowd makes one of two equal apps win', () => {
  const r = m.randomFrom(4);
  const gap = f => Array.from({ length: 200 }, () => Math.abs(m.twoApps(f, r) - 0.5)).reduce((a, b) => a + b) / 200;
  assert.ok(gap(0) < 0.03);
  assert.ok(gap(1) > 0.4);
});

test('stalls, stopping and insurance', () => {
  assert.equal(m.beachShare(30, 31), 30.5);
  assert.ok(m.beachShare(m.beachReply(30), 30) > 60);
  const best = Array.from({ length: 20 }, (_, i) => i).sort((a, b) => m.bestChance(b) - m.bestChance(a))[0];
  assert.equal(best, 7);
  near(m.bestChance(7), 0.384, 0.001);
  assert.ok(m.insure(500).profit < 0);
  assert.ok(m.insure(840).profit < 0);
  assert.ok(m.insure(900).profit > 0);
  assert.ok(m.insure(900).buyers < 30);
});
