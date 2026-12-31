// Where each level can lead sideways. One door per level: [the dig, the question on the door].
// Add a dig and give it a few doors, and people will wander into it.

const DOORS = {
  random: [['breakin', 'If people are this predictable, are their passwords?'], ['rumour', 'What else do crowds see that isn’t there?'], ['secret', 'How does a computer keep a secret?'], ['bet', 'Suppose a coin really is on your side. Then what?']],
  cooperate: [['insure', 'What if one side knows more than the other?'], ['random', 'Could you play this without being predictable?'], ['app', 'What wins when everyone copies each other?'], ['shower', 'Why else do small mistakes grow?'], ['rumour', 'How many people does it take to start a panic?'], ['stop', 'When should you walk away?']],
  breakin: [['random', 'Could you be less predictable than Riya?'], ['secret', 'Can two people share a secret with someone listening?'], ['insure', 'Who pays when it all goes wrong?'], ['wait', 'What breaks when a system is only too busy?']],
  rumour: [['app', 'Can a crowd make something succeed the same way?'], ['cooperate', 'What if you had to trust just one person?'], ['shower', 'Why do we overreact in the first place?']],
  secret: [['random', 'Where do good keys come from?'], ['breakin', 'Who needs maths when you can just ask?'], ['cooperate', 'Why should strangers trust each other at all?'], ['stop', 'What’s the best way to search a long list?'], ['breakin', 'Fancy being the one in the middle?'], ['random', 'Can you beat a machine by spotting its loop?']],
  stop: [['bet', 'You’ve chosen. How much should you risk?'], ['wait', 'Why does the queue you pick always go slowest?']],
  app: [['rumour', 'Does panic spread the same way?'], ['random', 'How good are you at spotting luck?'], ['cooperate', 'Is there a way for rivals to both win?']],
  bet: [['random', 'Is any coin really random?'], ['insure', 'Who would take the other side of your risk?'], ['stop', 'Where else is there a perfect place to stop?'], ['shower', 'What if you only find out too late?'], ['secret', 'If information is worth money, how do you hide it?']],
  shower: [['wait', 'Why do queues get out of hand too?']],
  wait: [['shower', 'Why does fixing a delay make it worse?'], ['random', 'Can you tell random from regular?'], ['app', 'What if everyone picks the same line?'], ['stop', 'How long should you keep waiting for something better?'], ['cooperate', 'How do people ever get out of a trap like this?']],
  insure: [['cooperate', 'What makes people play fair?']],
};
