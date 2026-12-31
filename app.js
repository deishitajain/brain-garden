const main = document.getElementById('main');

function esc(text) {
  return String(text).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function say(text) {
  const box = document.getElementById('say');
  box.textContent = text;
  box.classList.add('on');
  clearTimeout(say.timer);
  say.timer = setTimeout(() => box.classList.remove('on'), 2600);
}

// ---------- What is saved in this browser ----------
// The shape is the one the first version used, so old gardens and old
// backups still open. exploredAt and dig were added since.

const EMPTY = {
  learned: [], bridges: [], sparks: [], completed: {}, history: [], profile: {},
  trailVisited: [], trailLinks: [], progress: {}, playJournal: {}, recallHistory: [],
  reviewedPacks: [], exploredAt: {}, dig: {},
};

function load() {
  try {
    return { ...structuredClone(EMPTY), ...JSON.parse(localStorage.getItem('brainGarden') || '{}') };
  } catch {
    return structuredClone(EMPTY);
  }
}

let state = load();

function save() {
  try {
    localStorage.setItem('brainGarden', JSON.stringify(state));
  } catch {
    say('This browser would not save that.');
  }
}

// ---------- Ideas and paths ----------

const ideas = new Map();
const paths = [];

function addIdea(idea) {
  if (!ideas.has(idea.id)) ideas.set(idea.id, idea);
}

function addPath(path) {
  paths.push(path);
  for (const s of path.steps) {
    addIdea({ id: s.id, area: s.area, title: s.title, hook: s.question, body: s.idea, takeaway: s.takeaway, sources: s.sources });
  }
}

IDEAS.forEach(addIdea);
PATHS.forEach(addPath);

function areaFromName(name) {
  const n = name.toLowerCase();
  if (/financ|quant|money/.test(n)) return 'finance';
  if (/math/.test(n)) return 'maths';
  if (/tech|cyber|secur/.test(n)) return 'systems';
  return 'strategy';
}

// A pack is a .json file of extra ideas, each with a source.
function addPack(pack) {
  for (const i of pack.ideas) addIdea({ ...i, area: areaFromName(i.domain), takeaway: i.bridge });
  for (const p of pack.paths) {
    addPath({ id: p.id, title: p.title, about: p.desc, steps: p.items.map(s => ({ ...s, area: areaFromName(s.tag), takeaway: s.pattern })) });
  }
}

function packProblem(pack) {
  const text = v => typeof v === 'string' && v.length > 0 && v.length < 2000;
  const isId = v => typeof v === 'string' && /^[a-z][a-z0-9_-]{1,45}$/.test(v);
  const links = v => Array.isArray(v) && v.length > 0 && v.every(u => typeof u === 'string' && /^https:\/\//.test(u));
  if (pack?.format !== 'brain-garden-content-pack' || pack.version !== 1) return 'This is not a Brain Garden pack.';
  if (!text(pack.title) || !Array.isArray(pack.ideas) || !Array.isArray(pack.paths)) return 'The pack is missing its title, ideas or paths.';
  if (pack.ideas.length + pack.paths.length === 0) return 'The pack is empty.';
  const seen = new Set(ideas.keys());
  const pathIds = new Set(paths.map(p => p.id));
  const fresh = id => isId(id) && !seen.has(id) && seen.add(id);
  for (const i of pack.ideas) {
    if (!fresh(i?.id)) return `The id "${i?.id}" is already used or not allowed.`;
    if (!['title', 'domain', 'hook', 'body', 'bridge', 'example'].every(k => text(i[k]))) return `"${i.id}" has a missing part.`;
    if (!links(i.sources)) return `"${i.id}" needs at least one https source.`;
  }
  for (const p of pack.paths) {
    if (!isId(p?.id) || pathIds.has(p.id) || !text(p.title) || !text(p.desc) || !Array.isArray(p.items) || p.items.length < 2) return 'A path in the pack is incomplete.';
    pathIds.add(p.id);
    for (const [n, s] of p.items.entries()) {
      if (!fresh(s?.id)) return `The id "${s?.id}" is already used or not allowed.`;
      if (!['title', 'tag', 'question', 'idea', 'pattern'].every(k => text(s[k]))) return `"${s.id}" has a missing part.`;
      if (![s.choices, s.responses].every(l => Array.isArray(l) && l.length === 2 && l.every(text))) return `"${s.id}" needs two choices and two responses.`;
      if (!links(s.sources)) return `"${s.id}" needs at least one https source.`;
      if (n < p.items.length - 1 && !(text(s.door) && text(s.link))) return `"${s.id}" does not lead to the next step.`;
    }
  }
  return '';
}

for (const pack of state.reviewedPacks) if (!packProblem(pack)) addPack(pack);

const explored = id => state.progress[id] === 'explored';

function explore(id) {
  if (explored(id)) return false;
  state.progress[id] = 'explored';
  state.exploredAt[id] = Date.now();
  save();
  return true;
}

// How many levels of each dig someone has reached. The dig stands on one idea in the garden.
const holeOn = id => HOLES.find(h => h.idea === id);
const depthOf = hole => Math.max(0, Math.min(hole.levels.length, Math.floor(Number(state.dig[hole.id])) || 0));
const digLink = hole => `#/dig/${hole.id}/${Math.min(depthOf(hole) + 1, hole.levels.length)}`;

const memory = id => memoryOf(id, state.recallHistory, state.exploredAt[id] || 0);
const isDue = id => explored(id) && memory(id).dueAt <= Date.now();
const dueIdeas = () => [...ideas.values()].filter(i => isDue(i.id)).sort((a, b) => memory(a.id).dueAt - memory(b.id).dueAt);

const nextStep = path => {
  const n = path.steps.findIndex(s => !explored(s.id));
  return n < 0 ? 0 : n;
};
const pathDone = path => path.steps.every(s => explored(s.id));
const currentPath = () => paths.find(p => p.steps.some(s => explored(s.id)) && !pathDone(p)) || paths.find(p => !pathDone(p));

// ---------- Pieces used on more than one page ----------

const dot = area => `<i class="dot" style="background:${AREAS[area].colour}"></i>`;

function gardenPicture() {
  const order = Object.keys(AREAS);
  const plants = [...ideas.values()]
    .sort((a, b) => order.indexOf(a.area) - order.indexOf(b.area))
    .map(i => {
      const hole = holeOn(i.id);
      return { ...i, explored: explored(i.id), level: explored(i.id) ? memory(i.id).level : 0, due: isDue(i.id),
        dig: hole && { depth: depthOf(hole), levels: hole.levels.length, href: digLink(hole) } };
    });
  const roots = state.trailLinks.map(l => l.split('|'));
  const threads = myBridges().map(b => [b.a, b.b]);
  return drawGarden(plants, roots, threads);
}

// The first version put a sample bridge in every new garden. Only show ones someone wrote.
const myBridges = () => state.bridges.filter(b => b.explanation);

// Long pages are split into short ones, with these links along the top.
const tabs = (label, list, current) => `<nav class="tabs" aria-label="${label}">${list.map(([href, name]) => `<a href="#/${href}"${href === current ? ' aria-current="page"' : ''}>${name}</a>`).join('')}</nav>`;

function sourceLinks(list) {
  if (!list?.length) return '';
  return `<p class="small">${list.length > 1 ? 'Sources' : 'Source'}: ${list.map(u => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(new URL(u).hostname.replace('www.', ''))}</a>`).join(', ')}</p>`;
}

function question(path, n) {
  const step = path.steps[n];
  return `<div class="ask" data-path="${path.id}" data-step="${n}">
    <div class="choices">${step.choices.map((c, i) => `<button data-do="answer" data-choice="${i}">${esc(c)}</button>`).join('')}</div>
    <div class="reveal" aria-live="polite"></div>
  </div>`;
}

function answer(button) {
  const box = button.closest('.ask');
  const path = paths.find(p => p.id === box.dataset.path);
  const n = Number(box.dataset.step);
  const step = path.steps[n];
  const next = path.steps[n + 1];
  box.querySelector('.choices').hidden = true;
  document.querySelector('.deeper')?.remove();
  if (!state.trailVisited.includes(step.id)) state.trailVisited.push(step.id);
  const isNew = explore(step.id);
  save();
  box.querySelector('.reveal').innerHTML = `
    <p class="small">You said: ${esc(step.choices[button.dataset.choice])}</p>
    <p><strong>${esc(step.responses[button.dataset.choice])}</strong></p>
    <p>${esc(step.idea)}</p>
    <p class="takeaway">${esc(step.takeaway)}</p>
    ${sourceLinks(step.sources)}
    ${next
      ? `<p class="onward">${esc(step.link)}<br><a class="go" href="#/path/${path.id}/${n + 2}" data-from="${step.id}" data-to="${next.id}">${esc(step.door)}</a></p>`
      : `<p class="onward">That is the end of this path. <a class="go" href="#/garden">See what grew</a></p>`}`;
  if (isNew) {
    const picture = document.querySelector('.home .picture');
    if (picture) picture.innerHTML = gardenPicture();
    say('A new plant is in your garden.');
  }
  showDue();
}

// ---------- Pages ----------

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

function home() {
  const path = currentPath();
  const n = path ? nextStep(path) : 0;
  const hole = HOLES.find(h => depthOf(h) && depthOf(h) < h.levels.length) || HOLES.find(h => !depthOf(h));
  const dig = hole && `<p class="deeper">${depthOf(hole) ? 'Carry on digging' : 'Got a bit longer? Go deep on one thing'}<br><a class="go" href="${digLink(hole)}">${esc(hole.title)}</a></p>`;
  return `<div class="home fill">
    <section class="wrap wide split">
      ${path ? `<div><h1>${esc(path.steps[n].title)}</h1><p class="question">${esc(path.steps[n].question)}</p></div><div>${question(path, n)}${dig || ''}</div>`
        : `<div><h1>You have answered every question here.</h1><p>Your plants still need a visit now and then. <a href="#/recall">Try recalling one.</a></p></div><div>${dig || ''}</div>`}
    </section>
    <div class="picture">${gardenPicture()}</div>
  </div>`;
}

function explorePage(tab = 'paths', area = 'finance') {
  const top = `<h1>Explore</h1>${tabs('Explore', [['explore', 'Paths'], ['explore/ideas', 'Single ideas'], ['explore/news', 'In the news']], tab === 'paths' ? 'explore' : `explore/${tab}`)}`;
  if (tab === 'news') {
    return `<div class="wrap">${top}<p>Fetch a few BBC headlines and see whether one touches an idea in here.</p>
      <p class="row"><button data-do="news" data-topic="business">Business</button><button data-do="news" data-topic="technology">Technology</button></p>
      <div id="news" aria-live="polite"></div></div>`;
  }
  if (tab === 'ideas' && AREAS[area]) {
    return `<div class="wrap">${top}
      <nav class="areas" aria-label="Subject">${Object.keys(AREAS).filter(k => singles(k).length).map(k => `<a href="#/explore/ideas/${k}"${k === area ? ' aria-current="page"' : ''}>${dot(k)}${AREAS[k].name}</a>`).join('')}</nav>
      <ul class="ideas">${singles(area).map(i => `<li><a href="#/idea/${i.id}">${esc(i.title)}</a>${explored(i.id) ? '<span class="small"> in your garden</span>' : ''}<br><span class="hook">${esc(i.hook)}</span></li>`).join('')}</ul></div>`;
  }
  if (tab !== 'paths') return missing();
  return `<div class="wrap">${top}
    <ul class="paths">${paths.map(p => {
      const done = p.steps.filter(s => explored(s.id)).length;
      return `<li><a href="#/path/${p.id}/${nextStep(p) + 1}">${esc(p.title)}</a><span class="steps" role="img" aria-label="${done} of ${p.steps.length} answered">${p.steps.map(s => `<i class="${explored(s.id) ? 'full' : ''}" style="--c:${AREAS[s.area].colour}"></i>`).join('')}</span><br><span class="hook">${esc(p.about)}</span></li>`;
    }).join('')}</ul></div>`;
}

// Steps inside a path are listed under the path, not a second time as single ideas.
function singles(area) {
  const inPath = new Set(paths.flatMap(p => p.steps.map(s => s.id)));
  return [...ideas.values()].filter(i => i.area === area && !inPath.has(i.id));
}

function ideaPage(id, tab) {
  const idea = ideas.get(id);
  if (!idea) return missing();
  const path = paths.find(p => p.steps.some(s => s.id === id));
  const next = !explored(idea.next) && ideas.get(idea.next);
  const hole = holeOn(id);
  const example = tab === 'example' && idea.example;
  return `<article class="wrap wide split"><div><p class="small">${dot(idea.area)}${AREAS[idea.area].name}</p>
    <h1>${esc(idea.title)}</h1>
    <p class="question">${esc(idea.hook)}</p>
    ${explored(id) ? `<p>${memoryLine(id)}</p>` : `<p><button class="main" data-do="plant" data-id="${id}">Add to my garden</button></p>`}</div>
    <div>${idea.example ? tabs('This idea', [[`idea/${id}`, 'The idea'], [`idea/${id}/example`, 'An example']], example ? `idea/${id}/example` : `idea/${id}`) : ''}
    ${example ? `<p>${esc(idea.example)}</p>` : `<p>${esc(idea.body)}</p><p class="takeaway">${esc(idea.takeaway)}</p>${sourceLinks(idea.sources)}`}
    ${path ? `<p>Part of the path <a href="#/path/${path.id}/${path.steps.findIndex(s => s.id === id) + 1}">${esc(path.title)}</a></p>` : ''}
    ${hole ? `<p class="onward">There is a dig under this one.<br><a class="go" href="${digLink(hole)}">${esc(hole.title)}</a></p>`
      : next ? `<p class="onward">${esc(idea.door)}<br><a class="go" href="#/idea/${next.id}">${esc(next.title)}</a></p>` : ''}</div>
  </article>`;
}

function memoryLine(id) {
  const m = memory(id);
  if (m.dueAt <= Date.now()) return `In your garden and ready to recall. <a href="#/recall/${id}">Try it now</a>`;
  return `In your garden. It comes back for recall on ${new Date(m.dueAt).toLocaleDateString(undefined, { day: 'numeric', month: 'long' })}.`;
}

function pathPage(id, number) {
  const path = paths.find(p => p.id === id);
  const n = Number(number || 1) - 1;
  if (!path?.steps[n]) return missing();
  return `<div class="wrap wide split"><div><p class="small">${esc(path.title)}, question ${n + 1} of ${path.steps.length}</p>
    <h1>${esc(path.steps[n].title)}</h1><p class="question">${esc(path.steps[n].question)}</p></div><div>${question(path, n)}</div></div>`;
}

function gardenPage(tab = 'plants') {
  const mine = [...ideas.values()].filter(i => explored(i.id));
  const top = `<h1>Your garden</h1>${tabs('Garden', [['garden', 'Plants'], ['garden/bridges', 'Bridges'], ['garden/files', 'Save or add']], tab === 'plants' ? 'garden' : `garden/${tab}`)}`;
  if (tab === 'bridges') return `<div class="wrap">${top}${bridgesTab(mine)}</div>`;
  if (tab === 'files') {
    return `<div class="wrap">${top}
      <p>Your garden lives in this browser only. Clearing the browser's data deletes it, so save a copy now and then, or use one to move to another device.</p>
      <p class="row"><button data-do="backup">Save a copy</button><label class="button">Open a copy<input type="file" accept=".json,application/json" data-file="backup"></label></p>
      <h2>Add more ideas</h2>
      <p>A pack is a file of extra ideas with sources. You see everything in it before it goes in.</p>
      <p class="row"><label class="button">Open a pack<input type="file" accept=".json,application/json" data-file="pack"></label></p>
      <div id="pack" aria-live="polite"></div></div>`;
  }
  if (tab !== 'plants') return missing();
  return `<div class="fill"><div class="wrap">${top}
    <p>${mine.length ? `${plural(mine.length, 'idea', 'ideas')} growing. A fuller flower is one you remember well, and a leaning one is ready to recall. A long root is a dig.` : 'Nothing has sprouted yet. Tap a seed to open its idea, or a dotted root to dig.'}</p></div>
    <div class="picture">${gardenPicture()}</div></div>`;
}

function bridgesTab(mine) {
  const bridges = myBridges();
  const title = b => esc(ideas.get(b)?.title || state.learned.find(l => l.id === b)?.title || b);
  const list = bridges.length ? `<ul class="bridges">${bridges.map(b => `<li><strong>${title(b.a)}</strong> and <strong>${title(b.b)}</strong><br>${esc(b.explanation)} <button class="link" data-do="unbridge" data-a="${esc(b.a)}" data-b="${esc(b.b)}">Remove</button></li>`).join('')}</ul>` : '';
  if (mine.length < 2) return `<p>A bridge is a sentence that connects two of your ideas. Grow two plants first.</p>${list}`;
  return `<p>Pick two ideas and say in a sentence what connects them. There is no right answer.</p>
    <form id="bridge">
      <div class="pair">${['a', 'b'].map((k, n) => `<label>${n ? 'and' : 'Between'}<select name="${k}">${mine.map((i, j) => `<option value="${i.id}"${j === n ? ' selected' : ''}>${esc(i.title)}</option>`).join('')}</select></label>`).join('')}</div>
      <label>What connects them?<textarea name="why" rows="2" required maxlength="600"></textarea></label>
      <button class="main">Save bridge</button>
    </form>${list}`;
}

// If you have dug under an idea, Recall asks about a level you reached, a different one each time.
function recallCard(idea) {
  const hole = holeOn(idea.id);
  const depth = hole ? depthOf(hole) : 0;
  if (!depth) return { ask: 'What is the main idea?', answer: idea.body, keep: idea.takeaway };
  const turn = state.recallHistory.filter(r => r.id === idea.id).length % depth;
  const level = hole.levels[turn];
  return { ask: level.ask, answer: level.keep, link: `#/dig/${hole.id}/${turn + 1}` };
}

function recallPage(id) {
  const due = dueIdeas();
  const idea = id ? ideas.get(id) : due[0];
  if (id && !explored(id)) return missing();
  if (!idea) {
    const mine = [...ideas.keys()].filter(explored);
    const soonest = mine.length && Math.min(...mine.map(k => memory(k).dueAt));
    return `<div class="wrap"><h1>Recall</h1>${mine.length
      ? `<p>Nothing is ready yet. The next idea comes back on ${new Date(soonest).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}.</p><p>Ideas return after 1 day, then 3, 7, 16, 35 and 90, because recalling something just as it starts to fade helps it stick.</p>`
      : '<p>Explore an idea first. It comes back here a day later to see what stayed with you.</p>'}
      <p><a class="go" href="#/dig">Dig into something</a></p></div>`;
  }
  return `<div class="wrap wide split"><div><p class="small">${due.length ? `${due.length} ready to recall` : 'Recall'}</p>
    <h1>${esc(idea.title)}</h1>
    <p class="question">${esc(recallCard(idea).ask)}</p></div>
    <div><textarea id="mine" rows="4" aria-label="Your answer, not saved" placeholder="Say it or write it before you look"></textarea>
    <p><button class="main" data-do="look" data-id="${idea.id}">Show me</button></p>
    <div id="shown" aria-live="polite"></div></div></div>`;
}

let journalDay = today();

function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

const journal = () => state.playJournal[journalDay] || { games: [], note: '' };

const GAME_GROUPS = [...new Set(GAMES.map(g => g.group))];

function playPage(tab = '0') {
  const entry = journal();
  const list = [...GAME_GROUPS.map((g, i) => [i ? `play/${i}` : 'play', g]), ['play/diary', 'Diary']];
  const top = `<h1>Play</h1>${tabs('Kinds of game', list, tab === '0' ? 'play' : `play/${tab}`)}`;
  if (tab === 'diary') {
    const played = entry.games.map(id => [id, GAMES.find(g => g.id === id)?.name || id.replace('custom:', '')]);
    return `<div class="wrap">${top}
      <label class="day">Day <input type="date" id="day" value="${journalDay}" max="${today()}"></label>
      ${played.length ? `<ul class="games">${played.map(([id, name]) => `<li><input type="checkbox" data-game="${esc(id)}" checked aria-label="Played ${esc(name)}"><span>${esc(name)}</span></li>`).join('')}</ul>` : '<p>Nothing ticked for this day.</p>'}
      <form id="own" class="row"><input name="game" placeholder="Something else you played" aria-label="Another game" maxlength="60"><button>Add</button></form>
      <label>Anything you noticed?<textarea id="note" rows="2">${esc(entry.note)}</textarea></label></div>`;
  }
  const group = GAME_GROUPS[tab];
  if (!group) return missing();
  return `<div class="wrap">${top}<p>Free puzzles on other sites. Tick one and it goes in your diary${journalDay === today() ? '' : ` for ${journalDay}`}.</p>
    <ul class="games">${GAMES.filter(g => g.group === group).map(g => `<li><input type="checkbox" id="g-${g.id}" data-game="${g.id}" ${entry.games.includes(g.id) ? 'checked' : ''} aria-label="Played ${esc(g.name)}"><span><a href="${g.url}" target="_blank" rel="noopener">${esc(g.name)}</a><br><span class="hook">${esc(g.about)}</span></span></li>`).join('')}</ul></div>`;
}

// ---------- Digs ----------
// One level is one screen. `#/dig` lists them, `#/dig/bet/3` is a level, `#/dig/bet/end` is the bottom.

function digPage(id, number) {
  if (!id) return digList();
  const hole = HOLES.find(h => h.id === id);
  if (!hole) return missing();
  const last = hole.levels.length;
  const reached = depthOf(hole);
  const shaft = here => `<nav class="shaft" aria-label="Levels">${hole.levels.map((l, i) => i <= reached
    ? `<a href="#/dig/${id}/${i + 1}" class="${i < reached ? 'full' : ''}"${i + 1 === here ? ' aria-current="step"' : ''} aria-label="Level ${i + 1}: ${esc(l.title)}" title="${esc(l.title)}">${i + 1}</a>`
    : `<span aria-label="Level ${i + 1}, not reached yet">${i + 1}</span>`).join('')}</nav>`;
  if (number === 'end') {
    if (reached < last) return missing();
    return `<div class="dig wrap wide">${shaft(0)}<div class="split"><div><p class="small">${esc(hole.title)}</p><h1>You reached the bottom.</h1>
      <p>The root under <a href="#/idea/${hole.idea}">${esc(ideas.get(hole.idea).title)}</a> now goes all the way down. When Recall brings it back, it asks about a different level each time.</p>
      <p><a class="go" href="#/garden">See the root</a></p></div>
      <div><h2>Still curious?</h2><ul>${hole.further.map(([name, url]) => `<li><a href="${url}" target="_blank" rel="noopener">${esc(name)}</a></li>`).join('')}</ul>
      <p class="onward"><a class="go" href="#/dig">Start another dig</a></p></div></div></div>`;
  }
  const n = Number(number || 1);
  const level = hole.levels[n - 1];
  if (!level || n > reached + 1) return missing();
  return `<div class="dig wrap wide" data-hole="${id}" data-level="${n}">${shaft(n)}
    <div class="split"><div><p class="small">${esc(hole.title)}</p><h1>${esc(level.title)}</h1><p id="setup">${level.setup}</p><div id="means" aria-live="polite" hidden></div></div>
    <div><div id="stage"></div></div></div>
    <p class="row down">${n > 1 ? `<a class="button" href="#/dig/${id}/${n - 1}">Back up</a>` : ''}<button id="skip" data-do="tell">Just tell me</button><button id="retry" data-do="retry" hidden>Try it again</button><a class="button main" id="down" href="#/dig/${id}/${n < last ? n + 1 : 'end'}"${n > reached ? ' hidden' : ''}>${n < last ? 'Dig deeper' : 'Reach the bottom'}</a></p>
  </div>`;
}

function digList() {
  return `<div class="wrap wide"><h1>Dig</h1><p>One question at a time, all the way down. Every level is one screen with something to try.</p>
    <ul class="holes">${HOLES.map(h => {
      const depth = depthOf(h), last = h.levels.length;
      return `<li><a href="${depth === last ? `#/dig/${h.id}/1` : digLink(h)}"><span class="lawn"><strong>${esc(h.title)}</strong><span>${esc(h.about)}</span></span>
        <span class="soil"><span class="marks" role="img" aria-label="${depth} of ${last} levels reached">${h.levels.map((_, i) => `<i class="${i < depth ? 'full' : ''}"></i>`).join('')}</span><span>${depth === last ? 'Dug to the bottom' : depth ? `Carry on at level ${depth + 1}` : `${last} levels`}</span></span></a></li>`;
    }).join('')}</ul></div>`;
}

function startLevel() {
  const box = main.querySelector('[data-hole]');
  if (box) HOLES.find(h => h.id === box.dataset.hole).levels[box.dataset.level - 1].play(document.getElementById('stage'), tellLevel);
}

const narrow = matchMedia('(max-width: 55.99rem)');

// Called when someone has tried the thing, or asked to be told. With room for two
// columns, the meaning takes the place of the set-up. On a phone it waits behind a
// button, so nothing moves under your thumb, and then has the screen to itself.
function tellLevel(first = '', asked = false) {
  const hole = HOLES.find(h => h.id === main.querySelector('[data-hole]').dataset.hole);
  const n = Number(main.querySelector('[data-level]').dataset.level);
  const level = hole.levels[n - 1];
  const means = document.getElementById('means');
  const words = `${first ? `<p><strong>${first}</strong></p>` : ''}<p>${level.found}</p>${sourceLinks(level.sources)}`;
  if (means.dataset.words !== words) {
    means.dataset.words = words;
    means.innerHTML = words;
  }
  if (depthOf(hole) < n) {
    state.dig[hole.id] = n;
    save();
    if (explore(hole.idea)) say('A new plant is in your garden.');
    showDue();
  }
  if (narrow.matches && !asked) {
    const skip = document.getElementById('skip');
    skip.textContent = 'See what it means';
    skip.className = 'main';
    document.getElementById('down').hidden = true;
  } else {
    showMeaning(true);
  }
}

function showMeaning(on) {
  const id = name => document.getElementById(name);
  id('means').hidden = !on;
  id('setup').hidden = on;
  id('stage').hidden = on && narrow.matches;
  id('retry').hidden = !(on && narrow.matches);
  id('skip').hidden = on;
  id('down').hidden = !on;
}

const missing = () => '<div class="wrap"><h1>Nothing grows here.</h1><p><a class="go" href="#/">Back to the garden</a></p></div>';

// ---------- Getting around ----------

const PAGES = { '': home, explore: explorePage, idea: ideaPage, path: pathPage, garden: gardenPage, recall: recallPage, play: playPage, dig: digPage };

function show(moved) {
  const [page, ...rest] = location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent);
  main.innerHTML = (PAGES[page] || missing)(...rest);
  // The ground gets darker the deeper you are.
  const level = main.querySelector('[data-level]')?.dataset.level;
  document.body.className = main.querySelector('.dig') ? `under d${level || 6}` : '';
  startLevel();
  const heading = main.querySelector('h1').textContent;
  document.title = page ? `${heading} | Brain Garden` : 'Brain Garden';
  document.querySelectorAll('.bar nav a').forEach(a => {
    if (a.getAttribute('href') === `#/${page}`) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  showDue();
  if (moved) {
    scrollTo(0, 0);
    main.focus({ preventScroll: true });
  }
}

function showDue() {
  const n = dueIdeas().length;
  document.getElementById('due').textContent = n ? ` ${n}` : '';
}

addEventListener('hashchange', () => { if (location.hash !== '#main') show(true); });

// ---------- Buttons, boxes and files ----------

const ACTIONS = {
  answer,
  tell() {
    if (document.getElementById('means').innerHTML) showMeaning(true);
    else tellLevel('', true);
    if (narrow.matches) scrollTo(0, 0);
  },
  retry: () => showMeaning(false),
  plant(b) {
    explore(b.dataset.id);
    show();
    say('A new plant is in your garden.');
  },
  look(b) {
    const idea = ideas.get(b.dataset.id);
    const card = recallCard(idea);
    b.parentElement.hidden = true;
    document.getElementById('shown').innerHTML = `<p>${esc(card.answer)}</p>${card.keep ? `<p class="takeaway">${esc(card.keep)}</p>` : `<p><a href="${card.link}">Go back to that level</a></p>`}
      <p>Did you have it?</p><p class="row"><button data-do="rate" data-id="${idea.id}" data-rating="remembered">Yes</button><button data-do="rate" data-id="${idea.id}" data-rating="revisit">Not quite</button></p>`;
  },
  rate(b) {
    const { id, rating } = b.dataset;
    state.recallHistory.push({ id, rating, at: Date.now() });
    save();
    const days = Math.max(1, Math.round((memory(id).dueAt - Date.now()) / DAY));
    say(`This one comes back in ${days} ${days === 1 ? 'day' : 'days'}.`);
    if (location.hash === '#/recall') show(true);
    else location.hash = '#/recall';
  },
  unbridge(b) {
    state.bridges = state.bridges.filter(x => !(x.a === b.dataset.a && x.b === b.dataset.b));
    save();
    show();
  },
  backup() {
    const file = { format: 'brain-garden-backup', version: 1, exportedAt: new Date().toISOString(), garden: state, extra: {} };
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([JSON.stringify(file, null, 2)], { type: 'application/json' }));
    link.download = `brain-garden-${today()}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  },
  usepack() {
    state.reviewedPacks.push(openedPack);
    addPack(openedPack);
    save();
    show();
    say(`Added ${openedPack.title}.`);
  },
  news: b => fetchNews(b.dataset.topic),
};

document.addEventListener('click', e => {
  const button = e.target.closest('[data-do]');
  if (button) ACTIONS[button.dataset.do](button);
  const door = e.target.closest('[data-from]');
  if (door) {
    const link = `${door.dataset.from}|${door.dataset.to}`;
    if (!state.trailLinks.includes(link)) state.trailLinks.push(link);
    save();
  }
});

document.addEventListener('submit', e => {
  e.preventDefault();
  const data = new FormData(e.target);
  if (e.target.id === 'bridge') {
    const a = data.get('a'), b = data.get('b'), explanation = data.get('why').trim();
    if (a === b) return say('Pick two different ideas.');
    if (!explanation) return say('Write what connects them first.');
    state.bridges = state.bridges.filter(x => !((x.a === a && x.b === b) || (x.a === b && x.b === a)));
    state.bridges.push({ a, b, label: '', explanation });
    save();
    show();
    say('Bridge saved.');
  }
  if (e.target.id === 'own') {
    const name = data.get('game').trim();
    if (name) setGame(`custom:${name}`, true);
    show();
  }
});

function setGame(id, played) {
  const entry = journal();
  entry.games = entry.games.filter(g => g !== id);
  if (played) entry.games.push(id);
  state.playJournal[journalDay] = entry;
  save();
}

document.addEventListener('change', e => {
  const el = e.target;
  if (el.dataset.game) setGame(el.dataset.game, el.checked);
  if (el.id === 'day' && el.value) { journalDay = el.value; show(); }
  if (el.id === 'note') { state.playJournal[journalDay] = { ...journal(), note: el.value.trim() }; save(); }
  if (el.dataset.file && el.files[0]) openFile(el.dataset.file, el.files[0]);
});

let openedPack = null;

async function openFile(kind, file) {
  let data;
  try {
    data = JSON.parse(await file.text());
  } catch {
    return say('That file could not be read.');
  }
  if (kind === 'backup') {
    if (data?.format !== 'brain-garden-backup' || !validGarden(data.garden)) return say('That is not a Brain Garden copy.');
    if (!confirm('Open this copy? It replaces the garden in this browser.')) return;
    state = { ...structuredClone(EMPTY), ...data.garden };
    save();
    location.reload();
    return;
  }
  const problem = packProblem(data);
  if (problem) return say(problem);
  openedPack = data;
  const all = [...data.ideas.map(i => [i.title, i.body, i.sources]), ...data.paths.flatMap(p => p.items.map(s => [s.title, s.idea, s.sources]))];
  document.getElementById('pack').innerHTML = `<h3>${esc(data.title)}</h3>${all.map(([t, b, s]) => `<p><strong>${esc(t)}</strong><br>${esc(b)}</p>${sourceLinks(s)}`).join('')}<button class="main" data-do="usepack">Add these ideas</button>`;
}

function validGarden(g) {
  const isObject = v => v && typeof v === 'object' && !Array.isArray(v);
  const lists = ['learned', 'bridges', 'trailVisited', 'trailLinks', 'recallHistory', 'reviewedPacks'];
  const objects = ['progress', 'playJournal', 'exploredAt', 'dig'];
  return isObject(g)
    && lists.every(k => g[k] === undefined || Array.isArray(g[k]))
    && objects.every(k => g[k] === undefined || isObject(g[k]))
    && (g.trailLinks || []).every(l => typeof l === 'string')
    && (g.recallHistory || []).every(r => isObject(r) && typeof r.at === 'number')
    && (g.bridges || []).every(b => isObject(b) && typeof b.a === 'string' && typeof b.b === 'string')
    && Object.values(g.playJournal || {}).every(d => isObject(d) && Array.isArray(d.games) && d.games.every(x => typeof x === 'string'));
}

// ---------- News ----------

const HEADLINE_IDEAS = [
  [/\b(banks?|banking|depositors?|bankrupt\w*)\b/i, 'bankrun'],
  [/\b(stocks?|markets?|investors?|shares|bonds)\b/i, 'kelly'],
  [/\b(cyber\w*|ransomware|hack\w*|phishing|breach)\b/i, 'cyberrisk'],
  [/\b(platforms?|marketplace|apps?|social media)\b/i, 'networkeffects'],
];

async function fetchNews(topic) {
  const box = document.getElementById('news');
  box.innerHTML = '<p>Looking...</p>';
  try {
    const feed = `https://feeds.bbci.co.uk/news/${topic}/rss.xml`;
    const reply = await fetch(`https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(feed)}`, { signal: AbortSignal.timeout(8000) });
    const { items } = await reply.json();
    const stories = items.filter(i => /^https:\/\/([\w-]+\.)*bbc\.(com|co\.uk)\//.test(i.link)).slice(0, 5);
    if (!stories.length) throw new Error('no stories');
    box.innerHTML = `<ul class="ideas">${stories.map(s => {
      const match = HEADLINE_IDEAS.find(([words]) => words.test(s.title));
      return `<li><a href="${esc(s.link)}" target="_blank" rel="noopener">${esc(s.title)}</a>${match ? `<br><span class="hook">Might touch on: <a href="#/idea/${match[1]}">${esc(ideas.get(match[1]).title)}</a></span>` : ''}</li>`;
    }).join('')}</ul>`;
  } catch {
    box.innerHTML = `<p>The headlines did not load. <a href="https://www.bbc.co.uk/news/${topic}" target="_blank" rel="noopener">Open BBC News</a> instead.</p>`;
  }
}

show();
