HOLES.push({
  id: 'shower',
  idea: 'feedback',
  area: 'systems',
  short: ['Is the shower', 'ever right?'],
  title: 'Why is the shower never right?',
  about: 'Hold 38 degrees for five seconds. That’s all.',
  levels: [
    {
      title: 'Hold it at 38 degrees',
      setup: 'Turn the tap until the water is right, then keep it inside the pale band for five seconds. The hot water has a long pipe to travel down.',
      found: 'You were steering by old news. The water you felt was the answer to a tap you’d turned three seconds earlier, so you kept correcting something you had already fixed. The way out is to make a small change, then wait longer than the pipe. The same thing happens to a company that keeps hiring before the last people have started, and to anyone who judges a new habit after two days.',
      ask: 'Why do we overshoot when a system answers late?',
      keep: 'We keep correcting because nothing seems to happen, then all the corrections arrive at once. Change a little, then wait longer than the delay.',
      sources: ['https://plus.maths.org/content/shower-equation'],
      play(box, done) {
        const heat = tap => 15 + tap * 0.45;
        const pipe = Array(12).fill(0), line = [15];
        let good = 0, ticks = 0, swings = 0, side = 0, finished = false;
        box.innerHTML = `${slider('tap', 'Tap', 0, 100, 0)}<div class="result"></div>`;
        const input = box.querySelector('input');
        const label = () => box.querySelector('output').textContent = Number(input.value) < 34 ? 'cold' : Number(input.value) < 67 ? 'warm' : 'hot';
        label();
        box.oninput = label;
        const draw = () => {
          const now = line.at(-1), recent = line.slice(-80);
          box.querySelector('.result').innerHTML = `${figure(`${now.toFixed(0)}°`, now < 32 ? 'freezing' : now < 37 ? 'a bit cold' : now <= 39 ? 'perfect, hold it' : now < 45 ? 'too hot' : 'ouch')}
            ${plot({ x: [0, 80], y: [15, 60], band: [37, 39], lines: [{ points: recent.map((v, i) => [i, v]), colour: YOU }], dot: [recent.length - 1, now], across: 'the last 20 seconds', up: 'Water, 15 to 60 degrees' })}`;
        };
        draw();
        const timer = setInterval(() => {
          if (!box.isConnected) return clearInterval(timer);
          if (box.hidden || document.hidden) return;
          pipe.push(heat(Number(input.value)));
          const now = line.at(-1) + (pipe.shift() - line.at(-1)) * 0.5;
          line.push(now);
          if (now > 39 && side !== 1) { side = 1; swings++; }
          if (now < 37 && side === 1) { side = -1; swings++; }
          good = now >= 37 && now <= 39 ? good + 1 : 0;
          if (Number(input.value) || ticks) ticks++;
          draw();
          if (!finished && (good >= 20 || ticks >= 240)) {
            finished = true;
            done(good >= 20 ? `You held it, after ${Math.round(ticks / 4)} seconds and ${swings} ${swings === 1 ? 'overshoot' : 'overshoots'}.` : 'A whole minute, and it’s still not right. It isn’t you.');
          }
        }, 250);
        pipe.fill(15);
      },
    },
  ],
  further: [
    ['The shower equation', 'https://plus.maths.org/content/shower-equation'],
    ['Growth, delays and tipping points', 'https://courses.ems.psu.edu/eme807/node/754'],
  ],
});
