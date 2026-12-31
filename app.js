const main = document.getElementById('main');
const narrow = matchMedia('(max-width: 55.99rem)');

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
// The shape is the one the first version used, so old saves and old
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

// ---------- Ideas and packs ----------
// Ideas are short notes. Paths are questions with two answers, and only come from packs.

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

// ---------- Digs ----------
// Each dig in digs/ is one question on the map, and is remembered through one idea.

const holeOf = id => HOLES.find(h => h.id === id);
const holeOn = id => HOLES.find(h => h.idea === id);
const depthOf = hole => Math.max(0, Math.min(hole.levels.length, Math.floor(Number(state.dig[hole.id])) || 0));
const digLink = hole => `#/dig/${hole.id}/${depthOf(hole) === hole.levels.length ? 1 : depthOf(hole) + 1}`;

// Older saves have single ideas in them. Each one belongs to a question.
const notesOf = hole => [...ideas.values()].filter(i => i.dig === hole.id && explored(i.id));
const digOf = id => holeOn(id)?.id || ideas.get(id)?.dig;

const memory = id => memoryOf(id, state.recallHistory, state.exploredAt[id] || 0);
const isDue = id => explored(id) && memory(id).dueAt <= Date.now();

// The idea a question is remembered through: its own, or the first older one under it.
const heart = hole => explored(hole.idea) ? hole.idea : notesOf(hole)[0]?.id;
const looseIdeas = () => [...ideas.values()].filter(i => !i.dig && explored(i.id));
const dueIdeas = () => [...HOLES.map(heart), ...looseIdeas().map(i => i.id)].filter(id => id && isDue(id))
  .sort((a, b) => memory(a).dueAt - memory(b).dueAt).map(id => ideas.get(id));

// ---------- Pieces used on more than one page ----------

const questionOf = h => {
  const id = heart(h);
  return { id: h.id, words: h.short, title: h.title, played: Boolean(id), depth: depthOf(h), levels: h.levels.length, due: Boolean(id) && isDue(id), href: digLink(h) };
};

function mapPicture(start) {
  const ways = HOLES.flatMap(h => DOORS[h.id].map(([to]) => [h.id, to]));
  const walked = [...state.trailLinks.map(l => l.split('|')), ...myBridges().map(b => [b.a, b.b])].map(pair => pair.map(digOf));
  return drawMap(HOLES.map(questionOf), ways, walked, start, narrow.matches);
}

// The first version put a sample bridge in every new save. Only show ones someone wrote.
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
      : `<p class="onward">That is the end of this path. <a class="go" href="#/">Back to the map</a></p>`}`;
  if (isNew) {
    say('Added to your notebook.');
  }
}

// ---------- Pages ----------

function home() {
  const played = HOLES.filter(heart);
  const due = dueIdeas();
  let words, sign;
  if (!played.length) {
    words = '<p>Each circle is a question you can play with. No lessons, no tests. Try one, get surprised, follow the lines.</p>';
    sign = `<h2>Start here. Can you be random?</h2><p>Press either one. I’ll try to guess what you press next.</p>
      <div class="coins"><button data-do="begin" data-press="H">Heads</button><button data-do="begin" data-press="T">Tails</button></div>`;
  } else {
    const half = HOLES.find(h => depthOf(h) && depthOf(h) < h.levels.length);
    const last = state.trailLinks.at(-1)?.split('|')[1];
    const fresh = HOLES.filter(h => !depthOf(h));
    const next = half || fresh.find(h => h.idea === last) || fresh[0];
    words = `<p>${played.length === HOLES.length ? 'You’ve tried all eleven. ' : `You’ve tried ${played.length} of ${HOLES.length}. `}Pick any circle.</p>`;
    if (due.length) words += `<p><a href="#/recall">${due.length === 1 ? 'One question is fading. Do you still remember it?' : `${due.length} questions are fading. Do you still remember them?`}</a></p>`;
    sign = next ? `<p>${half ? `You left off here. Next is level ${depthOf(half) + 1} of ${half.levels.length}` : 'Try this one next'}</p><h2>${esc(next.title)}</h2>
        <p>${half ? esc(half.levels[depthOf(half)].title) : esc(next.about)}</p><a class="button main" href="${digLink(next)}">${half ? 'Keep going' : 'Try it'}</a>`
      : '<h2>You’ve finished all eleven.</h2><p>Play any of them again. Or pick two and say what connects them.</p><a class="button main" href="#/notebook/bridges">Connect two ideas</a>';
  }
  return `<div class="home"><div class="opening"><h1>One question can lead anywhere.</h1>${words}<div class="sign">${sign}</div><p id="hint" aria-hidden="true"></p></div>
    <div class="picture">${mapPicture(played.length ? '' : 'random')}<p class="key"><span class="ringed"></span>Each orange ring is a level you’ve done<button class="link" data-do="surprise">Surprise me</button></p></div></div>`;
}

// One level is one screen. `#/dig/bet/3` is a level and `#/dig/bet/end` is the bottom.
function digPage(id, number) {
  const hole = holeOf(id);
  if (!hole) return id ? missing() : home();
  const last = hole.levels.length;
  const reached = depthOf(hole);
  const shaft = here => `<nav class="shaft" aria-label="Where you are"><a class="back-link" href="#/">All questions</a><span class="here">${esc(hole.short)}</span><span class="steps"><span class="count">${here ? `Level ${here} of ${last}` : 'Finished'}</span>${hole.levels.map((l, i) => i <= reached
    ? `<a href="#/dig/${id}/${i + 1}" class="${i < reached ? 'full' : ''}"${i + 1 === here ? ' aria-current="step"' : ''} aria-label="Level ${i + 1}: ${esc(l.title)}" title="${esc(l.title)}">${i + 1}</a>`
    : `<span role="img" aria-label="Level ${i + 1}, not reached yet">${i + 1}</span>`).join('')}</span></nav>`;
  if (number === 'end') {
    if (reached < last) return missing();
    const ways = [...new Map(DOORS[id].map(d => [d[0], d])).values()].slice(0, 3);
    return `<div class="dig wrap wide">${shaft(0)}<div class="split"><div><h1>You’ve finished this one.</h1>
      <p>All its rings are filled in on your map. Tomorrow I’ll ask you about it, to see what stuck.</p>
      <p><a class="button main" href="#/">Back to the map</a></p>
      <p class="small">Want to read more? ${hole.further.map(([name, url]) => `<a href="${url}" target="_blank" rel="noopener">${esc(name)}</a>`).join(', ')}.</p></div>
      <div><svg class="emblem" data-id="${id}" viewBox="-80 -80 160 160" aria-hidden="true">${disc(questionOf(hole))}</svg><h2>Where next?</h2><ul class="ways">${ways.map(([to, words]) => `<li>${doorLink(hole, to, words)}</li>`).join('')}</ul></div></div></div>`;
  }
  const n = Number(number || 1);
  const level = hole.levels[n - 1];
  if (!level || n > reached + 1) return missing();
  const [to, words] = DOORS[id][n - 1];
  return `<div class="dig wrap wide" data-hole="${id}" data-level="${n}">${shaft(n)}
    <div class="split"><div><h1>${esc(level.title)}</h1><p id="setup">${level.setup}</p><div id="means" aria-live="polite" hidden></div>
      <p class="row down"><button id="skip" data-do="tell">Just tell me</button><button id="retry" data-do="retry" hidden>Try it again</button><a class="button main next" id="down" href="#/dig/${id}/${n < last ? n + 1 : 'end'}"${n > reached ? ' hidden' : ''}>${n < last ? `<small>Next level</small>${esc(hole.levels[n].title)}` : 'Finish'}</a></p>
      <p id="door" hidden><small>Or jump to another question</small>${doorLink(hole, to, words)}</p></div>
    <div id="stage"></div></div></div>`;
}

const doorLink = (from, to, words) => `<a href="${digLink(holeOf(to))}" data-from="${from.idea}" data-to="${holeOf(to).idea}">${esc(words)}</a>`;

// What you have found out so far, one question at a time.
function notebookPage(tab) {
  const played = HOLES.filter(heart);
  const top = `<h1>Notebook</h1>${tabs('Notebook', [['notebook', 'What you found'], ['notebook/bridges', 'Connections'], ['notebook/files', 'Save or add']], ['bridges', 'files'].includes(tab) ? `notebook/${tab}` : 'notebook')}`;
  const mine = [...ideas.values()].filter(i => explored(i.id));
  if (tab === 'bridges') return `<div class="wrap">${top}${bridgesTab(mine)}</div>`;
  if (tab === 'files') return `<div class="wrap">${top}${filesTab()}</div>`;
  const loose = looseIdeas();
  if (!played.length && !loose.length) return `<div class="wrap">${top}<p>It’s empty for now. When you find something out, I’ll write it down here for you.</p><p><a class="button main" href="#/">Pick a question</a></p></div>`;
  const hole = holeOf(tab) || (tab !== 'more' && played[0]);
  if (tab && !hole && tab !== 'more') return missing();
  const old = hole ? notesOf(hole).filter(i => i.id !== hole.idea || !depthOf(hole)) : loose;
  const found = hole ? hole.levels.slice(0, depthOf(hole)) : [];
  return `<div class="wrap wide">${top}<div class="notes"><nav aria-label="Questions">${played.map(h => `<a href="#/notebook/${h.id}"${h === hole ? ' aria-current="page"' : ''}>${esc(h.short)}</a>`).join('')}${loose.length ? `<a href="#/notebook/more"${hole ? '' : ' aria-current="page"'}>Other ideas</a>` : ''}</nav>
    <div>${found.length ? `<ol>${found.map((l, i) => `<li><a href="#/dig/${hole.id}/${i + 1}">${esc(l.title)}</a><br>${esc(l.keep)}</li>`).join('')}</ol>` : ''}
    ${old.length ? `<p>${found.length ? 'Also here: ' : ''}${old.map(i => `<a href="#/idea/${i.id}">${esc(i.title)}</a>`).join(', ')}</p>` : ''}
    ${hole && depthOf(hole) < hole.levels.length ? `<p><a class="button main" href="${digLink(hole)}">${depthOf(hole) ? 'Keep going' : 'Play with this one'}</a></p>` : ''}</div></div></div>`;
}

function filesTab() {
  const packs = state.reviewedPacks.filter(p => p.title);
  const extra = [...ideas.values()].filter(i => i.sources);
  return `<p>Everything is saved in this browser only, with no account. Save a copy now and then, or use one to move it to another device.</p>
    <p class="row"><button data-do="backup">Save a copy</button><label class="button">Open a copy<input type="file" accept=".json,application/json" data-file="backup"></label></p>
    <h2>Add your own ideas</h2>
    <p>A pack is a file of extra ideas with sources. You see everything in it before it goes in.</p>
    <p class="row"><label class="button">Open a pack<input type="file" accept=".json,application/json" data-file="pack"></label></p>
    ${packs.length ? `<p>Added so far: ${extra.map(i => `<a href="#/idea/${i.id}">${esc(i.title)}</a>`).join(', ')}</p>` : ''}
    <div id="pack" aria-live="polite"></div>`;
}

function bridgesTab(mine) {
  const bridges = myBridges();
  const title = b => esc(ideas.get(b)?.title || state.learned.find(l => l.id === b)?.title || b);
  const list = bridges.length ? `<ul class="bridges">${bridges.map(b => `<li><strong>${title(b.a)}</strong> and <strong>${title(b.b)}</strong><br>${esc(b.explanation)} <button class="link" data-do="unbridge" data-a="${esc(b.a)}" data-b="${esc(b.b)}">Remove</button></li>`).join('')}</ul>` : '';
  if (mine.length < 2) return `<p>Here you can say what connects two of your ideas. Play with two questions first.</p>${list}`;
  return `<p>Pick two ideas and say what connects them. There’s no right answer, and it adds a line to your map.</p>
    <form id="bridge">
      <div class="pair">${['a', 'b'].map((k, n) => `<label>${n ? 'and' : 'Between'}<select name="${k}">${mine.map((i, j) => `<option value="${i.id}"${j === n ? ' selected' : ''}>${esc(i.title)}</option>`).join('')}</select></label>`).join('')}</div>
      <label>What connects them?<textarea name="why" rows="2" required maxlength="600"></textarea></label>
      <button class="main">Save</button>
    </form>${list}`;
}

function ideaPage(id) {
  const idea = ideas.get(id);
  if (!idea) return missing();
  const hole = idea.dig && holeOf(idea.dig);
  const path = paths.find(p => p.steps.some(s => s.id === id));
  return `<article class="wrap wide split"><div><h1>${esc(idea.title)}</h1><p class="question">${esc(idea.hook)}</p>
    ${hole ? `<p><a class="button main" href="${digLink(hole)}">Play with it</a></p>` : explored(id) ? '' : `<p><button class="main" data-do="plant" data-id="${id}">Keep it in my notebook</button></p>`}
    ${path ? `<p>Part of <a href="#/path/${path.id}/1">${esc(path.title)}</a></p>` : ''}</div>
    <div><p>${esc(idea.body)}</p>${idea.example ? `<p>${esc(idea.example)}</p>` : ''}<p class="takeaway">${esc(idea.takeaway)}</p>${sourceLinks(idea.sources)}</div></article>`;
}

function pathPage(id, number) {
  const path = paths.find(p => p.id === id);
  const n = Number(number || 1) - 1;
  if (!path?.steps[n]) return missing();
  return `<div class="wrap wide split"><div><p class="small">${esc(path.title)}, question ${n + 1} of ${path.steps.length}</p>
    <h1>${esc(path.steps[n].title)}</h1><p class="question">${esc(path.steps[n].question)}</p></div><div>${question(path, n)}</div></div>`;
}

// If you have dug under an idea, this asks about a level you reached, a different one each time.
function recallCard(idea) {
  const hole = holeOn(idea.id);
  const depth = hole ? depthOf(hole) : 0;
  if (!depth) return { name: idea.title, ask: idea.hook, answer: idea.body, keep: idea.takeaway };
  const turn = state.recallHistory.filter(r => r.id === idea.id).length % depth;
  const level = hole.levels[turn];
  return { name: hole.title, ask: level.ask, answer: level.keep, link: `#/dig/${hole.id}/${turn + 1}` };
}

function recallPage(id) {
  const idea = id ? ideas.get(id) : dueIdeas()[0];
  if (id && !(idea && explored(id))) return missing();
  if (!idea) return '<div class="wrap"><h1>Nothing to remember yet.</h1><p>A day after you play with a question, I’ll ask you about it here. Each time you remember, I’ll wait longer before asking again.</p><p><a class="button main" href="#/">Back to the map</a></p></div>';
  const card = recallCard(idea);
  return `<div class="wrap wide split"><div><p class="small">${esc(card.name)}</p>
    <h1 class="ask-again">${esc(card.ask)}</h1><p>Say it in your head. Nobody’s marking it.</p></div>
    <div><p><button class="main" data-do="look" data-id="${idea.id}">Show me</button></p>
    <div id="shown" aria-live="polite"></div></div></div>`;
}

let journalDay = today();

function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

const journal = () => state.playJournal[journalDay] || { games: [], note: '' };

let shuffled = GAMES;

function gamesPage(tab) {
  const entry = journal();
  if (tab === 'diary') {
    const played = entry.games.map(id => [id, GAMES.find(g => g.id === id)?.name || id.replace('custom:', '')]);
    return `<div class="wrap"><h1>What you played</h1><p><a href="#/games">Back to the games</a></p>
      <label class="day">Day <input type="date" id="day" value="${journalDay}" max="${today()}"></label>
      ${played.length ? `<ul class="played">${played.map(([id, name]) => `<li><label><input type="checkbox" data-game="${esc(id)}" checked>${esc(name)}</label></li>`).join('')}</ul>` : '<p>Nothing for this day.</p>'}
      <form id="own" class="row"><input name="game" placeholder="Add a game you played" aria-label="Add a game" maxlength="60"><button>Add</button></form>
      <label>Anything you noticed?<textarea id="note" rows="2">${esc(entry.note)}</textarea></label></div>`;
  }
  if (tab) return missing();
  return `<div class="wrap wide"><h1>Need a break?</h1><p>Free games on other sites, for when your brain wants something else.</p>
    <ul class="games">${shuffled.slice(0, 6).map(g => `<li><a href="${g.url}" target="_blank" rel="noopener" data-game-link="${g.id}">${esc(g.name)}</a><span>${esc(g.about)}</span></li>`).join('')}</ul>
    <p class="row"><button data-do="shuffle">Show me others</button><a class="button" href="#/games/diary">Keep a diary</a></p></div>`;
}

function startLevel() {
  const box = main.querySelector('[data-hole]');
  if (box) HOLES.find(h => h.id === box.dataset.hole).levels[box.dataset.level - 1].play(document.getElementById('stage'), tellLevel);
}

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
    if (explore(hole.idea)) say('New on your map.');
    else say(n === hole.levels.length ? 'All levels done.' : `Level ${n} done.`);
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
  id('door').hidden = !on;
  id('means').hidden = !on;
  id('setup').hidden = on;
  id('stage').hidden = on && narrow.matches;
  id('retry').hidden = !(on && narrow.matches);
  id('skip').hidden = on;
  id('down').hidden = !on;
}

const missing = () => '<div class="wrap"><h1>There’s nothing here.</h1><p><a class="button main" href="#/">Back to the map</a></p></div>';

// ---------- Getting around ----------

const PAGES = { '': home, dig: digPage, notebook: notebookPage, games: gamesPage, recall: recallPage, idea: ideaPage, path: pathPage };

// Links from earlier versions of the site.
const MOVED = { explore: '', garden: '', play: 'games', 'garden/bridges': 'notebook/bridges', 'garden/files': 'notebook/files', 'play/diary': 'games/diary' };

function show(moved) {
  let where = location.hash.replace(/^#\/?/, '');
  if (where in MOVED) where = MOVED[where];
  else if (/^(explore|garden|play)\//.test(where)) where = '';
  const [page, ...rest] = where.split('/').map(part => { try { return decodeURIComponent(part); } catch { return part; } });
  document.onkeydown = null;
  if (moved) document.getElementById('say').classList.remove('on');
  main.innerHTML = (Object.hasOwn(PAGES, page) ? PAGES[page] : missing)(...rest);
  // The ground gets darker the deeper you are.
  const level = main.querySelector('[data-level]')?.dataset.level;
  document.body.className = main.querySelector('.dig') ? `under d${level || 6}` : main.querySelector('.home') ? 'front' : '';
  startLevel();
  // The map draws itself once, then each figure plays when you point at it.
  main.querySelectorAll('.spot').forEach((s, i) => playFigure(s, s.dataset.id, i * 160));
  const emblem = main.querySelector('.emblem');
  if (emblem) playFigure(emblem, emblem.dataset.id);
  // Keep the chosen question in view in the notebook's sideways list.
  const chosen = main.querySelector('.notes nav [aria-current]');
  if (chosen) chosen.parentElement.scrollLeft = chosen.offsetLeft - 20;
  const heading = main.querySelector('h1').textContent;
  document.title = main.querySelector('.home') ? 'Brain Garden' : `${heading} | Brain Garden`;
  document.querySelectorAll('.bar nav a').forEach(a => {
    if (a.getAttribute('href') === `#/${page === 'dig' ? '' : page}`) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  if (moved) {
    scrollTo(0, 0);
    main.focus({ preventScroll: true });
  }
}

narrow.addEventListener('change', () => { if (main.querySelector('.home')) show(); });

// Pointing at a question says what it is and shows where it leads.
let pointed;
function point(e) {
  const map = main.querySelector('.map');
  if (!map) return;
  const spot = e.target.closest?.('.spot');
  const id = spot?.dataset.id;
  if (id !== pointed && spot) playFigure(spot, id);
  pointed = id;
  map.querySelectorAll('.way').forEach(w => w.classList.toggle('lit', Boolean(id) && w.dataset.ends.split('|').includes(id)));
  const hole = id && holeOf(id);
  document.getElementById('hint').innerHTML = hole ? `<strong>${esc(hole.title)}</strong><br>${esc(hole.about)}<br>${hole.levels.length} ${hole.levels.length === 1 ? 'level' : 'levels'}${depthOf(hole) ? `, ${depthOf(hole)} done` : ''}` : '';
}
document.addEventListener('mouseover', point);
document.addEventListener('focusin', point);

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
    say('Added to your notebook.');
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
    if (!dueIdeas().length) location.hash = '#/';
    else if (location.hash === '#/recall') show(true);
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
  surprise() {
    const here = location.hash.split('/')[2];
    const other = HOLES.filter(h => h.id !== here);
    const fresh = other.filter(h => !depthOf(h)), list = fresh.length ? fresh : other;
    location.hash = digLink(list[Math.floor(Math.random() * list.length)]);
  },
  shuffle() {
    shuffled = [...shuffled.slice(6), ...shuffled.slice(0, 6)];
    show();
  },
  begin(b) {
    firstPress = b.dataset.press;
    location.hash = '#/dig/random/1';
  },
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
  if (e.target.closest('#stage')) return;
  if (e.target.id === 'bridge') {
    const a = data.get('a'), b = data.get('b'), explanation = data.get('why').trim();
    if (a === b) return say('Pick two different ideas.');
    if (!explanation) return say('Write what connects them first.');
    state.bridges = state.bridges.filter(x => !((x.a === a && x.b === b) || (x.a === b && x.b === a)));
    state.bridges.push({ a, b, label: '', explanation });
    save();
    show();
    say('Saved. There’s a new line on your map.');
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
    if (!confirm('Open this copy? It replaces what’s saved in this browser.')) return;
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

show();
