HOLES.push({
  id: 'cooperate',
  idea: 'nash',
  area: 'strategy',
  short: ['Would you share', 'or take?'],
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
});
