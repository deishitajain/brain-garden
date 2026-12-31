// Short notes on single ideas, and the games page.
// Everything you play with is in digs/. `dig` says which question a note belongs to.
// Never change an id. People's saved progress refers to it.

const IDEAS = [
  {
    id: "nash",
    area: "strategy",
    dig: "cooperate",
    title: "Nash Equilibrium",
    hook: "What happens when your best move depends on what everyone else is doing?",
    body: "A Nash equilibrium is a situation where each player is choosing a strategy that makes sense given everyone else's strategy. No single player can improve their outcome by changing alone. The strange part is that an equilibrium can be stable even when everyone would prefer a different outcome.",
    takeaway: "Strategic decisions are interdependent: your move changes the best move for everyone else.",
    example: "Two competing cafés each choose whether to advertise heavily. The payoff for either café depends partly on the other’s choice. A Nash equilibrium is a pair of choices where neither café benefits by changing alone, given the other’s choice; the actual equilibrium depends on the payoffs."
  },
  {
    id: "kelly",
    area: "finance",
    dig: "bet",
    title: "Kelly Criterion",
    hook: "Why can being right more often still make you lose?",
    body: "The Kelly idea is about sizing bets when you have an edge. If your advantage is small, betting too much can cause a disastrous drawdown; betting too little wastes the edge. The deeper lesson is that having a good decision rule is not enough: the size of the decision matters.",
    takeaway: "Edge and exposure are different problems.",
    example: "Imagine a game where a fair coin pays you ₹2 for every ₹1 you bet on heads. The bet has a positive expected payoff, but betting everything still gives you a 50% chance of losing it all immediately. An advantage does not make an oversized bet safe."
  },
  {
    id: "fermi",
    area: "maths",
    title: "Fermi Estimation",
    hook: "How can you estimate something you have no data for?",
    body: "A Fermi estimate breaks a huge unknown into a few reasonable factors. Instead of asking 'How many piano tuners are in Chicago?' directly, estimate population, households per tuner, and how often a piano needs tuning. The answer will be rough, but the reasoning is inspectable.",
    takeaway: "A hard question can become easy when you decompose it into independent estimates.",
    example: "Suppose a campus has 4,000 students, half buy coffee on a given day, and each buys one cup. A rough estimate is 4,000 × ½ × 1 = 2,000 cups a day. These are assumed numbers, not measurements; changing them changes the answer."
  },
  {
    id: "searchfund",
    area: "finance",
    title: "Search Funds",
    hook: "What if you raised money before you even knew which company you wanted to buy?",
    body: "A search fund is a model in which an entrepreneur raises capital to search for a company to acquire, then operates it. Instead of starting a company from zero, the entrepreneur searches for an existing business and tries to grow it.",
    takeaway: "Entrepreneurship can mean finding and operating an existing system, not only inventing a new one.",
    example: "Imagine an aspiring entrepreneur raises money to search for a small profitable company. After finding one, they arrange an acquisition and take on an operating role. The funding and deal structure vary; finding a suitable company is not guaranteed."
  },
  {
    id: "networkeffects",
    area: "systems",
    dig: "app",
    title: "Network effects",
    hook: "Why does a product become more valuable as more people use it?",
    body: "A network effect happens when the value of a product to its users grows as more people join. A messaging app is more useful when your friends are there. More users can attract still more users, although crowding, spam and incompatible incentives can weaken the effect.",
    takeaway: "A product can grow more useful because of the relationships it enables, not only its features.",
    example: "A messaging app with one user is not very useful for messaging friends. As more of your friends join, it may become more useful to you. More users can also attract spam, so growth does not automatically improve every experience."
  },
  {
    id: "bankrun",
    area: "finance",
    dig: "rumour",
    title: "Bank runs",
    hook: "How can a healthy-looking bank get into trouble because everyone is worried?",
    body: "Banks typically hold only part of their deposits as immediately available cash. If many depositors try to withdraw at once, a bank may have to sell assets quickly or seek emergency funding. Even the expectation that others will withdraw can change an individual's decision.",
    takeaway: "When decisions depend on what others might do, expectations can change outcomes.",
    example: "Imagine depositors hear a rumour and many try to withdraw at once. A bank may struggle to turn longer-term assets into cash quickly, so the rush itself can intensify a liquidity problem. This is a simplified scenario, not a diagnosis of any particular bank."
  },
  {
    id: "cyberrisk",
    area: "systems",
    dig: "breakin",
    title: "Cyber risk",
    hook: "Why can the weakest link be a person rather than a line of code?",
    body: "An attacker may try to bypass a secure system by persuading someone to hand over access. Phishing, for example, exploits trust and attention. Good security therefore combines technical controls with thoughtful workflows and clear ways to verify requests.",
    takeaway: "A system is only as resilient as the interaction between its people, processes and technology.",
    example: "Imagine a message apparently from a colleague asks you to log in through a link immediately. Calling them using a number you already know is one way to check whether the request is real before acting."
  },
  {
    id: "adverse",
    area: "finance",
    dig: "insure",
    title: "Why insurance attracts the people who need it most",
    hook: "What if the people most eager to buy insurance are also the riskiest to insure?",
    body: "Adverse selection can happen when buyers know more about their risk than the seller. Higher-risk buyers may be more likely to purchase at a given price. Insurers use pricing, underwriting and pooling to manage the problem, though each has limits.",
    takeaway: "Unequal information can change who participates in a market.",
    example: "Suppose an insurer offers one fixed premium while customers know more about their personal risk than the insurer. Higher-risk customers may be more eager to buy; the insurer may then face higher average claims than expected. Actual insurance markets involve many other details."
  },
  {
    id: "opportunity",
    area: "maths",
    dig: "stop",
    title: "The hidden price of every choice",
    hook: "What does spending an hour on one thing really cost?",
    body: "Opportunity cost is the value of the best alternative you give up. An hour spent on a project may cost an hour of rest, study, or another project. The relevant alternative depends on your actual options, not every imaginable possibility.",
    takeaway: "A choice has a cost even when no money changes hands.",
    example: "Suppose you have one free hour and your best alternative to working on an app is taking a walk you value. If you choose the app, the opportunity cost is that walk, not every other activity you could imagine."
  },
  {
    id: "queues",
    area: "systems",
    dig: "wait",
    title: "Why waiting lines suddenly explode",
    hook: "Why can a small increase in demand create a huge wait?",
    body: "When a service is busy almost all the time, variability in arrivals and service times can cause queues to grow sharply. Adding a little spare capacity can absorb fluctuations. The exact relationship depends on the system and its assumptions.",
    takeaway: "Efficiency and resilience can pull in different directions.",
    example: "Imagine a coffee counter that can serve roughly 20 customers an hour. If an average of 19 arrive per hour, even short bursts or slower orders can create a queue. Real waiting times depend on arrival patterns and service-time variation."
  },
  {
    id: "principal",
    area: "strategy",
    dig: "insure",
    title: "When your agent has different incentives",
    hook: "What happens when someone makes decisions on your behalf?",
    body: "A principal-agent problem arises when one person delegates decisions to another and their interests or information differ. A manager, salesperson or adviser may face incentives that do not perfectly match the person relying on them. Contracts and monitoring can reduce, but not always eliminate, the gap.",
    takeaway: "The design of incentives changes how a system behaves.",
    example: "A sales adviser paid only on commission might prefer a more expensive product, while the customer wants the best fit. Disclosure and suitable incentives can help, although they do not automatically eliminate conflicts."
  },
  {
    id: "optionality",
    area: "strategy",
    dig: "stop",
    title: "The value of keeping a door open",
    hook: "Can an option be valuable even if you never use it?",
    body: "An option gives you the ability, without the obligation, to act later. Waiting for information or keeping a project reversible can be valuable under uncertainty. Flexibility has costs too, so keeping every door open is not always best.",
    takeaway: "Flexibility can be valuable when the future is uncertain.",
    example: "A startup might test an idea with a small prototype before committing a full budget. The test preserves the option to change direction, though it also costs time and money."
  },
  {
    id: "feedback",
    area: "systems",
    dig: "shower",
    title: "When a solution makes a problem worse",
    hook: "How can fixing one part of a system amplify the original problem?",
    body: "Feedback occurs when the effects of a process influence the process itself. Some feedback stabilises a system, while reinforcing feedback amplifies change. To understand a loop, ask what changes, how it feeds back, and whether there is a delay.",
    takeaway: "A system’s response can change the problem it was responding to.",
    example: "A delivery service gets busy, so deliveries arrive late. Customers call for updates, taking staff time away from processing orders and causing further delays. A callback system might interrupt that loop; other feedback can stabilise a system instead."
  },
  {
    id: "keyexchange",
    area: "maths",
    dig: "secret",
    title: "Agreeing a secret in public",
    hook: "How can two strangers share a secret when everyone can hear them?",
    body: "Each person keeps a private number and announces a result worked out from it. The sum is quick to do and very slow to undo. By combining their own private number with the other person's result, both arrive at the same secret, which was never said aloud. Many secure connections on the web begin this way.",
    takeaway: "A secret can rest on a sum that is easy to do and hard to undo.",
    example: "Mixing two paints takes a second, and separating them again is close to impossible. If you each add a private colour to the same public one, swap pots, then add your private colour again, you both end up with the same shade. Someone who saw only the swapped pots cannot easily make it."
  },
  {
    id: "expectations",
    area: "strategy",
    dig: "rumour",
    title: "When a prediction changes the outcome",
    hook: "A store says an item might sell out. What happens if everyone decides to buy it now?",
    body: "A self-fulfilling expectation is a prediction that influences behaviour in ways that help make the prediction come true. Think of demand, trust and feedback moving in a loop. A rumour does not guarantee an outcome: capacity, facts and other people’s reactions all matter.",
    takeaway: "Beliefs can be part of a system, not just predictions about it."
  },
  {
    id: "markets",
    area: "finance",
    dig: "rumour",
    title: "The price is also a signal",
    hook: "A company announces good news. Will its stock necessarily rise?",
    body: "Prices reflect trading decisions made under uncertainty. If investors were already expecting excellent results, merely good results may disappoint them. Prices do not perfectly reveal all information, and different investors interpret news differently.",
    takeaway: "An outcome depends on what people expected before the news arrived."
  },
  {
    id: "edge",
    area: "finance",
    dig: "bet",
    title: "Can a good bet still ruin you?",
    hook: "You have a small advantage in a repeated game. How much of your money should you risk on one round?",
    body: "Expected value describes an average outcome, but it does not tell the whole story about the path you may take. Large losses can end a repeated strategy before an advantage has time to play out. This is a simplified illustration, not a rule for real investments.",
    takeaway: "An edge and the size of your exposure are different questions."
  },
  {
    id: "drawdown",
    area: "maths",
    dig: "bet",
    title: "The strange arithmetic of losses",
    hook: "If something falls by 50%, what gain brings it back to its starting value?",
    body: "A percentage gain and an equal percentage loss are applied to different starting amounts. After a loss, a larger percentage gain is needed to recover. For example, 100 → 80 requires a 25% gain to return to 100.",
    takeaway: "The order and size of changes matter when the base keeps changing."
  },
  {
    id: "diversify",
    area: "finance",
    dig: "bet",
    title: "Why not put everything in your best idea?",
    hook: "If two investments tend to move differently, what can combining them do?",
    body: "Diversification spreads exposure across different sources of risk. If losses do not all occur together, the combined outcome can be less volatile. Correlations can change, and seemingly different investments can still fall together.",
    takeaway: "The relationship between risks can matter as much as each individual risk."
  },
  {
    id: "networkpath",
    area: "systems",
    dig: "app",
    title: "Why does an empty marketplace feel useless?",
    hook: "You join a new marketplace but there are no buyers. What would help most?",
    body: "A network effect occurs when the product becomes more valuable to a user as other users join or participate. Some are direct, like friends on a messaging app; others connect groups, like buyers and sellers. More users can also create spam or crowding.",
    takeaway: "A product’s value can come from the relationships around it."
  },
  {
    id: "switching",
    area: "strategy",
    dig: "app",
    title: "The hidden cost of leaving",
    hook: "A competing app has better features. Why might you keep using the old one?",
    body: "Switching costs are the time, money, effort or risk involved in changing products. They can exist without a contract or lock-in. A product can earn loyalty by being useful, while high switching costs can also make a poor product hard to leave.",
    takeaway: "A choice depends on the cost of changing, not just the appeal of the destination."
  },
  {
    id: "platformrules",
    area: "strategy",
    dig: "app",
    title: "A marketplace is also a rulebook",
    hook: "A marketplace wants more trustworthy sellers. Which change could help?",
    body: "Platforms decide how participants find one another, what is rewarded, and how disputes are handled. Those rules can affect trust and participation. A useful rule for one group can impose costs on another, so design involves trade-offs.",
    takeaway: "Designing a marketplace means designing interactions and incentives."
  },
  {
    id: "phishingpath",
    area: "systems",
    dig: "breakin",
    title: "The message that looks completely normal",
    hook: "An urgent message appears to come from someone you know and asks you to sign in. What is a useful first step?",
    body: "Phishing tries to persuade someone to reveal information or take an action by impersonating a trusted person or service. Technical safeguards help, but clear verification steps and supportive processes matter too.",
    takeaway: "Security often depends on how people decide whom to trust."
  },
  {
    id: "layers",
    area: "systems",
    dig: "breakin",
    title: "Why security has layers",
    hook: "If a password is stolen, which additional step can reduce the chance of account takeover?",
    body: "Defence in depth means combining controls so that one failure does not immediately defeat the whole system. Authentication, access limits, monitoring and recovery can complement one another; none is a perfect guarantee.",
    takeaway: "Resilience comes from how safeguards work together."
  },
  {
    id: "recovery",
    area: "systems",
    dig: "breakin",
    title: "The system that expects to fail",
    hook: "Which plan is more resilient when a service fails?",
    body: "Resilience includes detecting a problem, containing it, recovering and learning from it. A backup that cannot be restored is not much help, so recovery procedures need to be tested. The right design depends on the service and its risks.",
    takeaway: "A robust system plans for both prevention and recovery."
  },
  {
    id: "chance",
    area: "maths",
    dig: "random",
    title: "Being random",
    hook: "Can you be random on purpose?",
    body: "People asked to act randomly fall into patterns. They switch too often, avoid long streaks and repeat little rhythms, and a simple program can learn those habits in a few dozen presses. Real randomness is lumpier than it feels.",
    takeaway: "Real chance has streaks and clumps. People smooth them out, and that gives them away."
  }
];

const GAMES = [
  {
    id: "krillion",
    name: "Krillion",
    about: "Associations, categories and unexpected valid answers.",
    url: "https://krillion.io/"
  },
  {
    id: "grid",
    name: "Immaculate Grid",
    about: "Connect sports knowledge across two dimensions.",
    url: "https://www.immaculategrids.com/"
  },
  {
    id: "connections",
    name: "Connections",
    about: "Find the hidden relationship between four groups of words.",
    url: "https://www.nytimes.com/games/connections"
  },
  {
    id: "fermi",
    name: "Fermi",
    about: "Estimate things you cannot directly calculate.",
    url: "https://fermi.gg/"
  },
  {
    id: "nerdle",
    name: "Nerdle",
    about: "Solve equations through constraint and deduction.",
    url: "https://nerdlegame.com/"
  },
  {
    id: "nonogram",
    name: "Nonograms",
    about: "Reveal an image using numerical constraints.",
    url: "https://www.nonogramonline.org/"
  },
  {
    id: "semantle",
    name: "Semantle",
    about: "Find a hidden word by semantic proximity.",
    url: "https://semantle.com/"
  },
  {
    id: "globle",
    name: "Globle",
    about: "Use distance and spatial intuition to find a country.",
    url: "https://globle-game.com/game"
  },
  {
    id: "worldle",
    name: "Worldle",
    about: "Recognize countries from their silhouettes.",
    url: "https://worldle.com/"
  },
  {
    id: "framed",
    name: "Framed",
    about: "Identify a movie from stills.",
    url: "https://framed.wtf/"
  },
  {
    id: "minesweeper",
    name: "Minesweeper",
    about: "Probability, constraints and local deduction.",
    url: "https://minesweeper.online/"
  },
  {
    id: "2048",
    name: "2048",
    about: "Planning, spatial reasoning and compounding.",
    url: "https://2048.org/"
  },
  {
    id: "chess",
    name: "Chess puzzles",
    about: "Calculate tactics and recognize patterns.",
    url: "https://lichess.org/training"
  },
  {
    id: "sudoku",
    name: "Sudoku",
    about: "Constraint satisfaction and clean deduction.",
    url: "https://sudoku.com/"
  },
  {
    id: "flow",
    name: "Flow Free",
    about: "Route every colour without crossing paths.",
    url: "https://www.flowfree.com/"
  }
];
