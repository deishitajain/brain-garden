// Every question in the garden is a dig, with one file each in this folder.
// This file holds the pieces they share.
//
// A level has a title, something to try (`play`) and what it means (`found`).
// `play` gets the box to draw in and calls `done` once you have tried the thing;
// `done` can pass a first sentence about what you did. `ask` and `keep` are the
// question and answer that Recall uses later.
// Never change a dig's id or the order of its levels. Saved gardens refer to both.

const HOLES = [];

const YOU = '#d98a1f', THEM = '#d9659c';

// ---------- Small parts the levels share ----------

const slider = (id, label, min, max, value, step = 1) =>
  `<label class="slide">${label} <output id="${id}-out"></output><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${value}"></label>`;

const buttons = list => `<div class="tries">${list.map(([id, text]) => `<button data-try="${id}">${text}</button>`).join('')}</div>`;

const bars = (rows, max) => `<div class="bars">${rows.map(r => `<div><span>${r.name}</span><i><b style="width:${Math.max(0.5, Math.min(100, r.value / max * 100))}%;background:${r.colour || YOU}"></b></i><span class="num">${r.text}</span></div>`).join('')}</div>`;

const figure = (number, words) => `<p class="figure"><strong>${number}</strong> ${words}</p>`;

// Lines on one pair of axes. lines: [{ points: [[x, y]], colour, name }]
function plot({ x, y, lines, dot, across, up, zero, band }) {
  const px = v => 8 + (v - x[0]) / (x[1] - x[0]) * 384;
  const py = v => 168 - (Math.max(y[0], Math.min(y[1], v)) - y[0]) / (y[1] - y[0]) * 148;
  return `<svg class="plot" viewBox="0 0 400 200" role="img" aria-label="${up}, against ${across}">
    ${band ? `<rect x="8" width="384" y="${py(band[1])}" height="${py(band[0]) - py(band[1])}" fill="#8f7a64" opacity=".6"/>` : ''}
    <line x1="8" x2="392" y1="${py(zero ?? y[0])}" y2="${py(zero ?? y[0])}" stroke="#7d6a58"/>
    ${lines.map(l => `<polyline points="${l.points.map(([a, b]) => `${px(a).toFixed(1)},${py(b).toFixed(1)}`).join(' ')}" fill="none" stroke="${l.colour}" stroke-width="2.5" stroke-linejoin="round"/>`).join('')}
    ${dot ? `<circle cx="${px(dot[0])}" cy="${py(dot[1])}" r="7" fill="${YOU}" stroke="#2c1f15" stroke-width="2"/>` : ''}
    <text x="8" y="12">${up}</text><text x="392" y="194" text-anchor="end">${across}</text></svg>`;
}

const legend = list => `<p class="legend">${list.map(([colour, name]) => `<i style="background:${colour}"></i>${name}`).join('')}</p>`;

// Filled squares are shares, crossed ones are takes.
const moves = (label, list, colour) =>
  `<div class="moves"><span>${label}</span><div>${list.map(s => `<i class="${s ? 'shared' : 'took'}" style="--c:${colour}" role="img" aria-label="${s ? 'shared' : 'took'}"></i>`).join('')}</div></div>`;

const movesKey = '<p class="legend"><i class="shared" style="--c:#e9dcc6"></i>shared<i class="took" style="--c:#e9dcc6"></i>took</p>';

// Runs `act` with the id of whichever button in the box is pressed.
const onTry = (box, act) => box.onclick = e => {
  const button = e.target.closest('[data-try]');
  if (button) act(button.dataset.try, button);
};

const freshRandom = () => randomFrom(Math.floor(Math.random() * 2 ** 32));

// People who have asked their device for less movement.
const still = matchMedia('(prefers-reduced-motion: reduce)');
