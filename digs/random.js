// The home page hands over the first press, so starting is one tap.
let firstPress = null;

HOLES.push({
  id: 'random',
  idea: 'chance',
  area: 'maths',
  short: ['Can you be', 'random?'],
  title: 'Can you be random?',
  about: 'Try to beat a guesser, then break a machine that thinks it is random.',
  levels: [
    {
      title: 'Can you be random?',
      setup: 'Press heads or tails 40 times, as randomly as you can. Before each press I’ve already guessed what you’ll choose. If you’re truly random, I’ll be right half the time.',
      found: 'People can’t help having habits. We switch too often, we think a long streak looks wrong, and we fall into little rhythms. I only remember what you did the last few times you were in the same spot, and that’s usually enough. C. E. Shannon, who invented information theory, built a machine that played this game in 1953.',
      ask: 'Why can a simple program guess what you press when you try to be random?',
      keep: 'You switch too often, avoid streaks and repeat little rhythms. Remembering your last few presses is enough to catch that.',
      sources: ['https://boingboing.net/2023/06/20/can-you-beat-this-mind-reading-machine-invented-in-1953.html'],
      play(box, done) {
        const guesser = makeGuesser();
        const list = [], right = [];
        const press = p => {
          if (list.length >= 40) return;
          right.push((guesser.guess() || (Math.random() < 0.5 ? 'H' : 'T')) === p);
          guesser.learn(p);
          list.push(p);
          draw();
        };
        const draw = () => {
          const hits = right.filter(Boolean).length;
          const over = list.length === 40;
          box.innerHTML = `${over ? '' : `<div class="coins"><button data-try="H">Heads</button><button data-try="T">Tails</button></div>`}
            ${list.length ? figure(`${hits} of ${list.length}`, 'guessed right so far') : '<p>You can use the left and right arrow keys too.</p>'}
            <div class="presses">${list.map((p, i) => `<i class="${right[i] ? 'hit' : ''}">${p}</i>`).join('')}</div>
            ${list.length ? '<p class="legend"><i style="background:#d98a1f"></i>I saw it coming</p>' : ''}
            ${over ? buttons([['again', 'Go again']]) : ''}`;
          if (!over) return;
          const run = longestRun(list);
          done(`${hits > 22 ? `I guessed ${hits} of your 40.` : hits > 18 ? `I got ${hits} of 40, about what luck would give. That’s rare.` : `I only got ${hits} of 40. You beat me.`} Your longest streak was ${run}. A real coin usually manages 5 or more.`);
        };
        onTry(box, id => {
          if (id === 'again') return void HOLES.find(h => h.id === 'random').levels[0].play(box, done);
          press(id);
          box.querySelector(`[data-try="${id}"]`)?.focus({ preventScroll: true });
        });
        document.onkeydown = e => {
          if (!box.isConnected || list.length >= 40) return;
          if (e.key === 'ArrowLeft') press('H');
          if (e.key === 'ArrowRight') press('T');
        };
        draw();
        if (firstPress) press(firstPress);
        firstPress = null;
      },
    },
    {
      title: 'Which one is random?',
      setup: 'I scattered dots in two boxes. In one, every dot landed anywhere at all, by pure chance. In the other I cheated and kept them apart. Which box is chance?',
      found: 'Chance makes clumps and bare patches, and we see meaning in them. In the war, Londoners were sure that flying bombs were hitting certain areas on purpose. A statistician counted 537 hits over 576 squares of the city, and they fell just as chance would scatter them. A smooth, even spread is the suspicious one.',
      ask: 'What does real randomness look like, compared with what we expect?',
      keep: 'Lumpy. Chance makes clusters and gaps, and an even spread is a sign that somebody arranged it.',
      sources: ['https://jhanley.biostat.mcgill.ca/bios601/Intensity-Rate/fellers.pdf'],
      play(box, done) {
        let real;
        const deal = () => {
          const random = freshRandom();
          real = random() < 0.5 ? 'left' : 'right';
          const dots = chance => Array.from({ length: 100 }, (_, i) => chance ? [random() * 192 + 4, random() * 192 + 4]
            : [(i % 10 + 0.15 + random() * 0.7) * 20, (Math.floor(i / 10) + 0.15 + random() * 0.7) * 20])
            .map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.6"/>`).join('');
          box.innerHTML = `<div class="boxes">${['left', 'right'].map(s => `<button data-try="${s}" aria-label="The ${s} box"><svg viewBox="0 0 200 200" fill="#f1e2c4">${dots(s === real)}</svg></button>`).join('')}</div><div class="result"></div>`;
        };
        deal();
        let judged = false;
        onTry(box, id => {
          if (id === 'again') { judged = false; return deal(); }
          if (judged) return;
          judged = true;
          box.querySelectorAll('.boxes button').forEach(b => b.classList.toggle('chosen', b.dataset.try === real));
          box.querySelector('.result').innerHTML = `<p>The ${real} box is chance.</p>${buttons([['again', 'Try another pair']])}`;
          done(id === real ? 'You spotted it. Most people pick the tidy one.' : 'You picked the tidy one, and so do most people.');
        });
      },
    },
    {
      title: 'A room full of birthdays',
      setup: 'People walk into a room one at a time. Stop when two of them share a birthday. There are 365 days, so how many people do you think it takes?',
      found: 'It’s more likely than not with only 23 people. You weren’t waiting for someone to match you. You were waiting for anybody to match anybody, and 23 people make 253 pairs. The same surprise worries people who design security systems, because two files can end up with the same fingerprint far sooner than you’d expect.',
      ask: 'Why do only 23 people give even odds of a shared birthday?',
      keep: 'Because any two can match. 23 people make 253 pairs, so there are far more chances than it seems.',
      play(box, done) {
        const random = freshRandom();
        const counts = [];
        box.innerHTML = `<p>First, a guess.</p>${buttons([['183', 'About 180'], ['60', 'About 60'], ['23', 'About 25']])}<div class="result"></div>`;
        let guess;
        const room = () => {
          const { days, match, people } = birthdayRoom(random);
          counts.push(people);
          const mean = counts.reduce((a, b) => a + b) / counts.length;
          const taken = new Set(days);
          box.innerHTML = `${buttons([['room', 'Fill another room']])}${figure(people, 'people, and two of them match')}
            <div class="year" role="img" aria-label="A year with ${days.length} birthdays marked">${Array.from({ length: 365 }, (_, d) => `<i class="${d === match ? 'match' : taken.has(d) ? 'on' : ''}"></i>`).join('')}</div>
            <p>${counts.length > 1 ? `Your ${counts.length} rooms took ${mean.toFixed(0)} people on average.` : 'Each square is a day of the year. Fill a few more rooms.'}</p>`;
          if (counts.length >= 4) done(guess === '23' ? 'Your guess was close.' : `You guessed about ${guess === '183' ? 180 : 60}.`);
        };
        onTry(box, id => {
          guess ??= id;
          room();
          box.querySelector('[data-try]').focus({ preventScroll: true });
        });
      },
    },
    {
      title: 'Beat the machine',
      setup: 'This slot machine makes its numbers with a recipe that sat in programming manuals for years. The numbers look wild. Bet on whether the next one is odd or even, and see if you can get six right in a row.',
      found: 'Odd, even, odd, even, for ever. The numbers look like a mess, but the last digit gives them away. A computer following a recipe can’t be random. It can only look it, until someone spots the pattern. So when it matters, machines borrow chance from the real world. Cloudflare points a camera at a wall of lava lamps.',
      ask: 'Why can’t a computer make random numbers from a recipe alone?',
      keep: 'The same recipe always gives the same list, so a pattern is hiding in it. Real unpredictability has to come from outside, like heat, noise or lava lamps.',
      sources: ['https://en.wikipedia.org/wiki/Linear_congruential_generator', 'https://www.cloudflare.com/learning/ssl/lava-lamp-encryption'],
      play(box, done) {
        const next = makeRecipe(Math.floor(Math.random() * 1e9));
        const shown = [next(), next()];
        let streak = 0, last = '';
        const draw = () => {
          box.innerHTML = `<p>The next number will be</p>${buttons([['1', 'Odd'], ['0', 'Even']])}<p>${last || 'Here are the last two.'} ${streak ? `${streak} in a row.` : ''}</p>
            <ol class="reel">${shown.slice(-6).reverse().map((n, i) => `<li style="opacity:${1 - i * 0.12}">${n.toLocaleString('en-US')}</li>`).join('')}</ol>`;
        };
        draw();
        onTry(box, id => {
          const n = next();
          shown.push(n);
          const won = n % 2 === Number(id);
          streak = won ? streak + 1 : 0;
          last = won ? 'Right.' : 'Wrong.';
          draw();
          box.querySelector(`[data-try="${id}"]`).focus({ preventScroll: true });
          if (streak >= 6) done('Six in a row. You’ve broken it.');
        });
      },
    },
  ],
  further: [
    ['The story of Shannon’s mind-reading machine', 'https://boingboing.net/2023/06/20/can-you-beat-this-mind-reading-machine-invented-in-1953.html'],
    ['How the lava lamps work', 'https://blog.cloudflare.com/randomness-101-lavarand-in-production'],
    ['A closer look at the London bombs', 'https://lukefshaw.netlify.app/the-flying-bomb-and-the-actuary-supplementary-analysis'],
  ],
});
