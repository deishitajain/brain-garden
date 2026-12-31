// Draws the map. Each question is a disc holding a small figure made by its own maths.
// Rings around it are levels, and a line joins two questions once you have gone from one to the other.

const times = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const at = n => Math.round(n * 10) / 10;
const dotAt = (x, y, r) => `<circle cx="${at(x)}" cy="${at(y)}" r="${at(r)}"/>`;
const block = (x, y, w, h) => `<rect x="${at(x)}" y="${at(y)}" width="${at(w)}" height="${at(h)}"/>`;
const lineOf = (points, w = 1.6) => `<path d="M${points.map(([x, y]) => `${at(x)} ${at(y)}`).join('L')}" fill="none" stroke="currentColor" stroke-width="${w}"/>`;
const onCircle = (turn, r) => [r * Math.sin(turn * 2 * Math.PI), -r * Math.cos(turn * 2 * Math.PI)];

// The sharing game on a grid, one round after another, after one player in the middle
// starts taking (Nowak and May, 1992). Everyone copies the best scorer beside them.
const GRID = 21;
const rounds = [Array.from({ length: GRID * GRID }, (_, i) => i !== (GRID * GRID - 1) / 2)];
const beside = Array.from({ length: GRID * GRID }, (_, i) => {
  const x = i % GRID, y = Math.floor(i / GRID), out = [];
  for (let b = Math.max(0, y - 1); b <= Math.min(GRID - 1, y + 1); b++) for (let a = Math.max(0, x - 1); a <= Math.min(GRID - 1, x + 1); a++) out.push(b * GRID + a);
  return out;
});
function roundOf(n) {
  while (rounds.length <= n) {
    const share = rounds.at(-1);
    const score = share.map((s, i) => beside[i].filter(j => share[j]).length * (s ? 1 : 1.85));
    rounds.push(share.map((_, i) => share[beside[i].reduce((best, j) => (score[j] > score[best] ? j : best), i)]));
  }
  return rounds[n];
}

// Every figure is drawn in a circle of radius 40 around (0, 0). `t` runs from 0 to 1 while
// the figure plays, and it rests at 1.
const FIGURES = {
  // Points dropped by pure chance, again and again.
  random(t) {
    const random = randomFrom(20 - Math.floor(t * 8));
    return times(150, () => dotAt(random() * 84 - 42, random() * 84 - 42, 1.7));
  },
  // Taking spreads through a crowd of sharers.
  cooperate: t => roundOf(Math.round(t * ROUNDS)).map((s, i) => s ? '' : block(i % GRID * 4 - 42, Math.floor(i / GRID) * 4 - 42, 4.05, 4.05)).join(''),
  // A wall, and the one brick that comes loose.
  breakin: t => times(49, i => i === 31 ? `<g transform="translate(${at(9 + 9 * t)} ${at(7 + 6 * t)}) rotate(${at(28 * t)})">${block(-2, 0, 9.5, 9.5)}</g>` : block(i % 7 * 12 - 41, Math.floor(i / 7) * 12 - 41, 9.5, 9.5)),
  // A row of people, each tipped over by the one before.
  rumour: t => times(13, i => `<g transform="translate(${i * 7.4 - 47} 24) rotate(${at(78 * Math.max(0, 1 - i / 11) ** 1.4 * Math.max(0, Math.min(1, t * 2.4 - i / 8)))})">${block(-1.6, -48, 3.2, 48)}</g>`),
  // Every point on a clock joined to one, then two, then three times itself.
  secret: t => times(90, i => lineOf([onCircle(i / 90, 38), onCircle(i * (1 + 2 * t) / 90, 38)], 0.7)),
  // Look at the first few, then take the next one that beats them all.
  stop: t => [14, 30, 20, 38, 26, 17, 33, 58, 24, 41, 29, 36].map((h, i) => i > t * 12 ? '' : i === 7 ? block(i * 7 - 42, 30 - h, 5, h) : `<g opacity=".5">${block(i * 7 - 42, 30 - h, 5, h)}</g>`).join(''),
  // A tight group filling the space around it.
  app: t => times(121, i => {
    const x = i % 11 * 7.6 - 38, y = Math.floor(i / 11) * 7.6 - 38, d = Math.hypot(x + 7, y - 4);
    return dotAt(x, y, Math.max(0.8, 3.7 - d / (1 + 13 * t)));
  }),
  // The same coin, flipped by nine people.
  bet(t) {
    const random = randomFrom(5);
    return times(9, () => {
      let y = 4;
      return lineOf(Array.from({ length: 29 }, (_, i) => [i * 3 - 42, i ? y += random() < 0.53 ? -3.4 : 3.4 : y]).slice(0, 1 + Math.ceil(t * 28)), 1.2);
    });
  },
  // Too hot, too cold, too hot, and slowly settling.
  shower: t => lineOf(Array.from({ length: 2 + Math.round(t * 198) }, (_, i) => onCircle(i / 34, 39 * Math.exp(-i / 75))), 2),
  // Arrivals at random moments, bunching up.
  wait(t) {
    const random = randomFrom(8);
    let x = -42, out = '';
    while (x < 42) { out += block(x + 84 * (1 - t) ** 2, -42, 1.7, 84); x += 2.3 - 5.2 * Math.log(1 - random()); }
    return out;
  },
  // People leaving, the healthiest first.
  insure: t => times(100, i => {
    const x = i % 10, y = Math.floor(i / 10), left = (x + 9 - y) / 18;
    return dotAt(x * 8.4 - 37.8, y * 8.4 - 37.8, 0.6 + 3.2 * left ** (1.5 * t));
  }),
};
const ROUNDS = 13;

const playing = new Map();

// Runs one figure from start to finish. `spot` is anything with a figure inside.
function playFigure(spot, id, wait = 0) {
  const box = spot.querySelector('.figure-in');
  if (!box || playing.has(box) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const began = performance.now() + wait;
  const step = now => {
    const t = Math.max(0, Math.min(1, (now - began) / 1500));
    if (now >= began) box.innerHTML = FIGURES[id](t);
    if (t < 1 && box.isConnected) playing.set(box, requestAnimationFrame(step));
    else playing.delete(box);
  };
  playing.set(box, requestAnimationFrame(step));
}

// Where each question sits, on a wide screen and on a phone.
const PLACES = {
  wide: { size: [780, 668], disc: 1, spots: { random: [112, 118], breakin: [318, 92], secret: [540, 112], insure: [700, 232], cooperate: [356, 318], rumour: [128, 350], app: [236, 540], bet: [560, 350], shower: [414, 552], stop: [598, 572], wait: [716, 440] } },
  tall: { size: [390, 590], disc: 0.72, spots: { random: [66, 58], breakin: [195, 66], secret: [326, 66], cooperate: [195, 214], rumour: [66, 200], insure: [326, 206], app: [66, 346], bet: [195, 364], wait: [326, 346], shower: [122, 502], stop: [268, 502] } },
};

const RING = 5.5;

function disc(p, scale = 1) {
  const rings = times(p.levels, n => `<circle r="${43 + (n + 1) * RING}" class="ring${n < p.depth ? ' reached' : ''}"/>`);
  const clip = `clip-${p.id}`;
  return `<g transform="scale(${scale})">${rings}<circle r="43" class="face"/><clipPath id="${clip}"><circle r="40"/></clipPath><g clip-path="url(#${clip})" class="figure-in" fill="currentColor">${FIGURES[p.id](1)}</g></g>`;
}

// questions: [{ id, words, title, about, played, depth, levels, due, href }]
// ways: every door on the site as [id, id]. walked: the ones someone has gone through or bridged.
function drawMap(questions, ways, walked, start, tall) {
  const { size, disc: scale, spots } = PLACES[tall ? 'tall' : 'wide'];
  const key = (a, b) => [a, b].sort().join('|');
  const done = new Set(walked.map(([a, b]) => key(a, b)));
  const all = [...new Set([...ways, ...walked].filter(([a, b]) => a !== b && spots[a] && spots[b]).map(([a, b]) => key(a, b)))];
  const lines = all.sort((a, b) => done.has(a) - done.has(b)).map(k => {
    const [a, b] = k.split('|');
    return `<line x1="${spots[a][0]}" y1="${spots[a][1]}" x2="${spots[b][0]}" y2="${spots[b][1]}" class="way${done.has(k) ? ' walked' : ''}" data-ends="${k}"/>`;
  }).join('');
  const discs = questions.filter(q => spots[q.id]).map(q => {
    const [x, y] = spots[q.id];
    const edge = (43 + q.levels * RING) * scale;
    const told = q.played ? `${q.depth} of ${q.levels} levels${q.due ? ', fading' : ''}` : 'not tried yet';
    return `<a href="${q.href}" class="spot${q.played ? ' played' : ''}${q.due ? ' due' : ''}${q.id === start ? ' start' : ''}" data-id="${q.id}" aria-label="${esc(q.title)} (${told})">
      <g transform="translate(${x} ${y})"><circle r="${edge}" class="back"/>${disc(q, scale)}<text y="${at(edge + (tall ? 15 : 19))}" text-anchor="middle">${esc(q.words)}</text></g></a>`;
  }).join('');
  return `<svg class="map" viewBox="0 0 ${size[0]} ${size[1]}" role="group" aria-label="Map of the questions">${lines}${discs}</svg>`;
}
