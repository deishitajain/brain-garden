// Draws the garden.
//
// Each flower head places its seeds the way a sunflower does: seed n sits at
// angle n x 137.5 degrees (the golden angle) and distance sqrt(n) from the
// centre. That packs them evenly at any size, so a head can gain seeds without
// being redrawn from scratch. The seed counts are Fibonacci numbers, and a
// head moves up one each time you remember the idea when it was due.

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
const SEEDS = [13, 21, 34, 55, 89, 144];
const SPREAD = 2.7;
const SLOT = 46;
const SOIL = 250;

const AREAS = {
  finance: { name: 'Money and risk', colour: '#e8930c' },
  strategy: { name: 'Strategy', colour: '#a8326e' },
  maths: { name: 'Maths', colour: '#2459c4' },
  systems: { name: 'Systems', colour: '#0d7f73' },
};

function seedHead(count, colour) {
  let out = '';
  for (let n = 0; n < count; n++) {
    const r = SPREAD * Math.sqrt(n);
    const a = n * GOLDEN_ANGLE;
    out += `<circle cx="${(r * Math.cos(a)).toFixed(1)}" cy="${(r * Math.sin(a)).toFixed(1)}" r="${(1.05 + r * 0.035).toFixed(2)}"/>`;
  }
  return `<g fill="${colour}">${out}</g>`;
}

// A steady number between 0 and 1 for each id, so a plant always looks the same.
function steady(id) {
  let h = 7;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) % 9973;
  return h / 9973;
}

// plants: [{ id, title, area, explored, level, due, dig }] in the order they stand.
// dig: { depth, levels, href } for a plant that has a dig under it. Its root goes
// down one step for each level reached, and a faint line shows how far is left.
// roots and threads: [[id, id], ...]
function drawGarden(plants, roots, threads) {
  const width = plants.length * SLOT + 30;
  const bottom = SOIL + 90 + (plants.some(p => p.dig) ? 50 : 0);
  const at = {};
  plants.forEach((p, i) => {
    const x = 38 + i * SLOT;
    const lean = p.due ? 9 : 0;
    const height = 58 + p.level * 24 + steady(p.id) * 34;
    at[p.id] = { x, headX: x + lean, headY: SOIL - height };
  });

  const labels = Object.keys(AREAS).map(key => {
    const xs = plants.filter(p => p.area === key).map(p => at[p.id].x);
    if (!xs.length) return '';
    return `<text x="${Math.min(...xs) - 8}" y="${bottom - 16}" fill="#cfe0c3">${AREAS[key].name}</text>`;
  }).join('');

  const rootLines = roots.filter(([a, b]) => at[a] && at[b]).map(([a, b]) => {
    const x1 = at[a].x, x2 = at[b].x;
    const depth = SOIL + 14 + Math.min(34, Math.abs(x2 - x1) / 9);
    return `<path d="M${x1} ${SOIL + 4} C${x1} ${depth + 12} ${x2} ${depth + 12} ${x2} ${SOIL + 4}" fill="none" stroke="#b99a6b" stroke-width="2"/>`;
  }).join('');

  const threadLines = threads.filter(([a, b]) => at[a] && at[b]).map(([a, b]) => {
    const p = at[a], q = at[b];
    const top = Math.max(8, Math.min(p.headY, q.headY) - 46);
    return `<path d="M${p.headX} ${p.headY} Q${(p.headX + q.headX) / 2} ${top} ${q.headX} ${q.headY}" fill="none" stroke="#17351f" stroke-width="1.4" stroke-dasharray="2 5" stroke-linecap="round"/>`;
  }).join('');

  const deepRoots = plants.filter(p => p.dig).map(p => {
    const { x } = at[p.id];
    const { depth, levels, href } = p.dig;
    const step = 88 / levels;
    // Wander a little on the way down, always the same way for the same plant.
    const point = n => [x + (n ? (steady(p.id + n) - 0.5) * 9 : 0), SOIL + 12 + n * step];
    const line = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => point(from + i).map(v => v.toFixed(1)).join(' ')).join(' L');
    let out = depth < levels ? `<path d="M${line(depth, levels)}" fill="none" stroke="#7d6048" stroke-width="1.6" stroke-dasharray="1 5" stroke-linecap="round"/>` : '';
    for (let n = 0; n < depth; n++) {
      const side = n % 2 ? 1 : -1, [bx, by] = point(n + 1);
      out += `<path d="M${line(n, n + 1)}" fill="none" stroke="#d9bd8e" stroke-width="${(4.2 - n * 0.55).toFixed(2)}" stroke-linecap="round"/>
        <path d="M${bx} ${by} q${side * 5} 2 ${side * (13 - n)} 8" fill="none" stroke="#d9bd8e" stroke-width="1.3" stroke-linecap="round"/>`;
    }
    return `<a href="${href}" aria-label="Dig under ${esc(p.title)}, ${depth} of ${levels} levels"><title>Dig here: ${depth} of ${levels} levels</title><rect x="${x - 20}" y="${SOIL + 22}" width="40" height="86" fill="transparent"/>${out}</a>`;
  }).join('');

  const drawn = plants.map(p => {
    const { x, headX, headY } = at[p.id];
    if (!p.explored) {
      return `<a href="#/idea/${p.id}" aria-label="Not explored yet: ${esc(p.title)}"><title>${esc(p.title)}</title><rect x="${x - 22}" y="${SOIL - 24}" width="44" height="48" fill="transparent"/><ellipse class="seed" cx="${x}" cy="${SOIL + 10}" rx="4.5" ry="6" fill="${AREAS[p.area].colour}"/></a>`;
    }
    const mid = (SOIL + headY) / 2;
    const side = steady(p.id + 'leaf') > 0.5 ? 1 : -1;
    const radius = SPREAD * Math.sqrt(SEEDS[p.level]) + 4;
    return `<a href="#/idea/${p.id}" aria-label="${esc(p.title)}${p.due ? ', ready to recall' : ''}"><title>${esc(p.title)}</title>
      <path d="M${x} ${SOIL} C${x} ${mid} ${x} ${mid} ${headX} ${headY}" fill="none" stroke="#3f7a3b" stroke-width="2.6"/>
      <path d="M${x} ${mid + 14} q${side * 15} -4 ${side * 17} -17 q${side * -15} 1 ${side * -17} 17" fill="#3f7a3b"/>
      <g class="head" transform="translate(${headX} ${headY})"><circle r="${radius.toFixed(1)}" fill="${p.due ? '#e2ecd9' : '#fff'}"/>${seedHead(SEEDS[p.level], AREAS[p.area].colour)}</g></a>`;
  }).join('');

  // Only leave as much sky as the tallest plant needs.
  const tallest = Math.min(SOIL - 30, ...plants.filter(p => p.explored).map(p => at[p.id].headY - 60));
  const top = Math.max(0, tallest);
  const soilLine = ((SOIL - top) / (bottom - top) * 100).toFixed(2);

  return `<div class="bed" style="--soil:${soilLine}%" tabindex="0" role="group" aria-label="Your garden, scrolls sideways"><svg viewBox="0 ${top} ${width} ${bottom - top}" style="min-width:${Math.round(width * 0.82)}px">
    <rect x="0" y="${SOIL}" width="${width}" height="${bottom - SOIL}" fill="#3b2a1c"/>${labels}${rootLines}${deepRoots}${threadLines}${drawn}</svg></div>`;
}
