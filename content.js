// Everything Brain Garden says lives in this file.
// ideas: single cards. paths: questions that lead into each other. games: links on the Play page. The digs are in holes.js.
// "area" decides the colour of the plant: finance, strategy, maths or systems.
// Never change an id. People's saved gardens refer to it.

const IDEAS = [
  {
    id: "nash",
    area: "strategy",
    title: "Nash Equilibrium",
    hook: "What happens when your best move depends on what everyone else is doing?",
    body: "A Nash equilibrium is a situation where each player is choosing a strategy that makes sense given everyone else's strategy. No single player can improve their outcome by changing alone. The strange part is that an equilibrium can be stable even when everyone would prefer a different outcome.",
    takeaway: "Strategic decisions are interdependent: your move changes the best move for everyone else.",
    example: "Two competing cafés each choose whether to advertise heavily. The payoff for either café depends partly on the other’s choice. A Nash equilibrium is a pair of choices where neither café benefits by changing alone, given the other’s choice; the actual equilibrium depends on the payoffs.",
    next: "principal",
    door: "How do incentives shape decisions between people?"
  },
  {
    id: "kelly",
    area: "finance",
    title: "Kelly Criterion",
    hook: "Why can being right more often still make you lose?",
    body: "The Kelly idea is about sizing bets when you have an edge. If your advantage is small, betting too much can cause a disastrous drawdown; betting too little wastes the edge. The deeper lesson is that having a good decision rule is not enough: the size of the decision matters.",
    takeaway: "Edge and exposure are different problems.",
    example: "Imagine a game where a fair coin pays you ₹2 for every ₹1 you bet on heads. The bet has a positive expected payoff, but betting everything still gives you a 50% chance of losing it all immediately. An advantage does not make an oversized bet safe.",
    next: "opportunity",
    door: "What is the hidden cost of choosing one option over another?"
  },
  {
    id: "fermi",
    area: "maths",
    title: "Fermi Estimation",
    hook: "How can you estimate something you have no data for?",
    body: "A Fermi estimate breaks a huge unknown into a few reasonable factors. Instead of asking 'How many piano tuners are in Chicago?' directly, estimate population, households per tuner, and how often a piano needs tuning. The answer will be rough, but the reasoning is inspectable.",
    takeaway: "A hard question can become easy when you decompose it into independent estimates.",
    example: "Suppose a campus has 4,000 students, half buy coffee on a given day, and each buys one cup. A rough estimate is 4,000 × ½ × 1 = 2,000 cups a day. These are assumed numbers, not measurements; changing them changes the answer.",
    next: "queues",
    door: "What happens when all those students arrive at once?"
  },
  {
    id: "searchfund",
    area: "finance",
    title: "Search Funds",
    hook: "What if you raised money before you even knew which company you wanted to buy?",
    body: "A search fund is a model in which an entrepreneur raises capital to search for a company to acquire, then operates it. Instead of starting a company from zero, the entrepreneur searches for an existing business and tries to grow it.",
    takeaway: "Entrepreneurship can mean finding and operating an existing system, not only inventing a new one.",
    example: "Imagine an aspiring entrepreneur raises money to search for a small profitable company. After finding one, they arrange an acquisition and take on an operating role. The funding and deal structure vary; finding a suitable company is not guaranteed.",
    next: "principal",
    door: "What happens when the people funding a decision have different incentives?"
  },
  {
    id: "networkeffects",
    area: "systems",
    title: "Network effects",
    hook: "Why does a product become more valuable as more people use it?",
    body: "A network effect happens when the value of a product to its users grows as more people join. A messaging app is more useful when your friends are there. More users can attract still more users, although crowding, spam and incompatible incentives can weaken the effect.",
    takeaway: "A product can grow more useful because of the relationships it enables, not only its features.",
    example: "A messaging app with one user is not very useful for messaging friends. As more of your friends join, it may become more useful to you. More users can also attract spam, so growth does not automatically improve every experience.",
    next: "principal",
    door: "What changes when a platform designs the incentives?"
  },
  {
    id: "bankrun",
    area: "finance",
    title: "Bank runs",
    hook: "How can a healthy-looking bank get into trouble because everyone is worried?",
    body: "Banks typically hold only part of their deposits as immediately available cash. If many depositors try to withdraw at once, a bank may have to sell assets quickly or seek emergency funding. Even the expectation that others will withdraw can change an individual's decision.",
    takeaway: "When decisions depend on what others might do, expectations can change outcomes.",
    example: "Imagine depositors hear a rumour and many try to withdraw at once. A bank may struggle to turn longer-term assets into cash quickly, so the rush itself can intensify a liquidity problem. This is a simplified scenario, not a diagnosis of any particular bank.",
    next: "adverse",
    door: "How can unequal information change a financial market?"
  },
  {
    id: "cyberrisk",
    area: "systems",
    title: "Cyber risk",
    hook: "Why can the weakest link be a person rather than a line of code?",
    body: "An attacker may try to bypass a secure system by persuading someone to hand over access. Phishing, for example, exploits trust and attention. Good security therefore combines technical controls with thoughtful workflows and clear ways to verify requests.",
    takeaway: "A system is only as resilient as the interaction between its people, processes and technology.",
    example: "Imagine a message apparently from a colleague asks you to log in through a link immediately. Calling them using a number you already know is one way to check whether the request is real before acting.",
    next: "queues",
    door: "What other weak points can appear when a system gets busy?"
  },
  {
    id: "adverse",
    area: "finance",
    title: "Why insurance attracts the people who need it most",
    hook: "What if the people most eager to buy insurance are also the riskiest to insure?",
    body: "Adverse selection can happen when buyers know more about their risk than the seller. Higher-risk buyers may be more likely to purchase at a given price. Insurers use pricing, underwriting and pooling to manage the problem, though each has limits.",
    takeaway: "Unequal information can change who participates in a market.",
    example: "Suppose an insurer offers one fixed premium while customers know more about their personal risk than the insurer. Higher-risk customers may be more eager to buy; the insurer may then face higher average claims than expected. Actual insurance markets involve many other details.",
    next: "principal",
    door: "What happens when two parties have different information and incentives?"
  },
  {
    id: "opportunity",
    area: "maths",
    title: "The hidden price of every choice",
    hook: "What does spending an hour on one thing really cost?",
    body: "Opportunity cost is the value of the best alternative you give up. An hour spent on a project may cost an hour of rest, study, or another project. The relevant alternative depends on your actual options, not every imaginable possibility.",
    takeaway: "A choice has a cost even when no money changes hands.",
    example: "Suppose you have one free hour and your best alternative to working on an app is taking a walk you value. If you choose the app, the opportunity cost is that walk, not every other activity you could imagine.",
    next: "optionality",
    door: "When might keeping your options open be valuable?"
  },
  {
    id: "queues",
    area: "systems",
    title: "Why waiting lines suddenly explode",
    hook: "Why can a small increase in demand create a huge wait?",
    body: "When a service is busy almost all the time, variability in arrivals and service times can cause queues to grow sharply. Adding a little spare capacity can absorb fluctuations. The exact relationship depends on the system and its assumptions.",
    takeaway: "Efficiency and resilience can pull in different directions.",
    example: "Imagine a coffee counter that can serve roughly 20 customers an hour. If an average of 19 arrive per hour, even short bursts or slower orders can create a queue. Real waiting times depend on arrival patterns and service-time variation.",
    next: "feedback",
    door: "Can the queue itself change how people behave?"
  },
  {
    id: "principal",
    area: "strategy",
    title: "When your agent has different incentives",
    hook: "What happens when someone makes decisions on your behalf?",
    body: "A principal-agent problem arises when one person delegates decisions to another and their interests or information differ. A manager, salesperson or adviser may face incentives that do not perfectly match the person relying on them. Contracts and monitoring can reduce, but not always eliminate, the gap.",
    takeaway: "The design of incentives changes how a system behaves.",
    example: "A sales adviser paid only on commission might prefer a more expensive product, while the customer wants the best fit. Disclosure and suitable incentives can help, although they do not automatically eliminate conflicts.",
    next: "adverse",
    door: "What if the two sides also know different things?"
  },
  {
    id: "optionality",
    area: "strategy",
    title: "The value of keeping a door open",
    hook: "Can an option be valuable even if you never use it?",
    body: "An option gives you the ability, without the obligation, to act later. Waiting for information or keeping a project reversible can be valuable under uncertainty. Flexibility has costs too, so keeping every door open is not always best.",
    takeaway: "Flexibility can be valuable when the future is uncertain.",
    example: "A startup might test an idea with a small prototype before committing a full budget. The test preserves the option to change direction, though it also costs time and money.",
    next: "opportunity",
    door: "What are you giving up while keeping that option open?"
  },
  {
    id: "feedback",
    area: "systems",
    title: "When a solution makes a problem worse",
    hook: "How can fixing one part of a system amplify the original problem?",
    body: "Feedback occurs when the effects of a process influence the process itself. Some feedback stabilises a system, while reinforcing feedback amplifies change. To understand a loop, ask what changes, how it feeds back, and whether there is a delay.",
    takeaway: "A system’s response can change the problem it was responding to.",
    example: "A delivery service gets busy, so deliveries arrive late. Customers call for updates, taking staff time away from processing orders and causing further delays. A callback system might interrupt that loop; other feedback can stabilise a system instead.",
    next: "queues",
    door: "Why do waiting times grow so quickly near full capacity?"
  },
  {
    id: "keyexchange",
    area: "maths",
    title: "Agreeing a secret in public",
    hook: "How can two strangers share a secret when everyone can hear them?",
    body: "Each person keeps a private number and announces a result worked out from it. The sum is quick to do and very slow to undo. By combining their own private number with the other person's result, both arrive at the same secret, which was never said aloud. Many secure connections on the web begin this way.",
    takeaway: "A secret can rest on a sum that is easy to do and hard to undo.",
    example: "Mixing two paints takes a second, and separating them again is close to impossible. If you each add a private colour to the same public one, swap pots, then add your private colour again, you both end up with the same shade. Someone who saw only the swapped pots cannot easily make it.",
    next: "cyberrisk",
    door: "If the maths is that strong, how do people still get in?"
  }
];

const PATHS = [
  {
    id: "original",
    title: "Could a rumour bring down a bank?",
    about: "A story about trust, expectations and what happens when everyone moves at once.",
    steps: [
      {
        id: "bankrun",
        area: "finance",
        title: "Could a rumour bring down a bank?",
        question: "You hear a rumour that your bank is in trouble. People are lining up to withdraw. What would you do?",
        choices: [
          "Withdraw, just in case",
          "Wait and find out more"
        ],
        responses: [
          "That may be sensible for you. But if enough people do the same, the bank can face a cash shortage.",
          "Waiting avoids adding to the rush. But the decision feels different if you expect everyone else to withdraw."
        ],
        idea: "Banks usually keep only a portion of deposits immediately available; much of the rest is lent or invested. If withdrawals surge, even a bank whose assets are valuable over time can struggle to produce cash quickly. Rumours are not the only cause of bank runs, but fear can accelerate one.",
        takeaway: "A belief about other people’s behaviour can help produce the outcome people fear.",
        door: "Why do people buy more when they hear something might run out?",
        link: "The same feedback loop can turn a shortage warning into a rush."
      },
      {
        id: "expectations",
        area: "strategy",
        title: "When a prediction changes the outcome",
        question: "A store says an item might sell out. What happens if everyone decides to buy it now?",
        choices: [
          "Demand could spike",
          "Nothing necessarily changes"
        ],
        responses: [
          "Exactly: a warning can change behaviour, and the change in behaviour can contribute to a shortage.",
          "That can be true too. The prediction only becomes self-fulfilling if enough people act on it and supply cannot respond quickly."
        ],
        idea: "A self-fulfilling expectation is a prediction that influences behaviour in ways that help make the prediction come true. Think of demand, trust and feedback moving in a loop. A rumour does not guarantee an outcome: capacity, facts and other people’s reactions all matter.",
        takeaway: "Beliefs can be part of a system, not just predictions about it.",
        door: "What happens when expectations become prices?",
        link: "In markets, beliefs influence decisions, and decisions influence prices."
      },
      {
        id: "markets",
        area: "finance",
        title: "The price is also a signal",
        question: "A company announces good news. Will its stock necessarily rise?",
        choices: [
          "Yes, good news means higher prices",
          "Not necessarily"
        ],
        responses: [
          "It could rise, but investors may already have expected even better news.",
          "Right. What matters is how the news compares with expectations, along with many other influences."
        ],
        idea: "Prices reflect trading decisions made under uncertainty. If investors were already expecting excellent results, merely good results may disappoint them. Prices do not perfectly reveal all information, and different investors interpret news differently.",
        takeaway: "An outcome depends on what people expected before the news arrived.",
        door: "What if your best move depends on everyone else’s move?",
        link: "Markets are one place where decisions interact. Game theory gives that interaction a name."
      },
      {
        id: "nash",
        area: "strategy",
        title: "The game inside the decision",
        question: "Two competing companies are deciding whether to advertise heavily. What should one company consider?",
        choices: [
          "Only its own advertising budget",
          "What its competitor is likely to do"
        ],
        responses: [
          "Its own costs matter, but the effect of its choice also depends on its competitor’s decision.",
          "Yes. Its best response may change depending on what the other company does."
        ],
        idea: "In game theory, a Nash equilibrium is a set of strategies where no player can improve their outcome by changing their own strategy alone, while everyone else’s strategy stays fixed. That does not imply the outcome is best for everyone, or that every situation has an easy, unique equilibrium.",
        takeaway: "Sometimes a decision only makes sense when you account for other people’s decisions."
      }
    ]
  },
  {
    id: "risk",
    title: "When being right isn’t enough",
    about: "A path through uncertainty, exposure and staying in the game.",
    steps: [
      {
        id: "edge",
        area: "finance",
        title: "Can a good bet still ruin you?",
        question: "You have a small advantage in a repeated game. How much of your money should you risk on one round?",
        choices: [
          "Nearly all of it",
          "A small enough amount to stay in the game"
        ],
        responses: [
          "A favourable average does not prevent a single loss from wiping you out.",
          "Exactly. The size of a decision matters as well as whether it has a positive expected payoff."
        ],
        idea: "Expected value describes an average outcome, but it does not tell the whole story about the path you may take. Large losses can end a repeated strategy before an advantage has time to play out. This is a simplified illustration, not a rule for real investments.",
        takeaway: "An edge and the size of your exposure are different questions.",
        door: "Why is recovering from a loss harder than it looks?",
        link: "A big loss changes the base on which future gains are earned."
      },
      {
        id: "drawdown",
        area: "maths",
        title: "The strange arithmetic of losses",
        question: "If something falls by 50%, what gain brings it back to its starting value?",
        choices: [
          "50%",
          "100%"
        ],
        responses: [
          "A 50% gain on half the original amount gets you only three quarters of the way back.",
          "Right. A fall from 100 to 50 needs a gain of 50 on a base of 50: that is 100%."
        ],
        idea: "A percentage gain and an equal percentage loss are applied to different starting amounts. After a loss, a larger percentage gain is needed to recover. For example, 100 → 80 requires a 25% gain to return to 100.",
        takeaway: "The order and size of changes matter when the base keeps changing.",
        door: "Could spreading your bets reduce the damage?",
        link: "The relationship between risks matters when you combine them."
      },
      {
        id: "diversify",
        area: "finance",
        title: "Why not put everything in your best idea?",
        question: "If two investments tend to move differently, what can combining them do?",
        choices: [
          "It can reduce some fluctuations",
          "It guarantees a profit"
        ],
        responses: [
          "It can reduce some portfolio fluctuations, though it cannot remove all risk.",
          "Diversification cannot guarantee returns or prevent losses."
        ],
        idea: "Diversification spreads exposure across different sources of risk. If losses do not all occur together, the combined outcome can be less volatile. Correlations can change, and seemingly different investments can still fall together.",
        takeaway: "The relationship between risks can matter as much as each individual risk."
      }
    ]
  },
  {
    id: "platform",
    title: "Why do some products become impossible to leave?",
    about: "A path through networks, switching costs and product strategy.",
    steps: [
      {
        id: "networkpath",
        area: "systems",
        title: "Why does an empty marketplace feel useless?",
        question: "You join a new marketplace but there are no buyers. What would help most?",
        choices: [
          "More buyers",
          "A more colourful logo"
        ],
        responses: [
          "More buyers make the marketplace useful to sellers; sellers can in turn attract buyers.",
          "Design helps, but a marketplace also needs enough participants to make useful exchanges possible."
        ],
        idea: "A network effect occurs when the product becomes more valuable to a user as other users join or participate. Some are direct, like friends on a messaging app; others connect groups, like buyers and sellers. More users can also create spam or crowding.",
        takeaway: "A product’s value can come from the relationships around it.",
        door: "If a better alternative appears, why might you stay?",
        link: "Value from a network is only one reason moving can be difficult."
      },
      {
        id: "switching",
        area: "strategy",
        title: "The hidden cost of leaving",
        question: "A competing app has better features. Why might you keep using the old one?",
        choices: [
          "Moving your data and habits takes effort",
          "Better features always win"
        ],
        responses: [
          "Exactly. Learning a new workflow, moving data and bringing other people along can all create switching costs.",
          "Features matter, but migration, habits and the people you work with can change the decision."
        ],
        idea: "Switching costs are the time, money, effort or risk involved in changing products. They can exist without a contract or lock-in. A product can earn loyalty by being useful, while high switching costs can also make a poor product hard to leave.",
        takeaway: "A choice depends on the cost of changing, not just the appeal of the destination.",
        door: "What happens when the platform decides the rules?",
        link: "A platform’s design can change the incentives of the people using it."
      },
      {
        id: "platformrules",
        area: "strategy",
        title: "A marketplace is also a rulebook",
        question: "A marketplace wants more trustworthy sellers. Which change could help?",
        choices: [
          "Reward reliable delivery and resolve disputes",
          "Only make the homepage brighter"
        ],
        responses: [
          "Rules, incentives and dispute resolution can help, though each choice has trade-offs.",
          "A clearer design may help, but it does not by itself change incentives for reliable behaviour."
        ],
        idea: "Platforms decide how participants find one another, what is rewarded, and how disputes are handled. Those rules can affect trust and participation. A useful rule for one group can impose costs on another, so design involves trade-offs.",
        takeaway: "Designing a marketplace means designing interactions and incentives."
      }
    ]
  },
  {
    id: "security",
    title: "How a secure system can still be fooled",
    about: "A path through trust, verification and resilience.",
    steps: [
      {
        id: "phishingpath",
        area: "systems",
        title: "The message that looks completely normal",
        question: "An urgent message appears to come from someone you know and asks you to sign in. What is a useful first step?",
        choices: [
          "Use a known independent channel to verify",
          "Click immediately to avoid trouble"
        ],
        responses: [
          "Checking through a known channel can help reveal impersonation before you act.",
          "Urgency can be part of the manipulation. Pause and verify using a channel you already trust."
        ],
        idea: "Phishing tries to persuade someone to reveal information or take an action by impersonating a trusted person or service. Technical safeguards help, but clear verification steps and supportive processes matter too.",
        takeaway: "Security often depends on how people decide whom to trust.",
        door: "What if one password is not the whole defence?",
        link: "Layers can reduce the damage when one control fails."
      },
      {
        id: "layers",
        area: "systems",
        title: "Why security has layers",
        question: "If a password is stolen, which additional step can reduce the chance of account takeover?",
        choices: [
          "A second authentication factor",
          "Using the same password elsewhere"
        ],
        responses: [
          "A second factor can help. Phishing-resistant methods offer stronger protection against some attacks.",
          "Reusing passwords makes compromise across accounts more likely."
        ],
        idea: "Defence in depth means combining controls so that one failure does not immediately defeat the whole system. Authentication, access limits, monitoring and recovery can complement one another; none is a perfect guarantee.",
        takeaway: "Resilience comes from how safeguards work together.",
        door: "What happens after something goes wrong anyway?",
        link: "A resilient system also needs a way to notice and recover."
      },
      {
        id: "recovery",
        area: "systems",
        title: "The system that expects to fail",
        question: "Which plan is more resilient when a service fails?",
        choices: [
          "Detect the failure and practise recovery",
          "Assume it will never fail"
        ],
        responses: [
          "Detection, backups and tested recovery help limit harm and restore service.",
          "Prevention matters, but planning for failure reduces dependence on perfect prevention."
        ],
        idea: "Resilience includes detecting a problem, containing it, recovering and learning from it. A backup that cannot be restored is not much help, so recovery procedures need to be tested. The right design depends on the service and its risks.",
        takeaway: "A robust system plans for both prevention and recovery."
      }
    ]
  }
];

const GAMES = [
  {
    id: "krillion",
    name: "Krillion",
    group: "Words",
    about: "Associations, categories and unexpected valid answers.",
    url: "https://krillion.io/"
  },
  {
    id: "grid",
    name: "Immaculate Grid",
    group: "Places and films",
    about: "Connect sports knowledge across two dimensions.",
    url: "https://www.immaculategrids.com/"
  },
  {
    id: "connections",
    name: "Connections",
    group: "Words",
    about: "Find the hidden relationship between four groups of words.",
    url: "https://www.nytimes.com/games/connections"
  },
  {
    id: "fermi",
    name: "Fermi",
    group: "Numbers",
    about: "Estimate things you cannot directly calculate.",
    url: "https://fermi.gg/"
  },
  {
    id: "nerdle",
    name: "Nerdle",
    group: "Numbers",
    about: "Solve equations through constraint and deduction.",
    url: "https://nerdlegame.com/"
  },
  {
    id: "nonogram",
    name: "Nonograms",
    group: "Logic",
    about: "Reveal an image using numerical constraints.",
    url: "https://www.nonogramonline.org/"
  },
  {
    id: "semantle",
    name: "Semantle",
    group: "Words",
    about: "Find a hidden word by semantic proximity.",
    url: "https://semantle.com/"
  },
  {
    id: "globle",
    name: "Globle",
    group: "Places and films",
    about: "Use distance and spatial intuition to find a country.",
    url: "https://globle-game.com/game"
  },
  {
    id: "worldle",
    name: "Worldle",
    group: "Places and films",
    about: "Recognize countries from their silhouettes.",
    url: "https://worldle.com/"
  },
  {
    id: "framed",
    name: "Framed",
    group: "Places and films",
    about: "Identify a movie from stills.",
    url: "https://framed.wtf/"
  },
  {
    id: "minesweeper",
    name: "Minesweeper",
    group: "Logic",
    about: "Probability, constraints and local deduction.",
    url: "https://minesweeper.online/"
  },
  {
    id: "2048",
    name: "2048",
    group: "Numbers",
    about: "Planning, spatial reasoning and compounding.",
    url: "https://2048.org/"
  },
  {
    id: "chess",
    name: "Chess puzzles",
    group: "Logic",
    about: "Calculate tactics and recognize patterns.",
    url: "https://lichess.org/training"
  },
  {
    id: "sudoku",
    name: "Sudoku",
    group: "Logic",
    about: "Constraint satisfaction and clean deduction.",
    url: "https://sudoku.com/"
  },
  {
    id: "flow",
    name: "Flow Free",
    group: "Logic",
    about: "Route every colour without crossing paths.",
    url: "https://www.flowfree.com/"
  }
];
