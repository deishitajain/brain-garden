HOLES.push({
  id: 'app',
  idea: 'networkeffects',
  area: 'strategy',
  short: ['Why the', 'same app?'],
  title: 'Why is everyone on the same app?',
  about: 'Launch one with five invites, rerun history, then sell ice cream.',
  levels: [
    {
      title: 'You have five invites',
      setup: 'You’re launching an app in a town of 100 people. Nobody joins until three of the people right around them are on it. You get five invites. Place them, then launch.',
      found: 'Five invites spread around town go nowhere, because everyone who joins finds nobody they know. Put them side by side and each new person tips the next, until you have the whole town. That’s why so many networks start tiny, in one college or one city. Being everything to a few people beats being a little to many.',
      ask: 'You have a few invites to a new app. Where should they go?',
      keep: 'All in one place. People join when several of those around them are on it, so a small tight group can spread and a scattered one dies.',
      play(box, done) {
        let start = new Set(), on = new Set(), launched = false, tries = 0, timer;
        const draw = words => {
          box.innerHTML = `<div class="town">${Array.from({ length: 100 }, (_, i) => `<button data-try="${i}" class="${start.has(i) ? 'seed' : on.has(i) ? 'on' : ''}"${launched ? ' disabled' : ''} aria-label="Person ${i + 1}${on.has(i) || start.has(i) ? ', on the app' : ''}"></button>`).join('')}</div>
            <p>${words}</p>${buttons(launched ? [['reset', 'Try again']] : [['launch', 'Launch'], ['reset', 'Clear']])}`;
          const go = box.querySelector('[data-try=launch]');
          if (go) go.disabled = start.size < 5;
        };
        const left = () => 5 - start.size ? `${5 - start.size} ${5 - start.size === 1 ? 'invite' : 'invites'} left.` : 'Ready when you are.';
        draw('Tap five people.');
        onTry(box, id => {
          if (id === 'reset') {
            clearInterval(timer);
            start = new Set(); on = new Set(); launched = false;
            return draw('Tap five people.');
          }
          if (id === 'launch') {
            launched = true;
            tries++;
            const { waves } = spreadApp(start);
            on = new Set(start);
            const step = () => {
              if (!box.isConnected) return clearInterval(timer);
              const wave = waves.shift();
              if (wave) { wave.forEach(i => on.add(i)); return draw(`${on.size} people.`); }
              clearInterval(timer);
              draw(on.size === 100 ? '<strong>The whole town is on it.</strong>' : on.size === 5 ? '<strong>Nobody joined.</strong> They looked around and saw no friends.' : `<strong>It stopped at ${on.size}.</strong>`);
              if (on.size === 100) done(tries === 1 ? 'The whole town, on your first launch.' : `The whole town, on launch ${tries}.`);
              else if (tries >= 3) done('A hint for your next launch: put three of them in a row.');
            };
            timer = setInterval(step, still.matches ? 20 : 140);
            return step();
          }
          const i = Number(id);
          if (start.has(i)) start.delete(i);
          else if (start.size < 5) start.add(i);
          draw(left());
          box.querySelector(`[data-try="${id}"]`).focus({ preventScroll: true });
        });
      },
    },
    {
      title: 'Run history again',
      setup: 'Two apps launch on the same day, and they’re equally good. A thousand people choose one each. Here are six different worlds where that happened. Change how much people follow each other, then run it again.',
      found: 'When people choose for themselves, every world splits down the middle. When they follow the crowd, one app wins big, and it isn’t the same one each time. Researchers did this for real with 14,341 people and unknown songs. The worst songs rarely did well and the best rarely flopped, but everything between depended on luck. The winner always looks obvious afterwards.',
      ask: 'What happens to success when people can see what others chose?',
      keep: 'It gets more unequal and less predictable. An early lucky lead grows, so in another run a different one would have won.',
      sources: ['https://collaborate.princeton.edu/en/publications/experimental-study-of-inequality-and-unpredictability-in-an-artif/'],
      play(box, done) {
        const random = freshRandom();
        let runs = 0;
        box.innerHTML = `${slider('follow', 'People who follow the crowd', 0, 100, 0, 10)}${buttons([['run', 'Run six worlds']])}<div class="result"></div>`;
        const draw = () => {
          const f = Number(box.querySelector('input').value);
          box.querySelector('output').textContent = `${f}%`;
          const shares = Array.from({ length: 6 }, () => twoApps(f / 100, random));
          box.querySelector('.result').innerHTML = `<div class="worlds">${shares.map((s, i) => `<div><span>World ${i + 1}</span><i><b style="width:${s * 100}%"></b></i></div>`).join('')}</div>${legend([[YOU, 'first app'], [THEM, 'second app']])}`;
          if (f >= 80 && ++runs >= 3) {
            const first = shares.filter(s => s > 0.5).length;
            done(first && first < 6 ? `In your last run the first app won ${first} of the 6 worlds. Nothing was different but luck.` : 'One app swept your last run. Run it again and it could be the other.');
          }
        };
        draw();
        box.oninput = draw;
        onTry(box, draw);
      },
    },
    {
      title: 'Two ice-cream stalls',
      setup: 'People are spread evenly along a beach, and each one walks to the nearer stall. You’re orange. Put your stall where you like. Then I’ll move mine, and you can move again. Try to get more than half.',
      found: 'Whatever you do, I stand right beside you on the bigger side, and we both slide to the middle. Nobody gains, and the people at the ends have further to walk. Harold Hotelling described this in 1929. It’s why petrol pumps and coffee shops sit next to each other, why rival phones look alike, and why politicians can sound the same just before an election.',
      ask: 'Why do competitors end up next to each other?',
      keep: 'Whoever is nearer the middle gets more people, so both creep there. It helps neither of them, and customers get less choice.',
      sources: ['https://engines.egr.uh.edu/episode/2692'],
      play(box, done) {
        let me = 20, them = 80, turns = 0;
        const draw = words => {
          const share = beachShare(me, them), edge = me === them ? me : (me + them) / 2;
          const px = v => 10 + v * 3.8, mineLeft = me <= them, near = Math.abs(me - them) < 7;
          const cart = (v, colour) => `<path d="M${px(v) - 11} 62 h22 v20 h-22z M${px(v) - 14} 62 l14 -16 14 16z" fill="${colour}" stroke="#2c1f15" stroke-width="1.5"/>`;
          box.querySelector('.result').innerHTML = `<svg class="plot" viewBox="0 0 400 112" role="img" aria-label="Your stall is at ${me}, mine is at ${them}. You get ${Math.round(share)} percent.">
            <rect x="10" y="84" width="${edge * 3.8}" height="14" fill="${mineLeft ? YOU : THEM}"/><rect x="${px(edge)}" y="84" width="${380 - edge * 3.8}" height="14" fill="${mineLeft ? THEM : YOU}"/>${cart(near ? me + (mineLeft ? 7 : -7) : them, THEM)}${cart(me, YOU)}</svg>
            <p><strong>You get ${Math.round(share)}%.</strong> ${words}</p>`;
        };
        box.innerHTML = `${slider('spot', 'Your stall', 0, 100, me)}${buttons([['reply', 'Your turn, rival']])}<div class="result"></div>`;
        const input = box.querySelector('input'), out = box.querySelector('output');
        const where = () => out.textContent = me === 50 ? 'the middle' : me < 50 ? `${50 - me} left of the middle` : `${me - 50} right of the middle`;
        where();
        draw('Move your stall.');
        box.oninput = () => { me = Number(input.value); where(); draw('Then let me reply.'); };
        onTry(box, () => {
          them = beachReply(me);
          turns++;
          draw(me === 50 ? 'I can’t do better than joining you.' : 'I moved right beside you, on the bigger side.');
          if (me >= 45 && me <= 55 && turns > 1) done('We’re both in the middle, and neither of us is better off.');
          else if (turns >= 6) done('You can chase me for ever. It only settles in the middle.');
        });
      },
    },
  ],
  further: [
    ['The song experiment, in full', 'https://www.princeton.edu/~mjs3/salganik_watts09.pdf'],
    ['Hotelling’s beach, told as a story', 'https://engines.egr.uh.edu/episode/2692'],
    ['Hotelling’s 1929 paper', 'https://gwern.net/doc/economics/1929-hotelling.pdf'],
  ],
});
