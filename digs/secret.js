HOLES.push({
  id: 'secret',
  idea: 'keyexchange',
  area: 'maths',
  short: 'Share a secret out loud?',
  title: 'Can strangers share a secret out loud?',
  about: 'Break two codes, then build one that works even with everybody listening.',
  levels: [
    {
      title: 'Slide the alphabet',
      setup: 'The oldest trick for hiding a message: move every letter along by the same amount. Someone sent you this. Slide until it makes sense.',
      found: '<b>There are only 25 ways to slide.</b> So anyone patient can try them all. A clever hiding method is no use if there are only a few keys to try.',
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
      setup: 'Now every letter is swapped for a random other one. There are about 400 million billion billion ways to do that, so you can’t try them all. Here’s how often each letter shows up. Which one is really E?',
      found: '<b>Letters leave footprints.</b> E is the most common letter in English, and giving it a new name doesn’t hide how often it turns up. Find E, then T, then THE, and the rest falls out. Al-Kindi wrote this down in Baghdad around the year 850.',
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
      title: 'Share a secret while everyone listens',
      setup: 'Those codes only work if you’ve already shared a key. What if you’ve never met? Picture a clock with 23 hours. Everyone knows two numbers: 23 and 5. Pick a private number and send your friend what it makes.',
      found: '<b>You both got the same number, and nobody sent it.</b> You each mixed your private number into the public one, swapped results, then mixed yours in again. The order doesn’t matter, so you end up in the same place. Whitfield Diffie and Martin Hellman published this in 1976. Before that, nearly everyone thought you had to meet in private first.',
      ask: 'How can two strangers agree a secret number while others listen?',
      keep: 'Each mixes a private number into a public one, swaps the result, then mixes theirs in again. The order doesn’t matter, so both reach the same number.',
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
      setup: 'You heard everything except the private number. The simple way to find it is to try them one by one. Start with the 23-hour clock, then make the clock bigger.',
      found: '<b>Easy one way, painfully slow the other.</b> Going forward takes a few dozen steps, even on the biggest clock here. Going back takes millions, and each extra digit makes it about ten times worse. Real ones have 617 digits or more, because there are smarter attacks than guessing. And nobody has ever proved there isn’t a quick way back.',
      ask: 'What keeps an overheard key exchange safe?',
      keep: 'Mixing the numbers is quick, and undoing it is very slow. Everyone believes that, but nobody has proved it.',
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
      setup: 'Your secret is safe from anyone who only listens. But what if Mal sits in the middle and passes your messages along? Put Mal there, then see if you can tell.',
      found: '<b>You can’t tell.</b> You share a secret with Mal. Your friend shares another with Mal. Mal reads everything. The maths hides what you say, but doesn’t prove who you’re saying it to. So browsers also check a certificate, a signed note that says whose site it is. It tells you who you reached, and not whether they’re honest.',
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
      setup: 'Another famous lock, RSA, works because it’s hard to split a huge number into the two that made it. But there’s a side door. Keep multiplying a number by itself on a 15-hour clock and it starts to loop. Pick one and see what its loop gives away.',
      found: '<b>The length of the loop gives away the key.</b> Go halfway round, take one step either side, and you usually hit something that divides 15. On a huge clock, finding that length is the hard part. In 1994, Peter Shor showed a quantum computer could do it fast. No machine is big enough yet. But messages can be saved now and opened later, so new kinds of locks came out in 2024.',
      ask: 'Why would a quantum computer threaten today’s codes?',
      keep: 'It could quickly find how long the numbers take to loop, and the length of the loop gives away the key.',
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
});
