// Draws the garden. Every question has its own kind of plant, drawn from the ground (0, 0) up.
// Before you play it a plant is only an outline. Its root goes down one step for each level reached.

const STEM = '#2f6b3a', DEEP = '#1f4d2c', PINK = '#d9397a', WHITE = '#fffaf0', RED = '#cf3a28', BLUE = '#3557b8', ORANGE = '#ec7420', PLUM = '#7a3f9d', BARK = '#6b4226';

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
const SEEDS = [21, 34, 55, 89, 144, 233];

const round = n => Math.round(n * 10) / 10;
const circle = (x, y, r, fill) => `<circle cx="${round(x)}" cy="${round(y)}" r="${round(r)}" fill="${fill}"/>`;
const stem = (d, w = 5, colour = STEM) => `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${w}" stroke-linecap="round"/>`;
const leaf = (x, y, w, h, colour = STEM) => `<path d="M${x} ${y} q${w * 0.2} ${-h} ${w} ${-h} q${-w * 0.1} ${h * 0.95} ${-w} ${h}" fill="${colour}"/>`;
const times = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');

// `level` is how many times you have remembered it, 0 to 5.
const PLANTS = {
  // A sunflower. Seed n sits at n times the golden angle and the square root of n from the
  // middle, which packs them evenly at any size. Each time you remember, it gains seeds.
  random(level) {
    return stem('M0 0 C-4 -60 4 -110 0 -168', 6) + leaf(0, -48, 38, 22) + leaf(-1, -76, -36, 22)
      + `<g transform="translate(0 -182)">${times(16, i => `<ellipse cx="0" cy="-37" rx="8" ry="17" fill="${ORANGE}" transform="rotate(${i * 22.5})"/>`)}${circle(0, 0, 27, '#4a2c17')}
        ${times(SEEDS[level], n => circle(24 / Math.sqrt(SEEDS[level]) * Math.sqrt(n) * Math.cos(n * GOLDEN_ANGLE), 24 / Math.sqrt(SEEDS[level]) * Math.sqrt(n) * Math.sin(n * GOLDEN_ANGLE), 1.3, '#f3c98b'))}</g>`;
  },
  // Two tulips, one leaning in and one leaning away.
  cooperate() {
    const tulip = (x, y, turn, colour) => `<g transform="translate(${x} ${y}) rotate(${turn})"><path d="M-19 0 C-24 -26 -20 -40 -17 -48 L-7 -34 L0 -52 L7 -34 L17 -48 C20 -40 24 -26 19 0 C14 12 -14 12 -19 0" fill="${colour}"/></g>`;
    return stem('M-4 0 C-8 -50 -24 -70 -22 -104') + stem('M4 0 C8 -40 22 -90 24 -134') + leaf(-5, -6, -34, 62, DEEP) + leaf(6, -6, 32, 52)
      + tulip(-22, -108, 10, PINK) + tulip(24, -138, 14, RED);
  },
  // A cactus.
  breakin() {
    const spines = (x, y1, y2) => times(Math.floor((y2 - y1) / 16), i => `<path d="M${x} ${y1 + 10 + i * 16} l-5 -4 m5 4 l5 -4" stroke="${WHITE}" stroke-width="1.6" fill="none"/>`);
    const arm = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w / 2}" fill="${STEM}"/>`;
    return arm(-46, -112, 22, 58) + `<path d="M-46 -66 q0 22 24 22 h12" fill="none" stroke="${STEM}" stroke-width="20" transform="translate(11 0)"/>` + arm(26, -92, 20, 46) + `<path d="M36 -56 q0 20 -22 20 h-8" fill="none" stroke="${STEM}" stroke-width="18"/>`
      + `<path d="M-23 0 V-128 a23 23 0 0 1 46 0 V0z" fill="${DEEP}"/>` + spines(-9, -134, -12) + spines(9, -126, -12) + spines(-35, -108, -62) + spines(36, -88, -52)
      + times(5, i => `<ellipse cx="0" cy="-9" rx="5" ry="10" fill="${PINK}" transform="translate(0 -152) rotate(${i * 36 - 72})"/>`);
  },
  // A dandelion clock, with some of it already in the air.
  rumour() {
    const x = 0, y = -146;
    return stem(`M0 0 C6 -50 -6 -90 0 ${y}`, 4) + leaf(0, -2, 46, 26) + leaf(0, -2, -44, 30, DEEP)
      + times(34, i => {
        const a = i / 34 * Math.PI * 2, r = i % 2 ? 40 : 30;
        return `<path d="M${x} ${y} L${round(x + r * Math.cos(a))} ${round(y + r * Math.sin(a))}" stroke="${WHITE}" stroke-width="1.4"/>${circle(x + r * Math.cos(a), y + r * Math.sin(a), 4, WHITE)}`;
      }) + circle(x, y, 7, BARK)
      + [[52, -186], [70, -160], [64, -212]].map(([a, b]) => `<path d="M${a} ${b} l-7 10" stroke="${WHITE}" stroke-width="1.4"/>${circle(a, b, 3.6, WHITE)}`).join('');
  },
  // A closed-up rose, every petal wrapped round the last.
  secret() {
    return stem('M0 0 C5 -40 -5 -80 0 -124') + leaf(0, -44, -36, 26) + leaf(0, -66, 34, 26, DEEP)
      + `<g transform="translate(0 -146)">${times(6, i => `<ellipse cx="0" cy="-13" rx="21" ry="23" fill="${BLUE}" transform="rotate(${i * 60})"/>`)}${circle(0, 0, 25, '#2a4596')}
        <path d="M0 0 C6 -8 14 2 6 9 C-4 17 -17 6 -13 -6 C-8 -21 13 -22 20 -7 C26 8 14 24 -2 24" fill="none" stroke="#a9bdf0" stroke-width="3" stroke-linecap="round"/></g>`;
  },
  // An apple tree. One apple is the best one.
  stop() {
    return `<path d="M-9 0 C-5 -40 -8 -60 -10 -84 L12 -84 C8 -60 7 -30 11 0z" fill="${BARK}"/>`
      + circle(-26, -108, 36, STEM) + circle(28, -106, 34, STEM) + circle(0, -140, 40, DEEP)
      + [[-40, -98], [-18, -86], [-14, -128], [16, -98], [44, -96], [-4, -158]].map(([x, y]) => circle(x, y, 6.5, RED)).join('') + circle(20, -140, 10, '#ffcf3f');
  },
  // Mushrooms, which are all one network under the ground.
  app() {
    const cap = (x, h, w, colour) => `<path d="M${x - w * 0.16} 0 L${x - w * 0.12} ${-h} h${w * 0.24} L${x + w * 0.16} 0z" fill="${WHITE}"/><path d="M${x - w / 2} ${-h + 5} a${w / 2} ${w * 0.46} 0 0 1 ${w} 0 q${-w / 2} 9 ${-w} 0" fill="${colour}"/>${circle(x - w * 0.2, -h - w * 0.14, w * 0.07, WHITE)}${circle(x + w * 0.1, -h - w * 0.26, w * 0.08, WHITE)}${circle(x + w * 0.26, -h - w * 0.05, w * 0.05, WHITE)}`;
    return cap(-42, 34, 34, ORANGE) + cap(40, 46, 40, ORANGE) + cap(-18, 64, 48, RED) + cap(14, 98, 66, RED) + cap(-52, 14, 18, ORANGE) + cap(56, 16, 20, RED);
  },
  // Clover, with one lucky stem.
  bet() {
    const clover = (x, y, n, s, colour) => `<g transform="translate(${x} ${y}) scale(${s})">${times(n, i => `<path d="M0 0 C-22 -12 -20 -36 -6 -34 Q0 -33 0 -26 Q0 -33 6 -34 C20 -36 22 -12 0 0" fill="${colour}" transform="rotate(${i * 360 / n + (n === 4 ? 45 : 0)})"/>`)}</g>`;
    return stem('M0 0 C2 -40 8 -80 4 -112', 4) + stem('M-3 0 C-10 -30 -30 -44 -34 -64', 4) + stem('M4 0 C12 -24 34 -34 38 -48', 4)
      + clover(-36, -66, 3, 0.85, STEM) + clover(40, -50, 3, 0.75, STEM) + clover(4, -118, 4, 1.25, DEEP)
      + circle(4, -118, 5, '#ffcf3f');
  },
  // Bluebells, always dripping.
  shower() {
    const bell = (x, y) => `<path d="M${x} ${y} q-11 5 -10 22 l5 -3 5 5 5 -5 5 3 q1 -17 -10 -22" fill="${PLUM}"/>`;
    return stem('M0 0 C-14 -70 -14 -140 20 -156 C44 -166 58 -142 58 -128', 5) + leaf(-2, 0, -36, 70, DEEP) + leaf(0, 0, 26, 50)
      + bell(58, -128) + bell(38, -156) + bell(17, -152) + bell(-2, -134) + bell(-12, -106);
  },
  // A fern, where each leaf takes its turn.
  wait() {
    let out = stem('M0 0 C-6 -70 0 -140 44 -176', 4, DEEP);
    for (let i = 0; i < 15; i++) {
      const t = 0.12 + i * 0.058, u = 1 - t;
      const x = 3 * u * u * t * -6 + 3 * u * t * t * 0 + t ** 3 * 44, y = 3 * u * u * t * -70 + 3 * u * t * t * -140 + t ** 3 * -176;
      const s = 46 * (1 - i / 17), turn = t * t * 48;
      out += `<g transform="translate(${round(x)} ${round(y)}) rotate(${round(turn)})"><path d="M0 0 Q${-s * 0.5} -13 ${-s} -3 Q${-s * 0.5} 7 0 0 M0 0 Q${s * 0.5} -13 ${s} -3 Q${s * 0.5} 7 0 0" fill="${i % 2 ? STEM : DEEP}"/></g>`;
    }
    return out;
  },
  // Cow parsley, a lot of small umbrellas.
  insure() {
    const tops = [[-48, -120], [-30, -144], [-8, -156], [16, -156], [38, -144], [54, -120]];
    return stem('M0 0 C4 -40 2 -60 2 -92', 5) + leaf(1, -30, 40, 22) + leaf(1, -44, -38, 22, DEEP)
      + tops.map(([x, y]) => stem(`M2 -92 Q${x * 0.3} ${y * 0.85} ${x} ${y}`, 2.5) + times(9, i => circle(x + 11 * Math.cos(i * 0.75) * (i % 3 / 2 + 0.2), y - 4 + 8 * Math.sin(i * 0.75) * (i % 3 / 2 + 0.2), 4, i % 3 ? WHITE : '#f3b7cf'))).join('');
  },
};

const SLOT = 112, SOIL = 262, FLOOR = 440;

// plants: [{ id, words, title, played, depth, levels, level, due, href }]
// threads: [[id, id]] for bridges and for the doors someone has walked through
function drawGarden(plants, threads, start) {
  const width = plants.length * SLOT + 20;
  const x = Object.fromEntries(plants.map((p, i) => [p.id, 66 + i * SLOT]));

  const links = threads.filter(([a, b]) => a !== b && x[a] && x[b]).map(([a, b]) => {
    const gap = Math.abs(x[a] - x[b]);
    return `<path d="M${x[a]} ${SOIL + 6} Q${(x[a] + x[b]) / 2} ${SOIL + 22 + Math.min(150, gap * 0.28)} ${x[b]} ${SOIL + 6}" fill="none" stroke="#ffcf3f" stroke-width="2.2" stroke-dasharray="1 7" stroke-linecap="round"/>`;
  }).join('');

  const drawn = plants.map((p, i) => {
    const at = x[p.id];
    const y = n => SOIL + 16 + n * 15.5, sway = n => at + (n % 2 ? 4 : -4) * (n > 0);
    const root = times(p.levels, n => {
      const full = n < p.depth;
      return `<path d="M${sway(n)} ${n ? y(n) : SOIL} L${sway(n + 1)} ${y(n + 1)}" stroke="${full ? '#ecd3a6' : '#8a6a4c'}" stroke-width="${full ? 5 - n * 0.6 : 1.5}"${full ? '' : ' stroke-dasharray="1 5"'} stroke-linecap="round"/>
        <circle cx="${sway(n + 1)}" cy="${y(n + 1)}" r="${full ? 4.5 : 3.5}" fill="${full ? '#ecd3a6' : '#3b2a1c'}" stroke="${full ? '#ecd3a6' : '#8a6a4c'}" stroke-width="1.5"/>`;
    });
    const size = p.played ? 0.94 + p.level * 0.05 : 0.86;
    const told = p.played ? `${p.depth} of ${p.levels} levels${p.due ? ', ready to look back on' : ''}` : 'not played yet';
    return `<a href="${p.href}" class="plant${p.played ? '' : ' ghost'}${p.id === start ? ' start' : ''}" aria-label="${esc(p.title)} (${told})"><title>${esc(p.title)}</title>
      <rect class="hit" x="${at - SLOT / 2}" y="20" width="${SLOT}" height="${FLOOR - 20}" fill="transparent"/>
      ${root}<g transform="translate(${at} ${SOIL + 2}) scale(${size})${p.due ? ' rotate(9)' : ''}"><g class="shape" style="--wait:${(i * 37 % 11) / -3}s">${(PLANTS[p.id] || PLANTS.random)(p.level)}</g></g>
      <text x="${at}" y="${FLOOR - 40}" text-anchor="middle">${p.words.map((w, k) => `<tspan x="${at}" dy="${k ? 19 : 0}">${esc(w)}</tspan>`).join('')}</text></a>`;
  }).join('');

  return `<div class="bed" tabindex="0" role="group" aria-label="The garden, scrolls sideways"><svg viewBox="0 0 ${width} ${FLOOR}">
    <rect x="0" y="${SOIL}" width="${width}" height="${FLOOR - SOIL}" fill="#3b2a1c"/>${links}${drawn}</svg></div>`;
}
