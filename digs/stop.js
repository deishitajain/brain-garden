HOLES.push({
  id: 'stop',
  idea: 'optionality',
  area: 'maths',
  short: ['When do you', 'stop looking?'],
  title: 'When do you stop looking?',
  about: 'Twenty flats, one chance at each. Then find the number that solves it.',
  levels: [
    {
      title: 'Find the best flat',
      setup: 'You’ll see 20 flats, one at a time, in random order. After each one, take it or walk away for good. You don’t know how good they can get. Try to end up with the very best of the 20.',
      found: 'Stop too early and you’ve barely seen what’s out there. Stop too late and the best has already gone. It feels like luck, or gut feeling. But there’s an exact point where looking should turn into choosing, and it’s the same for flats, parking spots and job offers. It’s on the next level.',
      ask: 'What makes it so hard to know when to stop looking?',
      keep: 'Looking longer teaches you what good is, but it also lets good ones go. The two pull against each other.',
      play(box, done) {
        let flats, seen, games = 0;
        const fresh = () => {
          const random = freshRandom(), scale = 20 + random() * 80;
          flats = Array.from({ length: 20 }, () => random() * scale);
          seen = 1;
          draw();
        };
        const rank = (v, list) => list.filter(x => x > v).length + 1;
        const nth = n => (n === 1 ? 'best' : `${n}${['th', 'st', 'nd', 'rd'][n % 100 > 10 && n % 100 < 14 ? 0 : n % 10] || 'th'} best`);
        const draw = taken => {
          const over = taken !== undefined;
          const list = over ? flats : flats.slice(0, seen);
          const top = Math.max(...list), now = flats[seen - 1];
          box.innerHTML = `${over ? buttons([['new', 'Look again']]) : buttons(seen < 20 ? [['take', 'Take it'], ['next', 'Keep looking']] : [['take', 'Take it, it’s the last one']])}
            <p>${over ? `<strong>You took the ${nth(rank(flats[taken], flats))} of the 20.</strong>` : `Flat ${seen} of 20. ${seen === 1 ? 'It’s your first, so who knows?' : rank(now, list) === 1 ? '<strong>The best so far.</strong>' : `The ${nth(rank(now, list))} so far.`}`}</p>
            <div class="flats" role="img" aria-label="Flats seen so far, taller is better">${Array.from({ length: 20 }, (_, i) => `<i class="${over && i === taken ? 'mine' : !over && i === seen - 1 ? 'mine' : ''}" style="height:${list[i] === undefined ? 0 : list[i] / top * 100}%"></i>`).join('')}</div>`;
        };
        onTry(box, id => {
          if (id === 'new') fresh();
          else if (id === 'next') { seen++; draw(); }
          else {
            const taken = seen - 1;
            draw(taken);
            games++;
            const place = rank(flats[taken], flats);
            done(place === 1 ? 'You got the best one.' : flats.slice(0, taken).some(f => f > flats[taken]) ? 'You’d already walked past something better.' : 'Something better was still to come.');
          }
          box.querySelector(`[data-try="${id}"]`)?.focus({ preventScroll: true });
        });
        fresh();
      },
    },
    {
      title: 'The number that solves it',
      setup: 'Here’s a strategy: look at the first few flats and refuse them all, however good. After that, take the first one that beats everything you’ve seen. How many should you only look at?',
      found: 'Seven out of 20. For any long list it’s about 37%, and your chance of getting the very best is about 37% too. Both are one divided by e, a number that usually turns up in growth and interest. Picking blindly would work 5% of the time. There’s a catch, though: this rule only cares about the very best. If you’d be happy with a good one, stop sooner.',
      ask: 'What’s the 37% rule?',
      keep: 'Look at the first 37% without choosing, then take the first one that beats them all. You get the very best about 37% of the time.',
      sources: ['https://en.wikipedia.org/wiki/Secretary_problem'],
      play(box, done) {
        let far = 1;
        box.innerHTML = `${slider('skip', 'Only look at the first', 0, 19, 1)}<div class="result"></div>`;
        const tried = new Set();
        const draw = () => {
          const n = Number(box.querySelector('input').value);
          far = Math.max(far, n);
          tried.add(n);
          box.querySelector('output').textContent = n;
          box.querySelector('.result').innerHTML = `${figure(`${Math.round(bestChance(n) * 100)}%`, 'chance of ending up with the very best')}
            ${plot({ x: [0, 19], y: [0, 0.42], lines: [{ points: Array.from({ length: far + 1 }, (_, i) => [i, bestChance(i)]), colour: '#e9dcc6' }], dot: [n, bestChance(n)], across: 'flats you only look at, 0 to 19', up: 'Chance of getting the best' })}`;
          if (far >= 10 && (n === 7 || tried.size > 12)) done('The top of the curve is at 7.');
        };
        draw();
        box.oninput = draw;
      },
    },
  ],
  further: [
    ['It works for flats, hiring and love', 'https://scientificamerican.com/article/this-elegant-math-problem-could-help-you-make-the-best-choice-in-house'],
    ['Who solved it first? A detective story', 'https://www.or.mist.i.u-tokyo.ac.jp/takeda/FreshmanCourse/Ferguson.pdf'],
  ],
});
