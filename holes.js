// The digs. Each one is a single question followed all the way down.
//
// A level has a title, something to try (`play`) and what it means (`found`).
// `play` gets the box to draw in and calls `done` once you have tried the thing;
// `done` can pass a first sentence about what you did. `ask` and `keep` are the
// question and answer that Recall uses later.
// Never change a dig's id or the order of its levels. Saved gardens refer to both.

const YOU = '#d98a1f', THEM = '#d9659c';

// ---------- Small parts the levels share ----------

const slider = (id, label, min, max, value, step = 1) =>
  `<label class="slide">${label} <output id="${id}-out"></output><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${value}"></label>`;

const buttons = list => `<div class="tries">${list.map(([id, text]) => `<button data-try="${id}">${text}</button>`).join('')}</div>`;

const bars = (rows, max) => `<div class="bars">${rows.map(r => `<div><span>${r.name}</span><i><b style="width:${Math.max(0.5, Math.min(100, r.value / max * 100))}%;background:${r.colour || YOU}"></b></i><span class="num">${r.text}</span></div>`).join('')}</div>`;

const figure = (number, words) => `<p class="figure"><strong>${number}</strong> ${words}</p>`;

// Lines on one pair of axes. lines: [{ points: [[x, y]], colour, name }]
function plot({ x, y, lines, dot, across, up, zero }) {
  const px = v => 8 + (v - x[0]) / (x[1] - x[0]) * 384;
  const py = v => 168 - (Math.max(y[0], Math.min(y[1], v)) - y[0]) / (y[1] - y[0]) * 148;
  return `<svg class="plot" viewBox="0 0 400 200" role="img" aria-label="${up}, against ${across}">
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

const HOLES = [
  {
    id: 'cooperate',
    idea: 'nash',
    area: 'strategy',
    title: 'Why would anyone cooperate?',
    about: 'Play a stranger, find the rule that wins, then meet the one that beats you every time.',
    levels: [
      {
        title: 'Share or take?',
        setup: 'You and a stranger each choose in secret. Both share, and you get 3 points each. Both take, and you get 1 each. If only one of you takes, the taker gets 5 and the other gets nothing. You will never meet again.',
        found: 'Whatever the stranger does, taking pays you more: 5 beats 3, and 1 beats 0. The stranger can see the same thing. So two sensible people walk away with 1 each while 3 each was on the table. Both taking is the Nash equilibrium of this game, and it is a bad place to be stuck.',
        ask: 'In a one-off game of share or take, why do two sensible people end up with the worse result?',
        keep: 'Taking pays each of them more whatever the other does, so both take, and both get less than if they had shared.',
        play(box, done) {
          box.innerHTML = `${buttons([['share', 'Share'], ['take', 'Take']])}<div class="result"></div>`;
          onTry(box, id => {
            const mine = id === 'share';
            box.querySelectorAll('[data-try]').forEach(b => b.setAttribute('aria-pressed', b.dataset.try === id));
            box.querySelector('.result').innerHTML = `<p>You ${mine ? 'share' : 'take'}. You get:</p>${bars([
              { name: 'if they share', value: points(mine, true), text: points(mine, true) },
              { name: 'if they take', value: points(mine, false), text: points(mine, false) }], 5)}`;
            done(mine ? 'You shared, which was kind and cost you.' : 'You took, and it is hard to argue with that.');
          });
        },
      },
      {
        title: 'Now you keep meeting',
        setup: 'Same game, same points, but eight rounds with the same person. They follow one simple rule. Play, watch what they do, then say what the rule is.',
        found: 'Their rule was to share first, then copy whatever you did last. It is called tit for tat. Take from it and you pay for it next round. Share again and it forgives you at once. Knowing you will meet again gives taking a price.',
        ask: 'What is the tit for tat rule, and why does it make sharing worthwhile?',
        keep: 'Share first, then copy the other player’s last move. Taking gets punished next round, so it stops being free.',
        play(box, done) {
          const me = [], them = [];
          const draw = () => {
            const scored = me.map((m, i) => [points(m, them[i]), points(them[i], m)]);
            const sum = k => scored.reduce((a, s) => a + s[k], 0);
            box.innerHTML = `${me.length < 8 ? buttons([['share', 'Share'], ['take', 'Take']]) : '<p>What rule were they following?</p>' + buttons([['copies', 'Copies my last move'], ['nice', 'Always shares'], ['random', 'Picks at random']])}
              <p>${me.length < 8 ? `Round ${me.length + 1} of 8` : `You ${sum(0)}, them ${sum(1)}`}</p>
              ${me.length ? moves('You', me, YOU) + moves('Them', them, THEM) + movesKey : ''}`;
          };
          draw();
          onTry(box, id => {
            if (id === 'share' || id === 'take') {
              them.push(PLAYERS.copy.move(them, me));
              me.push(id === 'share');
              draw();
              box.querySelector('[data-try]').focus({ preventScroll: true });
              return;
            }
            box.querySelectorAll('[data-try]').forEach(b => b.setAttribute('aria-pressed', b.dataset.try === id));
            const tested = me.slice(0, 7).includes(false);
            done(id === 'copies' ? (tested ? 'You read them correctly.' : 'Right, though you never took from them before the last round, so that was a good guess.')
              : tested ? 'Not quite. Look at their row: it is yours, moved along by one.' : 'You could not have known, because you never took from them before the last round.');
          });
        },
      },
      {
        title: 'Who wins a tournament?',
        setup: 'Around 1980 Robert Axelrod asked experts to send in programs for this game, and made every program play every other. Choose who is in the room and run it. Try to find a room where the taker wins.',
        found: 'Tit for tat won Axelrod’s tournament, sent in by Anatol Rapoport, and then won a bigger one. It never scores more than the player across from it. It wins by getting on well with everyone who is willing. But there is no best rule by itself: fill the room with pushovers and the taker comes first.',
        ask: 'How did tit for tat win tournaments without ever outscoring an opponent?',
        keep: 'It earned well with everyone willing to share. Which rule is best depends on who else is in the room.',
        sources: ['https://axelrod.readthedocs.io/en/latest/discussion/overview_of_past_tournaments.html'],
        play(box, done) {
          const names = ['copy', 'grudge', 'share', 'coin', 'sneak', 'take'];
          box.innerHTML = `<div class="ticks">${names.map(n => `<label><input type="checkbox" value="${n}" checked>${PLAYERS[n].name}</label>`).join('')}</div>
            ${buttons([['run', 'Run the tournament']])}<div class="result" aria-live="polite"></div>`;
          onTry(box, () => {
            const inRoom = [...box.querySelectorAll('input:checked')].map(i => i.value);
            const out = box.querySelector('.result');
            if (inRoom.length < 2) return void (out.innerHTML = '<p>It takes at least two.</p>');
            const table = tournament(inRoom, freshRandom());
            out.innerHTML = `<p>Average points a round</p>${bars(table.map((r, i) => ({ name: PLAYERS[r.id].name, value: r.score, text: r.score.toFixed(2), colour: i ? '#8f7a64' : YOU })), 5)}`;
            done(`In your room, ${PLAYERS[table[0].id].name.toLowerCase()} came first.`);
          });
        },
      },
      {
        title: 'What if someone slips?',
        setup: 'Real people mishear, forget and press the wrong button. Give each move a small chance of coming out wrong, and watch two pairs of players who only ever meant to share.',
        found: 'Two tit for tat players turn one slip into a feud, each paying back the last payback. Over a long game, even the rarest slips drag them down to 2.25 points, the same as flipping coins. The forgiving pair lets one in three offences go. That is enough to end feuds, and still not enough to be worth exploiting.',
        ask: 'Why does tit for tat go wrong when players sometimes slip, and what fixes it?',
        keep: 'One mistake echoes back and forth as revenge. Forgiving about one offence in three ends the feud.',
        sources: ['https://www.nature.com/articles/355250a0'],
        play(box, done) {
          box.innerHTML = `${slider('slip', 'Chance of a slip', 0, 20, 0)}<div class="result"></div>`;
          const draw = () => {
            const slip = box.querySelector('input').value / 100;
            box.querySelector('output').textContent = `${Math.round(slip * 100)}%`;
            box.querySelector('.result').innerHTML = ['copy', 'forgive'].map((id, i) => {
              const short = match(id, id, 26, slip, randomFrom(11));
              const long = match(id, id, 20000, slip, randomFrom(3));
              const colour = i ? THEM : YOU;
              return `<p>Two ${id === 'copy' ? 'tit for tat' : 'forgiving'} players: <strong>${((long.forA + long.forB) / 2).toFixed(2)}</strong> points a round in a long game</p>${moves('', short.A, colour)}${moves('', short.B, colour)}`;
            }).join('') + movesKey;
          };
          draw();
          box.oninput = () => { draw(); done(); };
        },
      },
      {
        title: 'Can kindness spread?',
        setup: 'Picture a crowd that is nearly all takers. Pairs meet at random for ten rounds, and whoever scores well gets copied by the next generation. How many tit for tat players does it take to turn the crowd?',
        found: 'The tipping point is just under 6%. A lone tit for tat player among takers dies out. A small group does fine, because now and then they meet each other, and those meetings pay far more than anything takers manage. Nobody has to become a better person. They only have to meet often enough.',
        ask: 'How can a few cooperators take over a crowd of takers?',
        keep: 'If there are enough of them to meet each other sometimes, those meetings pay so well that their way gets copied.',
        play(box, done) {
          box.innerHTML = `${slider('start', 'Tit for tat players at the start', 1, 20, 2)}<div class="result"></div>`;
          const tried = new Set();
          const draw = () => {
            const start = Number(box.querySelector('input').value);
            const line = crowd(start / 100, 60);
            const wins = line.at(-1) > start / 100;
            tried.add(wins);
            box.querySelector('output').textContent = `${start}%`;
            box.querySelector('.result').innerHTML = `${plot({ x: [0, 60], y: [0, 100], lines: [{ points: line.map((v, i) => [i, v * 100]), colour: YOU }], across: '60 generations', up: 'Share of the crowd playing tit for tat, 0 to 100%' })}
              <p>${wins ? 'They take over.' : 'They die out.'}</p>`;
          };
          draw();
          box.oninput = () => { draw(); if (tried.size > 1) done('You found both sides of the tipping point.'); };
        },
      },
      {
        title: 'The rule that beats you every time',
        setup: 'For thirty years people thought this game was understood. Then in 2012 William Press and Freeman Dyson found a rule nobody had seen. Choose how often you share with it, and try to come out ahead.',
        found: 'You can’t. However you play, everything it gains above 1 point is exactly three times what you gain. Sharing every time is the best you can do for yourself, and it is also the best you can do for it. Your one defence is to refuse, and take 1 point each. The rule has a weakness too: when two of them meet, both get nothing extra, so in large crowds they fade and generous players do better.',
        ask: 'What did Press and Dyson find in 2012, and what is that rule’s weakness?',
        keep: 'A rule that always gains three times what you gain, however you play. It earns nothing extra against its own kind, so it fades in big crowds.',
        sources: ['https://pmc.ncbi.nlm.nih.gov/articles/PMC3387070', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3815207', 'https://arxiv.org/pdf/1304.7205'],
        play(box, done) {
          box.innerHTML = `${slider('often', 'You share', 0, 100, 50, 5)}<div class="result"></div>`;
          const draw = () => {
            const often = Number(box.querySelector('input').value);
            const { it, you } = extort(often / 100);
            box.querySelector('output').textContent = `${often}% of the time`;
            box.querySelector('.result').innerHTML = `<p>Points a round, over a long game</p>${bars([{ name: 'You', value: you, text: you.toFixed(2) }, { name: 'The rule', value: it, text: it.toFixed(2), colour: THEM }], 5)}
              <p>Above 1 point, you gain ${(you - 1).toFixed(2)} and it gains ${(it - 1).toFixed(2)}.</p>`;
          };
          draw();
          let turns = 0;
          box.oninput = () => { draw(); if (++turns > 2) done(); };
        },
      },
    ],
    further: [
      ['Press and Dyson’s paper, six pages', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3387035'],
      ['How extortion fares in a crowd', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3815207'],
      ['A 2025 rerun of Axelrod’s second tournament', 'https://arxiv.org/html/2510.15438v1'],
    ],
  },
  {
    id: 'bet',
    idea: 'kelly',
    area: 'finance',
    title: 'How much should you bet?',
    about: 'Start with a coin that is on your side. Finish at what information is worth.',
    levels: [
      {
        title: 'A coin that is on your side',
        setup: 'This coin lands heads 60% of the time, and you always bet on heads. You have ₹1,000 and 20 flips. Choose how much of what you have goes on each one.',
        found: 'In a 2016 experiment 61 people, mostly finance students and young professionals, got $25 and a coin just like this for half an hour. More than a quarter lost everything, and 18 of them bet the lot on a single flip. The coin was never the problem. The size of the bet was.',
        ask: 'You have a coin that favours you. How can you still go broke?',
        keep: 'By betting too much at once. Having an edge and choosing the size of the bet are separate problems.',
        sources: ['https://arxiv.org/pdf/1701.01427'],
        play(box, done) {
          const random = freshRandom();
          const path = [1000];
          let last = '';
          const draw = () => {
            const now = path.at(-1), left = 21 - path.length, over = !left || now < 1;
            box.innerHTML = `${figure(`₹${Math.round(now).toLocaleString('en-IN')}`, over ? 'at the end' : `with ${left} ${left === 1 ? 'flip' : 'flips'} left`)}
              ${over ? buttons([['again', 'Start again']]) : buttons([['0.1', 'Bet 10%'], ['0.2', '20%'], ['0.5', '50%'], ['1', 'Everything']])}
              <p>${last || 'Pick a size to flip the coin.'}</p>
              ${plot({ x: [0, 20], y: [0, Math.max(2000, ...path)], lines: [{ points: path.map((v, i) => [i, v]), colour: YOU }], dot: [path.length - 1, now], across: '20 flips', up: 'Your money' })}`;
            if (over) done(now < 1 ? 'You lost it all on a coin that favours you.' : now > 1000 ? `You turned ₹1,000 into ₹${Math.round(now).toLocaleString('en-IN')}.` : 'You ended with less than you started with, on a coin that favours you.');
          };
          draw();
          onTry(box, id => {
            if (id === 'again') { path.length = 1; last = ''; } else {
              const stake = path.at(-1) * id, won = random() < 0.6;
              path.push(path.at(-1) + (won ? stake : -stake));
              last = won ? 'Heads. You win.' : 'Tails. You lose.';
            }
            draw();
            box.querySelector(`[data-try="${id}"]`)?.focus({ preventScroll: true });
          });
        },
      },
      {
        title: 'Rich on average, broke in practice',
        setup: 'A fair coin. Heads adds 50% to everything you own, tails takes 40%. On average each flip makes you 5% richer. Send a thousand people through 50 flips and see how they do.',
        found: 'One win and one loss leaves you with 1.5 × 0.6, which is 90% of what you had. Most people get roughly equal wins and losses, so most people shrink. The average still looks wonderful because a handful become absurdly rich. You only live one of those thousand lives, so the average is the wrong thing to look at.',
        ask: 'How can a bet that gains 5% on average ruin most of the people who take it?',
        keep: 'A win and a loss together multiply to less than one, so most people shrink. A few huge winners hold up the average.',
        sources: ['https://www.nature.com/articles/s41567-019-0732-0'],
        play(box, done) {
          box.innerHTML = `${buttons([['run', 'Send in 1,000 people']])}<div class="result" aria-live="polite"></div>`;
          onTry(box, (id, button) => {
            const { ends, average, middle, up } = thousandLives(freshRandom());
            button.textContent = 'Send in another 1,000';
            box.querySelector('.result').innerHTML = `<div class="people" role="img" aria-label="${up} of 1,000 people finished with more than they started with">${ends.filter((_, i) => i % 5 === 2).map(m => `<i class="${m > 100 ? 'up' : ''}"></i>`).join('')}</div>
              <p class="legend"><i style="background:${YOU}"></i>finished richer<i style="background:#6b5745"></i>finished poorer. Each dot is five people.</p>
              <p>Everyone began with ₹100. The average person has <strong>₹${Math.round(average).toLocaleString('en-IN')}</strong>. The person in the middle has <strong>₹${Math.round(middle)}</strong>.</p>`;
            done(`Only ${up} of your 1,000 people came out ahead.`);
          });
        },
      },
      {
        title: 'Find the top of the hill',
        setup: 'Back to the 60% coin. Bet nothing and you never grow. Bet everything and you will go broke. Somewhere between them is a size that grows your money fastest. Move the slider until you find it.',
        found: 'The top is at 20%, and there is a rule for it: your chance of winning minus your chance of losing, 60 minus 40. John Kelly published it in 1956. Now look at the right of the hill. Past about 39% your money shrinks over time, even though every single bet is in your favour.',
        ask: 'For an even-money bet, what size grows your money fastest?',
        keep: 'The chance of winning minus the chance of losing. A 60% coin gives 20%, and betting about double that stops all growth.',
        sources: ['https://homepage.sns.it/marmi/esameIUE/kelly.pdf'],
        play(box, done) {
          const all = Array.from({ length: 71 }, (_, i) => [i, growth(i / 100, 0.6) * 100]);
          let seen = 5;
          box.innerHTML = `${slider('size', 'Bet each time', 0, 70, 5)}<div class="result"></div>`;
          const draw = () => {
            const size = Number(box.querySelector('input').value);
            seen = Math.max(seen, size);
            const g = growth(size / 100, 0.6);
            box.querySelector('output').textContent = `${size}%`;
            const after = 1000 * 2 ** (g * 100);
            box.querySelector('.result').innerHTML = `${plot({ x: [0, 70], y: [-12, 4], zero: 0, lines: [{ points: all.slice(0, seen + 1), colour: '#e9dcc6' }], dot: [size, g * 100], across: 'Size of each bet, 0 to 70%', up: 'How fast your money grows' })}
              <p>₹1,000 typically becomes <strong>₹${after < 1 ? 'nothing' : Math.round(after).toLocaleString('en-IN')}</strong> after 100 flips.</p>`.replace('₹nothing', 'nothing');
          };
          draw();
          let best = false, far = false;
          box.oninput = () => {
            draw();
            const size = Number(box.querySelector('input').value);
            best ||= size >= 18 && size <= 22;
            far ||= size >= 40;
            if (best && far) done();
          };
        },
      },
      {
        title: 'What if you are wrong about the coin?',
        setup: 'You believe it lands heads 60% of the time, so you bet 20%. But nobody hands you the true number in real life. Change what the coin really does and compare betting the full amount with betting half of it.',
        found: 'If the coin is really 55%, your full bet is double what it should be and your growth is gone. Half the bet still grows. Even when you were right all along, betting half keeps about three quarters of the growth with half the swings. That is why people who use this rule often bet less than it says.',
        ask: 'Why bet half of what the Kelly rule says?',
        keep: 'You are rarely sure of your edge. Half keeps about three quarters of the growth and forgives you for being too confident.',
        play(box, done) {
          box.innerHTML = `${slider('truth', 'The coin really lands heads', 50, 65, 60)}<div class="result"></div>`;
          const draw = () => {
            const p = Number(box.querySelector('input').value);
            box.querySelector('output').textContent = `${p}%`;
            const rows = [['Bet 20%', 0.2, YOU], ['Bet 10%', 0.1, THEM]].map(([name, f, colour]) => {
              const end = 1000 * 2 ** (growth(f, p / 100) * 100);
              return { name, colour, value: end, text: `₹${Math.round(end).toLocaleString('en-IN')}` };
            });
            box.querySelector('.result').innerHTML = `<p>What ₹1,000 typically becomes after 100 flips</p>${bars(rows, Math.max(2000, ...rows.map(r => r.value)))}`;
          };
          draw();
          box.oninput = () => { draw(); if (box.querySelector('input').value <= 56) done(); };
        },
      },
      {
        title: 'What a secret tip is worth',
        setup: 'Kelly worked at Bell Labs, on telephone lines. He imagined a gambler with a crackly private wire carrying tips before each result. Change how often the tips are right, and compare two numbers that seem to have nothing to do with each other.',
        found: 'They are the same number. The fastest your money can grow, counted in doublings per bet, equals the information in each tip, counted in bits. A tip that is always right carries one bit and doubles your money every time. A tip that is right half the time carries nothing and earns nothing. Kelly called his paper “A New Interpretation of Information Rate”. The betting rule was almost a side effect.',
        ask: 'What did Kelly find when he compared betting with information?',
        keep: 'At fair odds, the fastest your money can grow, in doublings per bet, equals the information you receive, in bits.',
        sources: ['https://homepage.sns.it/marmi/esameIUE/kelly.pdf'],
        play(box, done) {
          box.innerHTML = `${slider('right', 'The tips are right', 50, 100, 60)}<div class="result"></div>`;
          const draw = () => {
            const p = Number(box.querySelector('input').value) / 100;
            box.querySelector('output').textContent = `${Math.round(p * 100)}% of the time`;
            const grow = p >= 1 ? 1 : growth(2 * p - 1, p), info = infoIn(p);
            box.querySelector('.result').innerHTML = bars([
              { name: 'Fastest growth', value: grow, text: `${grow.toFixed(3)} doublings` },
              { name: 'Information', value: info, text: `${info.toFixed(3)} bits`, colour: THEM }], 1);
          };
          draw();
          let turns = 0;
          box.oninput = () => { draw(); if (++turns > 2) done(); };
        },
      },
    ],
    further: [
      ['Kelly’s 1956 paper', 'https://homepage.sns.it/marmi/esameIUE/kelly.pdf'],
      ['The biased coin experiment', 'https://arxiv.org/pdf/1701.01427'],
      ['The people who disagree about averages', 'https://statmodeling.stat.columbia.edu/2020/12/19/in-this-particular-battle-between-physicists-and-economists-im-taking-the-economists-side/'],
    ],
  },
  {
    id: 'secret',
    idea: 'keyexchange',
    area: 'maths',
    title: 'Can strangers agree a secret out loud?',
    about: 'Break two codes, then build one that works even with everybody listening.',
    levels: [
      {
        title: 'Slide the alphabet',
        setup: 'The oldest trick is to move every letter along by the same amount. Someone sent you this. Slide until it makes sense.',
        found: 'There are only 25 ways to slide an alphabet, so a patient person can try them all. The first lesson of codes is that a secret method with too few keys is not a secret.',
        ask: 'Why is sliding the alphabet a weak code?',
        keep: 'There are only 25 possible keys, so anyone can try them all.',
        play(box, done) {
          const hidden = shift('DIG WHERE THE GROUND IS SOFT', 11);
          box.innerHTML = `<p class="code"></p>${slider('by', 'Slide back by', 0, 25, 0)}`;
          const draw = () => {
            const by = Number(box.querySelector('input').value);
            box.querySelector('output').textContent = by;
            box.querySelector('.code').textContent = shift(hidden, -by);
            if (by === 11) done('You broke it by sliding back 11.');
          };
          draw();
          box.oninput = draw;
        },
      },
      {
        title: 'Every letter leaves footprints',
        setup: 'Now each letter is swapped for a random other one. That gives about 400 million billion billion keys, so trying them all is hopeless. Here is how often each letter appears. Which one is really E?',
        found: 'E is the most common letter in English, and swapping its name does not hide how often it turns up. Find E, then T, then THE, and the rest falls out. Al-Kindi wrote this method down in Baghdad around the year 850. A huge number of keys does not help if the message keeps its shape.',
        ask: 'How do you break a code that swaps every letter for another?',
        keep: 'Count the letters. Common ones stay common under a new name, so the pattern of the language shows through.',
        sources: ['https://www.historyofinformation.com/detail.php?entryid=3605'],
        play(box, done) {
          const plain = 'THE DEEPER YOU GO THE FEWER PEOPLE THERE ARE AND THE BETTER THE VIEW GETS WHEN EVERYONE ELSE HAS LEFT';
          const key = 'QWHRXUIOPASDFGJKLZCVBNMTEY';
          const hidden = plain.replace(/[A-Z]/g, c => key[c.charCodeAt(0) - 65]);
          const count = {};
          for (const c of hidden.replace(/ /g, '')) count[c] = (count[c] || 0) + 1;
          const top = Object.entries(count).sort((a, b) => b[1] - a[1]).slice(0, 5);
          box.innerHTML = `<p class="code small-code">${hidden}</p>${bars(top.map(([c, n]) => ({ name: c, value: n, text: n })), 25)}
            <p>Which one is E?</p>${buttons(top.slice(0, 4).map(([c]) => [c, c]).sort())}`;
          onTry(box, (id, button) => {
            button.setAttribute('aria-pressed', 'true');
            if (id !== top[0][0]) return void (button.disabled = true);
            box.querySelector('.code').textContent = plain;
            done(`Yes, ${id} was E.`);
          });
        },
      },
      {
        title: 'Agree a secret with everyone listening',
        setup: 'Both codes needed a key you had already shared. But what if you have never met? Imagine a clock with 23 hours. Everyone knows two numbers, 23 and 5. Choose a private number and send your friend what it makes.',
        found: 'You both reached the same number, and it was never sent. Your friend raised 5 to their private number, then you raised that to yours. They did it the other way round, and the order does not matter. Whitfield Diffie and Martin Hellman published this in 1976. Until then nearly everyone assumed that a secret had to be shared in private first.',
        ask: 'How can two strangers agree a secret number while others listen?',
        keep: 'Each raises a public number to a private power on a clock, swaps results, and raises again. The order does not matter, so both reach the same number.',
        sources: ['https://ee.stanford.edu/~hellman/publications/24.pdf'],
        play(box, done) {
          box.innerHTML = `${slider('mine', 'Your private number', 2, 21, 4)}<div class="result"></div>`;
          const draw = () => {
            const a = Number(box.querySelector('input').value);
            box.querySelector('output').textContent = a;
            const sent = clockPower(5, a, 23);
            box.querySelector('.result').innerHTML = `<table><tr><td></td><th scope="col">You</th><th scope="col">Friend</th></tr>
              <tr><th scope="row">Keeps private</th><td>${a}</td><td>a number you never see</td></tr>
              <tr><th scope="row">Says out loud</th><td>5<sup>${a}</sup> → ${sent}</td><td>8</td></tr>
              <tr><th scope="row">Works out</th><td>8<sup>${a}</sup> → <strong>${clockPower(8, a, 23)}</strong></td><td>${sent}<sup>?</sup> → <strong>${clockPower(sent, 6, 23)}</strong></td></tr></table>
              <p>The arrow means “where the clock lands”: divide by 23 and keep the remainder.</p>`;
          };
          draw();
          let turns = 0;
          box.oninput = () => { draw(); if (++turns > 1) done(); };
        },
      },
      {
        title: 'Now be the one listening',
        setup: 'You overheard everything except the private number. The only plain way back is to try powers until one fits. Start with the 23-hour clock, then make the clock bigger.',
        found: 'Going forward takes a few dozen multiplications even on the largest clock here. Going back takes millions, and every extra digit makes it about ten times worse. Real clocks of this kind have 617 digits or more. There are cleverer attacks than guessing, which is why they need to be that long. And nobody has ever proved that a quick way back does not exist.',
        ask: 'What keeps an overheard key exchange safe?',
        keep: 'Raising to a power on a clock is quick, and undoing it is very slow. That is believed, but it has never been proved.',
        play(box, done) {
          const clocks = [['2 digits', 23, 5, 18], ['4 digits', 4007, 5, 3391], ['6 digits', 400067, 2, 341877], ['8 digits', 40000487, 5, 35118204]];
          const rows = [];
          box.innerHTML = `${buttons([['next', 'Break the 23-hour clock']])}<div class="result" aria-live="polite"></div>`;
          onTry(box, (id, button) => {
            const [name, n, base, secret] = clocks[rows.length];
            const tries = guessPower(base, clockPower(base, secret, n), n);
            const forward = 2 * Math.floor(Math.log2(secret));
            rows.push(`<tr><th scope="row">${name}</th><td>up to ${forward}</td><td>${tries.toLocaleString('en-IN')}</td></tr>`);
            box.querySelector('.result').innerHTML = `<table><tr><th scope="col">Clock</th><th scope="col">Steps to make</th><th scope="col">Steps to break</th></tr>${rows.join('')}</table>`;
            if (rows.length === clocks.length) { button.hidden = true; done(); }
            else button.textContent = `Try a clock with ${clocks[rows.length][0]}`;
          });
        },
      },
      {
        title: 'But who are you talking to?',
        setup: 'Your secret is safe from anyone who only listens. Now Mal sits on the line and passes messages along. Put Mal in the middle, then decide whether you could tell.',
        found: 'You can’t tell from your side. You share one secret with Mal, your friend shares another with Mal, and Mal reads everything on its way through. The maths hides what you say and never proves who you are saying it to. So browsers also check a signed certificate, which vouches for the name of the site. A padlock tells you who you reached. It does not tell you that they are honest.',
        ask: 'What can a key exchange not protect you from?',
        keep: 'Someone in the middle who swaps the messages. You need separate proof of who is on the other end, such as a certificate.',
        play(box, done) {
          const a = 4, friend = 6, mal = 15;
          let between = false;
          const draw = () => {
            const say = x => clockPower(5, x, 23), agree = (x, y) => clockPower(say(x), y, 23);
            const cell = who => `<td><strong>${who}</strong></td>`;
            box.innerHTML = `${between ? '<p>From where you sit, does anything look wrong?</p>' + buttons([['yes', 'Yes'], ['no', 'No']]) : buttons([['mal', 'Put Mal in the middle']])}
              <table><tr><td></td><th scope="col">You</th>${between ? '<th scope="col">Mal</th>' : ''}<th scope="col">Friend</th></tr>
              <tr><th scope="row">Says</th><td>${say(a)}</td>${between ? `<td>${say(mal)} to both</td>` : ''}<td>${say(friend)}</td></tr>
              <tr><th scope="row">Hears</th><td>${between ? say(mal) : say(friend)}</td>${between ? `<td>${say(a)} and ${say(friend)}</td>` : ''}<td>${between ? say(mal) : say(a)}</td></tr>
              <tr><th scope="row">Secret</th>${between ? cell(agree(mal, a)) + cell(`${agree(a, mal)} and ${agree(friend, mal)}`) + cell(agree(mal, friend)) : cell(agree(friend, a)) + cell(agree(a, friend))}</tr></table>`;
          };
          draw();
          onTry(box, id => {
            if (id === 'mal') { between = true; return draw(); }
            box.querySelectorAll('[data-try]').forEach(b => b.setAttribute('aria-pressed', b.dataset.try === id));
            done(id === 'no' ? 'Right. A number arrived, just as it should have.' : 'The table shows it, but you only ever see your own column, and a number arrived just as it should have.');
          });
        },
      },
      {
        title: 'The loop that could break it all',
        setup: 'Another famous lock, RSA, relies on big numbers being hard to split into their factors. There is a side door. Multiply a number by itself on a 15-hour clock and it falls into a loop. Pick one and see what its loop gives away.',
        found: 'Go halfway round the loop, step one either side, and you usually land on something that shares a factor with 15. The hard part is finding the loop’s length when the clock is enormous. In 1994 Peter Shor showed that a quantum computer could do it quickly, and the same trick undoes the exchange you built. No machine is big enough yet. But messages can be recorded now and opened later, so NIST published replacements in 2024 that rest on different maths.',
        ask: 'Why would a quantum computer threaten today’s codes?',
        keep: 'It could quickly find how long powers take to repeat on a clock, and that length gives away the factors or the private number.',
        sources: ['https://www.nist.gov/news-events/news/2024/08/nist-releases-first-3-finalized-post-quantum-encryption-standards'],
        play(box, done) {
          box.innerHTML = `${buttons([2, 4, 7, 8, 11, 13, 14].map(n => [n, n]))}<div class="result" aria-live="polite"></div>`;
          onTry(box, id => {
            const { powers, half, factors, works } = loopOf(Number(id), 15);
            box.querySelectorAll('[data-try]').forEach(b => b.setAttribute('aria-pressed', b.dataset.try === id));
            box.querySelector('.result').innerHTML = `<p>Powers of ${id}: <strong>${[...powers, ...powers].join(', ')}</strong>, and so on.</p>
              <p>The loop is ${powers.length} long, and halfway round it is at ${half}.</p>
              <p>One less is ${half - 1}, which shares ${factors[0]} with 15. One more is ${half + 1}, which shares ${factors[1]}.</p>
              <p>${works ? 'So <strong>15 = 3 × 5</strong>.' : 'That tells you nothing new. It is the only one here that fails, so you would just pick again.'}</p>`;
            if (works) done();
          });
        },
      },
    ],
    further: [
      ['Diffie and Hellman’s 1976 paper', 'https://ee.stanford.edu/~hellman/publications/24.pdf'],
      ['How the new standards work', 'https://blog.cloudflare.com/nists-first-post-quantum-standards'],
      ['The Arab scholars who broke codes first', 'https://simonsingh.net/media/articles/maths-and-science/arab-code-breakers'],
    ],
  },
  {
    id: 'wait',
    idea: 'queues',
    area: 'systems',
    title: 'Why do you always end up waiting?',
    about: 'Coffee queues, late buses and a new road that slows everyone down.',
    levels: [
      {
        title: 'One more customer',
        setup: 'A counter can serve 20 people an hour, one at a time. Customers turn up at random. Bring in more of them and watch how long each person spends there.',
        found: 'Going from 10 customers an hour to 15 adds six minutes. Going from 18 to 19 adds half an hour. The nearer you get to being always busy, the less slack there is to recover from a bad patch, so every bad patch piles onto the last. A place that looks efficient can be one customer away from chaos.',
        ask: 'Why does a small rise in demand sometimes cause a huge wait?',
        keep: 'Near full capacity there is no slack to recover, so each rush lands on top of the last one.',
        sources: ['https://aswani.ieor.berkeley.edu/teaching/FA13/151/lecture_notes/ieor151_lec19.pdf'],
        play(box, done) {
          const all = Array.from({ length: 91 }, (_, i) => [1 + i / 5, timeInShop(1 + i / 5, 20)]);
          box.innerHTML = `${slider('people', 'Customers an hour', 5, 19, 10)}<div class="result"></div>`;
          const draw = () => {
            const n = Number(box.querySelector('input').value);
            box.querySelector('output').textContent = n;
            box.querySelector('.result').innerHTML = `${figure(`${Math.round(timeInShop(n, 20))} minutes`, 'each, on average')}
              ${plot({ x: [5, 20], y: [0, 65], lines: [{ points: all.filter(p => p[0] >= 5), colour: '#e9dcc6' }], dot: [n, timeInShop(n, 20)], across: 'Customers an hour, 5 to 20', up: 'Minutes from joining to leaving' })}`;
          };
          draw();
          box.oninput = () => { draw(); if (box.querySelector('input').value >= 18) done(); };
        },
      },
      {
        title: 'Same crowd, no queue',
        setup: 'Someone arrives every 4 minutes and takes 3 minutes to serve. That leaves a spare minute each time, so nobody should ever wait. Those are averages, though. Change what is regular and what is random.',
        found: 'With everything regular, nobody waits. Make only one side random and people wait around four minutes. Make both random and it is nine. The number of customers never changed. Queues feed on unevenness, which is why appointments can shorten a wait without adding a single member of staff.',
        ask: 'If a counter is only busy three quarters of the time, why is there a queue?',
        keep: 'Because arrivals and service times are uneven. Perfectly regular ones would leave no queue at all.',
        play(box, done) {
          box.innerHTML = `<div class="ticks"><label><input type="checkbox" id="ra">Random arrivals</label><label><input type="checkbox" id="rs">Random serving times</label></div><div class="result"></div>`;
          const draw = () => {
            const [a, s] = [...box.querySelectorAll('input')].map(i => i.checked);
            const list = waits(a, s, randomFrom(20));
            const long = longRunWait(a, s);
            box.querySelector('.result').innerHTML = `${figure(long ? `${long.toFixed(1)} minutes` : 'No wait', long ? 'waiting before being served, on average' : 'for anyone')}
              <div class="waits" role="img" aria-label="How long each of 60 customers waited">${list.map(w => `<i style="height:${w / Math.max(25, ...list) * 100}%"></i>`).join('')}</div><p>Each bar is one customer’s wait, on one simulated afternoon.</p>`;
          };
          draw();
          box.onchange = () => { draw(); if ([...box.querySelectorAll('input')].every(i => i.checked)) done(); };
        },
      },
      {
        title: 'One line or two?',
        setup: 'Two tills. Either each has its own line and you are stuck with the one you pick, or everyone stands in a single line and goes to whichever till frees up. Same staff, same customers. Does it matter?',
        found: 'A shared line roughly halves the wait or better. With separate lines, one till can sit empty while people queue at the other. With one line that can never happen. The same idea is why companies share servers and call centres share phone lines: pooling lets one person’s quiet moment absorb another’s rush.',
        ask: 'Why is one shared line faster than a line for each till?',
        keep: 'No till can sit idle while someone waits elsewhere, so quiet moments absorb rushes.',
        play(box, done) {
          box.innerHTML = `<p>How long do you think people wait in one shared line?</p>${buttons([['same', 'About the same'], ['half', 'Half as long, or less']])}<div class="result"></div>`;
          onTry(box, id => {
            box.innerHTML = `${slider('busy', 'How busy the tills are', 50, 95, 90)}<div class="result"></div>`;
            const draw = () => {
              const busy = Number(box.querySelector('input').value) / 100;
              box.querySelector('output').textContent = `${Math.round(busy * 100)}%`;
              const own = ownLines(busy), one = oneLine(busy);
              box.querySelector('.result').innerHTML = `<p>Average wait before being served</p>${bars([{ name: 'A line each', value: own, text: `${own.toFixed(1)} min`, colour: THEM }, { name: 'One line', value: one, text: `${one.toFixed(1)} min` }], Math.max(30, own))}`;
            };
            draw();
            box.oninput = draw;
            done(id === 'half' ? 'Good instinct.' : 'It feels as if it should be the same.');
          });
        },
      },
      {
        title: 'The bus is always late',
        setup: 'Buses come every ten minutes on average, but at random moments. So the average wait should be five minutes, half the gap. Turn up at the stop a few times and check.',
        found: 'The average wait is ten minutes, not five. Long gaps cover more of the day than short ones, so that is where you usually land. It is not bad luck. It also explains why most planes you take feel full: a full plane has more people in it to notice.',
        ask: 'If buses come every ten minutes on average, why might you wait ten minutes and not five?',
        keep: 'Long gaps take up more of the day, so you are more likely to arrive during one.',
        sources: ['https://kids.frontiersin.org/articles/10.3389/frym.2020.582433'],
        play(box, done) {
          const random = freshRandom();
          let total = 0, count = 0;
          const arrive = () => {
            const buses = busTimes(random, 400), t = 120 + random() * 60;
            const next = buses.find(b => b > t) ?? 400;
            total += next - t;
            count++;
            return { buses, t, next };
          };
          box.innerHTML = `${buttons([['one', 'Turn up at the stop'], ['many', 'Turn up 1,000 times']])}<div class="result" aria-live="polite"></div>`;
          onTry(box, id => {
            let last;
            for (let i = 0; i < (id === 'many' ? 1000 : 1); i++) last = arrive();
            const { buses, t, next } = last;
            const from = t - 40, px = v => (v - from) / 100 * 400;
            box.querySelector('.result').innerHTML = `<svg class="plot" viewBox="0 0 400 74" role="img" aria-label="You waited ${Math.round(next - t)} minutes">
                <line x1="0" x2="400" y1="44" y2="44" stroke="#7d6a58"/>
                <rect x="${px(t)}" y="39" width="${Math.max(2, Math.min(400, px(next)) - px(t))}" height="10" fill="${YOU}" opacity=".55"/>
                ${buses.filter(b => b > from && b < from + 100).map(b => `<rect x="${px(b) - 5}" y="35" width="10" height="18" rx="3" fill="#e9dcc6"/>`).join('')}
                <circle cx="${px(t)}" cy="44" r="7" fill="${YOU}" stroke="#2c1f15" stroke-width="2"/><text x="${px(t)}" y="22" text-anchor="middle">You</text></svg>
              ${legend([['#e9dcc6', 'a bus'], [YOU, 'you, waiting']])}
              ${figure(`${(total / count).toFixed(1)} minutes`, `average wait over ${count.toLocaleString('en-IN')} ${count === 1 ? 'visit' : 'visits'}`)}`;
            if (count >= 5) done();
          });
        },
      },
      {
        title: 'The road that makes everyone late',
        setup: 'Four thousand people drive to work by two routes, 65 minutes each. The city opens a free shortcut that joins them. Let drivers switch, a thousand at a time, and watch the average.',
        found: 'Each driver who switched was saving time when they did it. Together they turned 65 minutes into 80. And now nobody can fix it alone, because leaving the shortcut would take 85. That makes it a Nash equilibrium, the same trap as <a href="#/dig/cooperate/1">share or take</a>. Dietrich Braess described it in 1968, and it means that closing a road can sometimes speed everyone up.',
        ask: 'How can opening a new road slow everyone down?',
        keep: 'Each driver gains by switching to it, but together they jam the roads it relies on, and nobody can fix that alone.',
        sources: ['https://en.wikipedia.org/wiki/Braess%27s_paradox'],
        play(box, done) {
          let n = 0;
          const draw = () => {
            const r = roads(n), rest = (4000 - n) / 2;
            box.innerHTML = `${figure(`${r.average % 1 ? r.average.toFixed(1) : r.average} minutes`, 'to work, on average')}
              ${n < 4000 ? buttons([['go', n ? 'Let another 1,000 switch' : 'Open it to 1,000 drivers']]) : buttons([['close', 'Close the shortcut']])}
              <svg class="plot" viewBox="0 0 400 176" role="img" aria-label="${rest} drivers on each old route, ${n} using the shortcut">
                <g fill="none" stroke-linecap="round"><path d="M30 88 L200 28" stroke="${THEM}" stroke-width="${2 + (rest + n) / 500}"/><path d="M200 28 L370 88" stroke="#8f7a64" stroke-width="${2 + rest / 500}"/>
                <path d="M30 88 L200 148" stroke="#8f7a64" stroke-width="${2 + rest / 500}"/><path d="M200 148 L370 88" stroke="${THEM}" stroke-width="${2 + (rest + n) / 500}"/>
                ${n ? `<path d="M200 28 L200 148" stroke="${YOU}" stroke-width="${2 + n / 500}"/>` : ''}</g>
                <g fill="#e9dcc6"><circle cx="30" cy="88" r="8"/><circle cx="370" cy="88" r="8"/><circle cx="200" cy="28" r="6"/><circle cx="200" cy="148" r="6"/></g>
                <text x="22" y="116">Home</text><text x="378" y="116" text-anchor="end">Work</text>
                <text x="104" y="42" text-anchor="end">${(rest + n) / 100} min</text><text x="296" y="42">45 min</text><text x="104" y="146" text-anchor="end">45 min</text><text x="296" y="146">${(rest + n) / 100} min</text>
                ${n ? '<text x="210" y="93">0 min</text>' : ''}</svg>
              <p>${n ? `By the shortcut: ${r.through} minutes. By an old route: ${r.outer}.` : 'Pink roads slow down with traffic. Grey ones always take 45 minutes.'}</p>`;
          };
          draw();
          onTry(box, id => {
            n = id === 'close' ? 0 : n + 1000;
            draw();
            box.querySelector('[data-try]').focus({ preventScroll: true });
            if (n === 4000) done();
          });
        },
      },
    ],
    further: [
      ['More on Braess’s road', 'https://en.wikipedia.org/wiki/Braess%27s_paradox'],
      ['Why is my bus always late?', 'https://www.textbook.ds100.org/ch/05/bus_intro.html'],
      ['Queue formulas, from the start', 'https://math.unl.edu/faculty/Ledder/QueueingTheoryNotes.pdf'],
    ],
  },
];

if (typeof module !== 'undefined') module.exports = { HOLES };
