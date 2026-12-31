HOLES.push({
  id: 'wait',
  idea: 'queues',
  area: 'systems',
  short: 'Why are you still waiting?',
  title: 'Why do you always end up waiting?',
  about: 'Coffee queues, late buses and a new road that slows everyone down.',
  levels: [
    {
      title: 'One more customer',
      setup: 'One counter can serve 20 people an hour. Customers turn up at random. Bring in more of them, and watch how long each person spends there.',
      found: '<b>The last few customers do all the damage.</b> Going from 10 an hour to 15 adds six minutes. Going from 18 to 19 adds half an hour. When a place is nearly always busy, it never gets a chance to catch up. It looks efficient, and it’s one customer away from chaos.',
      ask: 'Why does a small rise in demand sometimes cause a huge wait?',
      keep: 'When a place is nearly full there’s no time to catch up, so each rush lands on top of the last one.',
      sources: ['https://aswani.ieor.berkeley.edu/teaching/FA13/151/lecture_notes/ieor151_lec19.pdf'],
      play(box, done) {
        const all = Array.from({ length: 91 }, (_, i) => [1 + i / 5, timeInShop(1 + i / 5, 20)]);
        box.innerHTML = `${slider('people', 'Customers an hour', 5, 19, 10)}<div class="result"></div>`;
        const draw = () => {
          const n = Number(box.querySelector('input').value);
          box.querySelector('output').textContent = n;
          box.querySelector('.result').innerHTML = `${figure(`${Math.round(timeInShop(n, 20))} minutes`, 'each, on average')}
            ${plot({ x: [5, 20], y: [0, 65], lines: [{ points: all.filter(p => p[0] >= 5), colour: '#dfe6f5' }], dot: [n, timeInShop(n, 20)], across: 'Customers an hour, 5 to 20', up: 'Minutes from joining to leaving' })}`;
        };
        draw();
        box.oninput = () => { draw(); if (box.querySelector('input').value >= 18) done(); };
      },
    },
    {
      title: 'Same crowd, no queue',
      setup: 'Someone arrives every 4 minutes and takes 3 minutes to serve. So there’s a spare minute each time, and nobody should ever wait. But those are only averages. Change what’s regular and what’s random.',
      found: '<b>Queues come from unevenness.</b> When everything is regular, nobody waits. Make one side random and people wait around four minutes. Make both random and it’s nine. The number of customers never changed. That’s why appointments can cut a wait without any extra staff.',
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
      setup: 'Two tills. Either each has its own line and you’re stuck with the one you pick, or everyone stands in one line and goes to whichever till is free. Same staff, same customers. Does it matter?',
      found: '<b>One shared line cuts the wait by half or more.</b> With separate lines, one till can sit empty while people queue at the other. With one line, that never happens. Companies share servers and phone lines for the same reason.',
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
      setup: 'Buses come every ten minutes on average, but at random moments. So you’d expect to wait about five. Turn up at the stop a few times and check.',
      found: '<b>You wait ten minutes, not five.</b> Long gaps take up more of the day, so that’s when you usually turn up. It’s not bad luck. It’s also why most planes you take feel full: a full plane has more people on it to notice.',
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
              <line x1="0" x2="400" y1="44" y2="44" stroke="#5b6ea3"/>
              <rect x="${px(t)}" y="39" width="${Math.max(2, Math.min(400, px(next)) - px(t))}" height="10" fill="${YOU}" opacity=".55"/>
              ${buses.filter(b => b > from && b < from + 100).map(b => `<rect x="${px(b) - 5}" y="35" width="10" height="18" rx="3" fill="#dfe6f5"/>`).join('')}
              <circle cx="${px(t)}" cy="44" r="7" fill="${YOU}" stroke="#0d1435" stroke-width="2"/><text x="${px(t)}" y="22" text-anchor="middle">You</text></svg>
            ${legend([['#dfe6f5', 'a bus'], [YOU, 'you, waiting']])}
            ${figure(`${(total / count).toFixed(1)} minutes`, `average wait over ${count.toLocaleString('en-IN')} ${count === 1 ? 'visit' : 'visits'}`)}`;
          if (count >= 5) done();
        });
      },
    },
    {
      title: 'The road that makes everyone late',
      setup: 'Four thousand people drive to work by two routes, 65 minutes each. The city opens a free shortcut between them. Let drivers switch, a thousand at a time, and watch the average.',
      found: '<b>A new road made everyone later.</b> Each driver saved time by switching. Together they turned 65 minutes into 80. And nobody can fix it alone, because going back would take 85. It’s the same trap as <a href="#/dig/cooperate/1">share or take</a>. Dietrich Braess described it in 1968. Sometimes closing a road speeds everyone up.',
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
              <g fill="none" stroke-linecap="round"><path d="M30 88 L200 28" stroke="${THEM}" stroke-width="${2 + (rest + n) / 500}"/><path d="M200 28 L370 88" stroke="#7487b8" stroke-width="${2 + rest / 500}"/>
              <path d="M30 88 L200 148" stroke="#7487b8" stroke-width="${2 + rest / 500}"/><path d="M200 148 L370 88" stroke="${THEM}" stroke-width="${2 + (rest + n) / 500}"/>
              ${n ? `<path d="M200 28 L200 148" stroke="${YOU}" stroke-width="${2 + n / 500}"/>` : ''}</g>
              <g fill="#dfe6f5"><circle cx="30" cy="88" r="8"/><circle cx="370" cy="88" r="8"/><circle cx="200" cy="28" r="6"/><circle cx="200" cy="148" r="6"/></g>
              <text x="22" y="116">Home</text><text x="378" y="116" text-anchor="end">Work</text>
              <text x="104" y="42" text-anchor="end">${(rest + n) / 100} min</text><text x="296" y="42">45 min</text><text x="104" y="146" text-anchor="end">45 min</text><text x="296" y="146">${(rest + n) / 100} min</text>
              ${n ? '<text x="210" y="93">0 min</text>' : ''}</svg>
            <p>${n ? `By the shortcut: ${r.through} minutes. By an old route: ${r.outer}.` : 'Blue roads slow down with traffic. Grey ones always take 45 minutes.'}</p>`;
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
});
