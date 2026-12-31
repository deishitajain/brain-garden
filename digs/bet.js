HOLES.push({
  id: 'bet',
  idea: 'kelly',
  area: 'finance',
  short: ['How much', 'to bet?'],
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
});
