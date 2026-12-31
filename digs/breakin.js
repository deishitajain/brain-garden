HOLES.push({
  id: 'breakin',
  idea: 'cyberrisk',
  area: 'systems',
  short: 'Could you break in?',
  title: 'Could you break into this account?',
  about: 'You’re the hacker. Riya is made up, and so is everything here.',
  levels: [
    {
      title: 'Get into Riya’s account',
      setup: 'You’re the hacker. Riya is a made-up student, and this is her made-up college login. Two of her old passwords leaked from other sites. The college makes everyone change theirs each January. Get in.',
      found: '<b>You didn’t crack any code. You guessed a habit.</b> When people are forced to change a password every year, they change the smallest thing they can. So the official US advice now tells websites to stop forcing it. And old leaks matter, because one old password shows how you think.',
      ask: 'Why does forcing people to change passwords every year backfire?',
      keep: 'They change the smallest thing they can, such as the year. Anyone who has seen an old password can guess the next one.',
      sources: ['https://pages.nist.gov/800-63-4/sp800-63b/authenticators'],
      play(box, done) {
        const year = new Date().getFullYear();
        let tries = 0;
        box.innerHTML = `<div class="leaks"><p><span>Leaked in ${year - 4}, from a quiz app</span><b>Bruno${year - 4}</b></p><p><span>Leaked in ${year - 2}, from a shoe shop</span><b>Bruno${year - 2}</b></p></div>
          <form class="login"><p><strong>College portal</strong><br>riya.m</p><label>Password<input name="word" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="40"></label><button class="main">Log in</button><p class="result" role="status">It is ${year}.</p></form>`;
        box.onsubmit = e => {
          e.preventDefault();
          const word = new FormData(e.target).get('word').trim().toLowerCase();
          const out = box.querySelector('.result');
          if (word === `bruno${year}`) {
            out.innerHTML = '<strong>Welcome back, Riya.</strong>';
            done(tries ? `You’re in, after ${tries + 1} tries.` : 'You’re in, on the first try.');
            return;
          }
          if (word) tries++;
          out.textContent = !word ? 'Type a password first.' : tries > 2 ? 'Wrong password. What changed between the two leaks, and what stayed the same?' : word.startsWith('bruno') ? 'Wrong password, but you’re thinking like Riya.' : 'Wrong password.';
        };
      },
    },
    {
      title: 'Now it wants a code',
      setup: 'The password works, but now a six-digit code has gone to Riya’s phone. You can’t guess it: three wrong tries and you’re locked out. But you do have her number. Write her a message.',
      found: '<b>The lock worked. Riya opened it for you.</b> If you can read a code, someone can talk you into reading it out. A passkey is different: there’s no code to give away, and it won’t work on a fake site. If anyone asks you for a code that just arrived, that’s the attack.',
      ask: 'How do attackers get past a code sent to your phone?',
      keep: 'They ask you for it, with a harmless story. Anything you can read out can be talked out of you, and a passkey can’t.',
      sources: ['https://fidoalliance.org/passkeys/', 'https://pages.nist.gov/800-63-4/sp800-63b/authenticators'],
      play(box, done) {
        const who = [['friend', 'Aisha, a classmate'], ['desk', 'the college help desk'], ['none', 'nobody in particular']];
        const why = [['mistake', 'I typed your number by mistake, so my code went to you'], ['check', 'we’re checking accounts after last night’s outage'], ['prize', 'you’ve won a voucher']];
        const replies = {
          'friend mistake': [1, 'haha no worries, it’s 482913'],
          'friend check': [0, 'since when do you work there??'],
          'friend prize': [0, 'your account’s been hacked I think'],
          'desk mistake': [0, 'why would the help desk need a code?'],
          'desk check': [1, 'oh is that why it was down? 482913'],
          'desk prize': [0, 'lol no'],
          'none mistake': [0, 'who is this'],
          'none check': [0, 'who is this'],
          'none prize': [0, 'blocked'],
        };
        let tries = 0;
        const pick = (name, label, list) => `<label>${label}<select name="${name}">${list.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select></label>`;
        box.innerHTML = `<form>${pick('who', 'You say you’re', [...who].reverse())}${pick('why', 'Your story is', [...why].reverse())}<button class="main">Send it</button></form><div class="chat" aria-live="polite"></div>`;
        box.onsubmit = e => {
          e.preventDefault();
          const f = new FormData(e.target), a = f.get('who'), b = f.get('why');
          const [worked, reply] = replies[`${a} ${b}`];
          tries++;
          const hello = { friend: 'hey it’s Aisha! ', desk: 'Hello, this is the college help desk. ', none: '' }[a];
          const story = { mistake: 'typed your number by mistake and my login code went to you, can you send it?', check: 'We’re checking accounts after last night’s outage. Please reply with the code you just got.', prize: 'You’ve won a ₹2,000 voucher! Reply with the code to claim.' }[b];
          box.querySelector('.chat').innerHTML = `<p class="me">${hello}${story}</p><p>${reply}</p>`;
          if (worked) done(tries === 1 ? 'She sent it, first time.' : `She sent it. It took ${tries} messages.`);
        };
      },
    },
    {
      title: 'Two locks, one key',
      setup: 'Now switch sides. Protect Riya with any two of these locks, so a thief has to open both. Then see what happens when one thing goes wrong. Can you find a pair that survives all three?',
      found: '<b>Two locks don’t help if one key opens both.</b> You can reset a password from your email. Your email is open on your phone. So whoever has your phone has everything. It looks like three layers, but it’s one layer in three coats. Always ask what your locks have in common.',
      ask: 'When are two layers of security no better than one?',
      keep: 'When the same thing opens both. A password reset and an email code both depend on your inbox, so losing it loses both.',
      play(box, done) {
        const locks = {
          password: ['A password', 'phone inbox trick'],
          text: ['A code by text', 'phone trick'],
          email: ['A code by email', 'phone inbox trick'],
          passkey: ['A passkey on her laptop', ''],
        };
        const events = [['phone', 'Her unlocked phone is stolen'], ['inbox', 'Someone gets into her email'], ['trick', 'She’s fooled into typing things on a fake site']];
        let tries = 0;
        box.innerHTML = `<div class="ticks">${Object.entries(locks).map(([id, [name]]) => `<label><input type="checkbox" value="${id}"${id === 'password' || id === 'email' ? ' checked' : ''}>${name}</label>`).join('')}</div>${buttons([['test', 'Test this pair']])}<div class="result" aria-live="polite"></div>`;
        onTry(box, () => {
          const on = [...box.querySelectorAll('input:checked')].map(i => i.value);
          const out = box.querySelector('.result');
          if (on.length !== 2) return void (out.innerHTML = '<p>Choose exactly two.</p>');
          tries++;
          const results = events.map(([id, name]) => [name, on.filter(l => !locks[l][1].includes(id))]);
          out.innerHTML = `<table>${results.map(([name, held]) => `<tr><td>${name}</td><td><strong>${held.length ? 'Safe' : 'They’re in'}</strong><br><span class="small">${held.length ? `${locks[held[0]][0].toLowerCase()} held` : 'it opened both'}</span></td></tr>`).join('')}</table>`;
          const safe = results.every(r => r[1].length);
          if (safe) done(tries === 1 ? 'Found it, first try.' : `You found a pair that survives, after ${tries} tries.`);
          else if (tries >= 3) done('The missing piece is the lock that depends on nothing else.');
        });
      },
    },
    {
      title: 'Bring it all down with one plug',
      setup: 'This online shop was built to survive. It has two of everything important. Unplug one thing at a time, and find the one plug that takes it all down.',
      found: '<b>It’s the thing nobody thought to list.</b> The address book tells every machine where the others are, and it had no spare. In October 2021, Facebook’s own went missing from the internet. All its sites vanished, and so did the tools its engineers needed to fix it. They had to go to the buildings in person.',
      ask: 'What is a single point of failure, and why is it hard to spot?',
      keep: 'One part that everything quietly depends on. It hides because nobody lists it, so it never gets a spare.',
      sources: ['https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/'],
      play(box, done) {
        const parts = [['web1', 'Web server 1'], ['web2', 'Web server 2'], ['data', 'Orders database'], ['copy', 'Copy of the orders'], ['pay', 'Card payments'], ['book', 'Address book'], ['alarm', 'Alarm']];
        const says = {
          web1: 'Web server 2 takes all the visitors.', web2: 'Web server 1 takes all the visitors.', data: 'The copy takes over in a second.', copy: 'The main one never noticed.',
          pay: 'People can still browse and pay on delivery.', alarm: 'Nothing breaks. Nobody would know if it did.', book: 'No machine can find any other. The spare web server is running and unreachable. So are the repair tools.',
        };
        const tried = new Set();
        const draw = off => {
          const dead = off === 'book';
          const light = (name, on) => `<li><i class="${on ? 'on' : ''}"></i>${name} <strong>${on ? 'working' : 'down'}</strong></li>`;
          box.innerHTML = `<div class="plugs">${parts.map(([id, name]) => `<button data-try="${id}" aria-pressed="${id === off}">${name}</button>`).join('')}</div>
            <ul class="lights">${light('Shop', !dead)}${light('Payments', !dead && off !== 'pay')}${light('Repair tools', !dead)}</ul>
            <p>${off ? says[off] : 'Everything is running.'}</p>`;
        };
        draw();
        onTry(box, id => {
          tried.add(id);
          draw(id);
          box.querySelector(`[data-try="${id}"]`).focus({ preventScroll: true });
          if (id === 'book') done(tried.size === 1 ? 'First try. You think like an architect.' : `Found it, after ${tried.size} plugs.`);
        });
      },
    },
  ],
  further: [
    ['What happened to Facebook that day', 'https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/'],
    ['The maths inside a passkey', 'https://blog.trailofbits.com/2025/05/14/the-cryptography-behind-passkeys/'],
    ['The password rules that got thrown out', 'https://www.schneier.com/blog/archives/2024/09/nist-recommends-some-common-sense-password-rules.html'],
  ],
});
