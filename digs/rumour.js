HOLES.push({
  id: 'rumour',
  idea: 'bankrun',
  area: 'finance',
  short: ['Can a rumour', 'empty a bank?'],
  title: 'Can a rumour empty a bank?',
  about: 'Start a panic, stop it with one person, then watch a price lose its mind.',
  levels: [
    {
      title: 'Start a panic',
      setup: 'Fifty people have money in this bank. The number on each is how many others must leave before they do too. The bank survives if 20 or fewer go. Start the rumour, then see if you can save the bank by calming one person.',
      found: 'One calm person can save the bank. Two crowds that differ by a single person can end in opposite ways, and from outside you’d call one a panicking mob and the other sensible. Mark Granovetter worked this out in 1978, about riots. What a crowd does tells you very little about what the people in it wanted.',
      ask: 'How can two nearly identical crowds behave in opposite ways?',
      keep: 'Each person waits for a certain number to go first. Take out one link and the chain stops, so one person can change everything.',
      sources: ['https://www.gwern.net/doc/sociology/1978-granovetter.pdf'],
      play(box, done) {
        const random = freshRandom();
        const limits = Array.from({ length: 50 }, (_, i) => i).sort(() => random() - 0.5);
        let calm = -1, runs = 0, timer;
        const draw = (gone, words, busy) => {
          box.innerHTML = `${buttons([['go', runs ? 'Start the rumour again' : 'Start the rumour']])}<p>${words}</p>
            <div class="crowd">${limits.map((n, i) => `<button data-try="p${i}" class="${gone.has(i) ? 'gone' : i === calm ? 'calm' : ''}"${!runs || busy || n === 0 ? ' disabled' : ''} aria-label="Leaves after ${n} others${i === calm ? ', calmed' : ''}">${n}</button>`).join('')}</div>`;
          if (busy) box.querySelector('[data-try=go]').disabled = true;
        };
        draw(new Set(), 'The person marked 0 will leave at the first whisper.');
        onTry(box, id => {
          if (id !== 'go') {
            calm = Number(id.slice(1));
            return draw(new Set(), `You’ll calm the person who leaves after ${limits[calm]} others. Start the rumour to see.`);
          }
          runs++;
          const waves = rush(limits, calm), gone = new Set();
          clearInterval(timer);
          const step = () => {
            if (!box.isConnected) return clearInterval(timer);
            const wave = waves.shift();
            if (wave) {
              wave.forEach(i => gone.add(i));
              return draw(gone, `${gone.size} gone.`, true);
            }
            clearInterval(timer);
            const saved = gone.size <= 20;
            draw(gone, `<strong>${gone.size} of 50 took their money out. ${saved ? 'The bank survives.' : 'The bank is empty.'}</strong> ${saved && gone.size > 1 ? 'Could you stop it even sooner?' : saved ? '' : 'Now tap one person to calm, and try again.'}`);
            if (saved) done(gone.size === 1 ? 'You stopped it at one person.' : `You saved the bank with ${gone.size} gone.`);
          };
          step();
          timer = setInterval(step, still.matches ? 5 : 45);
        });
      },
    },
    {
      title: 'Guess what everyone will guess',
      setup: 'Everyone picks a number from 0 to 100. The winner is whoever is closest to two thirds of the average. Choose yours, and you’ll be playing against 19,196 real people who entered this in a Danish newspaper.',
      found: 'If people picked at random the average would be 50, so 33 looks clever. But if others think of 33, you want 22, then 15, and all the way down to 0. Zero is the only answer that perfect reasoning allows, and it loses, because real people stop after a step or two. The trick is to be exactly one step ahead. Markets work a lot like this.',
      ask: 'In “two thirds of the average”, why does perfect logic lose?',
      keep: 'Logic leads down to 0, but real people stop after a step or two. You win by staying one step ahead of them, not ten.',
      sources: ['https://aperiodical.com/2015/08/new-york-times-puzzle-is-pure-game-theory/'],
      play(box, done) {
        box.innerHTML = `${slider('pick', 'Your number', 0, 100, 50)}${buttons([['lock', 'Lock it in']])}<div class="result"></div>`;
        const input = box.querySelector('input');
        const label = () => box.querySelector('output').textContent = input.value;
        label();
        box.oninput = label;
        onTry(box, () => {
          const mine = Number(input.value), won = 21.6, off = Math.abs(mine - won);
          const px = v => 10 + v * 3.8;
          box.querySelector('.result').innerHTML = `<svg class="plot" viewBox="0 0 400 120" role="img" aria-label="You picked ${mine}. The winning number was 21.6."><line x1="10" x2="390" y1="70" y2="70" stroke="#7d6a58" stroke-width="2"/>
            ${[[50, 'at random'], [33, 'one step'], [22.2, ''], [14.8, ''], [0, 'pure logic']].map(([v, t]) => `<circle cx="${px(v)}" cy="70" r="4" fill="#8f7a64"/><text x="${px(v)}" y="94" text-anchor="${v ? 'middle' : 'start'}">${t}</text>`).join('')}
            <path d="M${px(won)} 62 V34" stroke="${THEM}" stroke-width="2"/><text x="${px(won)}" y="26" text-anchor="middle">won: 21.6</text>
            <circle cx="${px(mine)}" cy="70" r="8" fill="${YOU}" stroke="#2c1f15" stroke-width="2"/><text x="${px(mine)}" y="114" text-anchor="middle">you: ${mine}</text></svg>`;
          done(off < 2 ? 'That’s about as close as anyone gets.' : `You were ${off.toFixed(1)} away. ${mine > won ? 'You expected less thinking from them than they did.' : 'You expected more thinking from them than they did.'}`);
        });
      },
    },
    {
      title: 'A price with nothing wrong',
      setup: 'This company never changes. It’s worth ₹100, every single day. Some traders buy when it’s below that and sell when it’s above. The rest just copy whichever way the price moved last. Turn up the copying.',
      found: 'Nothing ever happened to the company. A little copying barely shows, and then somewhere past two thirds the price starts swinging, with booms and crashes that would each get their own headline. Everyone would find a reason for them. Sometimes the reason is only that people were watching each other.',
      ask: 'How can a price crash when nothing has gone wrong?',
      keep: 'When enough people copy the last move and ignore the value, small nudges feed on themselves and turn into booms and crashes.',
      play(box, done) {
        let seed = 6;
        box.innerHTML = `${slider('copy', 'Traders who copy', 0, 95, 10, 5)}<div class="result"></div>${buttons([['again', 'Run another year']])}`;
        const draw = () => {
          const c = Number(box.querySelector('input').value);
          box.querySelector('output').textContent = `${c}%`;
          const line = priceWalk(c / 100, randomFrom(seed));
          const low = Math.min(...line), high = Math.max(...line);
          box.querySelector('.result').innerHTML = `${plot({ x: [0, 161], y: [0, 200], lines: [{ points: [[0, 100], [161, 100]], colour: '#8f7a64' }, { points: line.map((v, i) => [i, v]), colour: YOU }], across: 'one simulated year', up: 'Price, ₹0 to ₹200' })}
            <p>Real value <strong>₹100</strong>. The price went from <strong>₹${Math.round(low)}</strong> to <strong>₹${Math.round(high)}</strong>.</p>`;
          if (c >= 80) done('That’s a boom and a crash, made of nothing.');
        };
        draw();
        box.oninput = draw;
        onTry(box, () => { seed++; draw(); });
      },
    },
  ],
  further: [
    ['Granovetter’s paper on thresholds', 'https://www.gwern.net/doc/sociology/1978-granovetter.pdf'],
    ['Play the crowd in a simulator', 'https://ccl.northwestern.edu/netlogo/models/community/Bandwagon%202D'],
    ['More on guessing two thirds', 'https://aperiodical.com/2015/08/new-york-times-puzzle-is-pure-game-theory/'],
  ],
});
