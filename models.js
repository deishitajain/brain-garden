// The sums behind the digs. Nothing in here touches the page, so
// `node --test` can check it.

// A small random number maker. The same seed always gives the same run.
function randomFrom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- Sharing and taking ----------
// true means share, false means take. Points: both share 3, both take 1,
// a lone taker 5, a lone sharer 0.

const points = (me, them) => (me ? (them ? 3 : 0) : (them ? 5 : 1));

// Each player sees their own past moves, the other's, and a random number maker.
const PLAYERS = {
  share: { name: 'Always share', move: () => true },
  take: { name: 'Always take', move: () => false },
  copy: { name: 'Tit for tat', move: (me, them) => them.at(-1) ?? true },
  grudge: { name: 'Grudge holder', move: (me, them) => !them.includes(false) },
  sneak: { name: 'Sneaky copycat', move: (me, them, random) => (them.at(-1) ?? true) && random() > 0.1 },
  coin: { name: 'Coin flipper', move: (me, them, random) => random() < 0.5 },
  forgive: { name: 'Forgiving copycat', move: (me, them, random) => (them.at(-1) ?? true) || random() < 1 / 3 },
};

// slip: the chance that a move comes out as its opposite.
function match(a, b, rounds, slip, random) {
  const A = [], B = [];
  let forA = 0, forB = 0;
  for (let i = 0; i < rounds; i++) {
    let x = PLAYERS[a].move(A, B, random);
    let y = PLAYERS[b].move(B, A, random);
    if (random() < slip) x = !x;
    if (random() < slip) y = !y;
    A.push(x);
    B.push(y);
    forA += points(x, y);
    forB += points(y, x);
  }
  return { A, B, forA: forA / rounds, forB: forB / rounds };
}

// Everyone meets everyone, and a copy of themselves. Returns average points a round, best first.
function tournament(names, random, rounds = 200, repeats = 5) {
  const total = Object.fromEntries(names.map(n => [n, 0]));
  for (let r = 0; r < repeats; r++) {
    names.forEach((a, i) => names.slice(i).forEach(b => {
      const m = match(a, b, rounds, 0, random);
      total[a] += m.forA;
      if (a !== b) total[b] += m.forB;
    }));
  }
  return names.map(id => ({ id, score: total[id] / repeats / names.length })).sort((x, y) => y.score - x.score);
}

// A crowd of tit for tat players and takers, who meet at random for ten rounds.
// Each generation, a kind grows if it scores above the crowd's average.
function crowd(start, generations = 40) {
  const copy = { copy: 30, take: 9 }, take = { copy: 14, take: 10 };
  const line = [start];
  let x = start;
  for (let i = 0; i < generations; i++) {
    const c = x * copy.copy + (1 - x) * copy.take;
    const t = x * take.copy + (1 - x) * take.take;
    x = (x * c) / (x * c + (1 - x) * t);
    line.push(x);
  }
  return line;
}

// Press and Dyson's extortion rule, with a factor of three. The chance that it
// shares after: both shared, only it shared, only you shared, both took.
const EXTORT = [11 / 13, 1 / 2, 7 / 26, 0];

// Long run points when you share with chance q every round.
function extort(q) {
  let state = [0.25, 0.25, 0.25, 0.25];
  for (let i = 0; i < 2000; i++) {
    const shares = state.reduce((sum, chance, k) => sum + chance * EXTORT[k], 0);
    state = [shares * q, shares * (1 - q), (1 - shares) * q, (1 - shares) * (1 - q)];
  }
  const [both, onlyIt, onlyYou, none] = state;
  return { it: 3 * both + 5 * onlyYou + none, you: 3 * both + 5 * onlyIt + none };
}

// ---------- Betting ----------

// Growth per flip, in doublings, when you bet a fraction f at even odds and win with chance p.
function growth(f, p) {
  const lose = p < 1 ? (1 - p) * Math.log2(1 - f) : 0;
  return p * Math.log2(1 + f) + lose;
}

// Information in a tip that is right with chance p, in bits.
const infoIn = p => (p >= 1 ? 1 : 1 + p * Math.log2(p) + (1 - p) * Math.log2(1 - p));

// Everyone starts with 100 and bets on a coin that adds 50% or takes 40%.
function thousandLives(random, people = 1000, flips = 50) {
  const ends = Array.from({ length: people }, () => {
    let money = 100;
    for (let i = 0; i < flips; i++) money *= random() < 0.5 ? 1.5 : 0.6;
    return money;
  }).sort((a, b) => a - b);
  return { ends, average: ends.reduce((a, b) => a + b) / people, middle: ends[people / 2], up: ends.filter(m => m > 100).length };
}

// ---------- Queues ----------

const spread = (mean, random) => -mean * Math.log(1 - random());

// Minutes from joining to leaving, one server, random arrivals and random service.
const timeInShop = (arrive, serve) => 60 / (serve - arrive);

// Waits, in minutes, for people who come every 4 minutes and take 3 to serve, on average.
function waits(randomArrivals, randomService, random, people = 60) {
  const out = [];
  let now = 0, free = 0;
  for (let i = 0; i < people; i++) {
    now += randomArrivals ? spread(4, random) : 4;
    const start = Math.max(now, free);
    out.push(start - now);
    free = start + (randomService ? spread(3, random) : 3);
  }
  return out;
}

// The same thing over the long run, from the standard formulas.
function longRunWait(randomArrivals, randomService) {
  const busy = 3 / 4;
  if (!randomArrivals && !randomService) return 0;
  if (randomArrivals) return (randomService ? 1 : 0.5) * 3 * busy / (1 - busy);
  let s = 0.5;
  for (let i = 0; i < 200; i++) s = Math.exp(-(1 - s) / busy);
  return 3 * s / (1 - s);
}

// Two tills, 3 minutes a person, each busy this share of the time.
const ownLines = busy => 3 * busy / (1 - busy);
const oneLine = busy => 3 * busy * busy / (1 - busy * busy);

// Buses that turn up at random, ten minutes apart on average.
function busTimes(random, until) {
  const out = [];
  for (let t = spread(10, random); t < until; t += spread(10, random)) out.push(t);
  return out;
}

// Four thousand drivers. Two roads slow down with traffic, two always take 45 minutes.
// `through` is how many use the shortcut; the rest split evenly.
function roads(through) {
  const outer = (4000 - through) / 2;
  const slow = (outer + through) / 100;
  return { outer: slow + 45, through: 2 * slow, average: (2 * outer * (slow + 45) + through * 2 * slow) / 4000 };
}

// ---------- Secrets ----------

const shift = (text, by) => text.replace(/[A-Z]/g, c => String.fromCharCode((c.charCodeAt(0) - 65 + by + 26) % 26 + 65));

// base to the power e, on a clock with n hours.
function clockPower(base, e, n) {
  let out = 1;
  for (let i = 0; i < e; i++) out = (out * base) % n;
  return out;
}

// Try every power until one matches. Returns how many it took.
function guessPower(base, target, n) {
  let value = 1;
  for (let e = 1; e < n; e++) {
    value = (value * base) % n;
    if (value === target) return e;
  }
  return -1;
}

const gcd = (a, b) => (b ? gcd(b, a % b) : a);

// How long before the powers of `base` repeat, and what that says about n's factors.
function loopOf(base, n) {
  const powers = [];
  let value = 1;
  do {
    value = (value * base) % n;
    powers.push(value);
  } while (value !== 1);
  const half = powers.length % 2 ? 0 : powers[powers.length / 2 - 1];
  const factors = half ? [gcd(half - 1, n), gcd(half + 1, n)] : [];
  return { powers, half, factors, works: factors.length === 2 && factors.every(f => f > 1 && f < n) };
}

if (typeof module !== 'undefined') {
  module.exports = { randomFrom, points, PLAYERS, match, tournament, crowd, extort, growth, infoIn, thousandLives, timeInShop, waits, longRunWait, ownLines, oneLine, busTimes, roads, shift, clockPower, guessPower, loopOf };
}
