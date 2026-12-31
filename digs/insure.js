HOLES.push({
  id: 'insure',
  idea: 'adverse',
  area: 'finance',
  short: 'Can you price insurance?',
  title: 'What should insurance cost?',
  about: 'Set a fair price and lose money. Then try to fix it.',
  levels: [
    {
      title: 'You run an insurance company',
      setup: 'A hundred people want health cover. Their bills this year will run evenly from ₹0 to ₹1,000, so the average is ₹500. They have a good idea what theirs will be. You don’t. Set a price that doesn’t lose money.',
      found: '<b>The fair price loses money.</b> People with small bills see it and leave. That makes everyone who’s left cost more, so you raise the price, and more healthy people leave. By the time you break even, seven in ten have no cover. George Akerlof won a Nobel prize for spotting this in used cars. It’s why some countries make everyone join.',
      ask: 'Why can’t an insurer just charge the average?',
      keep: 'People who expect small bills leave, so the ones who stay cost more than average. Raising the price drives out more of the healthy.',
      sources: ['https://www.sfu.ca/~allen/Ackerlof.pdf'],
      play(box, done) {
        box.innerHTML = `${slider('price', 'Your price', 300, 1100, 500, 10)}<div class="result"></div>`;
        const draw = () => {
          const price = Number(box.querySelector('input').value);
          const { buyers, claims, profit } = insure(price);
          box.querySelector('output').textContent = `₹${price}`;
          box.querySelector('.result').innerHTML = `<div class="people" role="img" aria-label="${buyers} of 100 people bought cover">${Array.from({ length: 100 }, (_, i) => `<i class="${i >= 100 - buyers ? 'up' : ''}"></i>`).join('')}</div>
            <p class="legend"><i style="background:${YOU}"></i>bought cover<i style="background:#41538c"></i>walked away. The healthiest are first.</p>
            ${bars([{ name: 'You charge', value: price, text: `₹${price}` }, { name: 'They cost you', value: claims, text: `₹${Math.round(claims)}`, colour: THEM }], 1100)}
            <p><strong>${profit < 0 ? `You lose ₹${Math.round(-profit).toLocaleString('en-IN')}.` : profit ? `You make ₹${Math.round(profit).toLocaleString('en-IN')}.` : 'You break even.'}</strong> ${buyers} people are covered.</p>`;
          if (profit >= 0) done(`You stopped losing money at ₹${price}, with only ${buyers} people left.`);
        };
        draw();
        box.oninput = draw;
      },
    },
  ],
  further: [
    ['Akerlof’s paper on used cars', 'https://www.sfu.ca/~allen/Ackerlof.pdf'],
    ['How it plays out in real health insurance', 'https://scholar.harvard.edu/sites/scholar.harvard.edu/files/hendren/files/lecture_8_-_adverse_selection_and_market_failures.pdf'],
  ],
});
