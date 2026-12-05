const BINARY_SEARCH_REFERENCE_SOLUTION = `Initial:
low = 0, high = 8

Iteration 1:
mid = floor((0 + 8) / 2) = 4
array[4] = 23
31 is greater than 23, so search the right half: update low = 5 (high stays 8).

Iteration 2:
mid = floor((5 + 8) / 2) = 6
array[6] = 38
31 is smaller than 38, so search the left half: update high = 5 (low stays 5).

Iteration 3:
mid = floor((5 + 5) / 2) = 5
array[5] = 31
Target found!

Final index = 5.
Middle elements inspected = 3 (indices 4, 6, and 5).`;

const PROBLEMS = [
  {
    id: 'cs-binary-search-target',
    topic: 'Computer Science',
    difficulty: 'Intermediate',
    title: 'Binary Search — Find the Target',
    learningObjective:
      'The learner should be able to explain Binary Search on a sorted array, trace the search boundaries, and identify the position of a target element.',
    array: [3, 8, 12, 17, 23, 31, 38, 42, 56],
    target: 31,
    prompt: 'Explain how Binary Search locates the target.',
    requiredSteps: [
      'Initial values of low and high.',
      'The mid index and corresponding array element in every iteration.',
      'How low or high changes after each comparison.',
      'The final index at which the target is found.',
      'The number of middle elements inspected.',
    ],
    keyConcept:
      'Binary Search boundary tracing (low, high, mid) on a sorted array',
    referenceSolution: BINARY_SEARCH_REFERENCE_SOLUTION,
    extensionNextStep:
      'Trace Binary Search on the same sorted array [3, 8, 12, 17, 23, 31, 38, 42, 56] when the target is absent (for example, target = 25), and explain how low > high signals termination.',
  },
  {
    id: 'cs-recursion-base',
    topic: 'Computer Science',
    difficulty: 'Beginner',
    title: 'Why Recursion Needs a Base Case',
    prompt:
      'Suppose you write a recursive function countdown(n) that prints n and calls countdown(n - 1), without any if-statement to stop it. What happens when you call countdown(5), and why does a recursive function fundamentally require a base case?',
    keyConcept: 'Base case termination and call stack frames',
  },
  {
    id: 'cs-async-event-loop',
    topic: 'Computer Science',
    difficulty: 'Advanced',
    title: 'JavaScript Event Loop & Microtasks',
    prompt:
      'In JavaScript, if you schedule a setTimeout(fn, 0) and then immediately resolve a Promise.resolve().then(fn2), which callback runs first and why?',
    keyConcept: 'Call stack, microtask queue priority over macrotask/callback queue',
  },
  {
    id: 'physics-newton-third',
    topic: 'Physics',
    difficulty: 'Beginner',
    title: 'Newton’s Third Law & Moving Objects',
    prompt:
      'If a horse pulls a cart forward and, by Newton’s Third Law, the cart pulls the horse backward with an equal and opposite force, why doesn’t the system stay motionless?',
    keyConcept:
      'Action-reaction pairs act on different objects; net force on a single object determines its acceleration',
  },
  {
    id: 'physics-buoyancy',
    topic: 'Physics',
    difficulty: 'Intermediate',
    title: 'Why Steel Ships Float',
    prompt:
      'A solid block of steel sinks in water, yet a huge ship made of steel floats. Explain the physical principle that allows the steel ship to stay afloat.',
    keyConcept:
      'Average density vs water density and Archimedes’ principle (displaced water weight)',
  },
  {
    id: 'math-conditional-prob',
    topic: 'Mathematics',
    difficulty: 'Intermediate',
    title: 'False Positives & Base Rate',
    prompt:
      'A medical test for a rare disease affecting 1 in 1,000 people is 99% accurate (1% false positive rate, 0% false negative rate). If a randomly chosen person tests positive, why is their actual chance of having the disease much less than 99%?',
    keyConcept: 'Bayes’ theorem and base-rate neglect',
  },
  {
    id: 'math-derivative-zero',
    topic: 'Mathematics',
    difficulty: 'Beginner',
    title: 'Zero Derivative vs. Local Extremum',
    prompt:
      "If a smooth function f(x) has f'(c) = 0 at some point x = c, does that guarantee f(c) is a local maximum or minimum? Explain with reasoning or an example.",
    keyConcept: 'Critical points vs inflection points (e.g., f(x) = x^3 at x = 0)',
  },
  {
    id: 'bio-antibiotic-resistance',
    topic: 'Biology',
    difficulty: 'Beginner',
    title: 'How Antibiotic Resistance Evolves',
    prompt:
      'A patient stops taking antibiotics halfway through their prescription because they feel better, and later the infection returns and no longer responds to that antibiotic. Did the individual bacteria "learn" to resist the drug, or did something else happen?',
    keyConcept:
      'Natural selection on pre-existing variation rather than individual adaptation',
  },
  {
    id: 'econ-opportunity-cost',
    topic: 'Economics',
    difficulty: 'Beginner',
    title: 'Sunk Cost vs. Opportunity Cost',
    prompt:
      'You bought a non-refundable $50 concert ticket, but on the night of the concert you have a bad flu and would rather stay home in bed. Should the $50 you already spent factor into your decision to go? Why or why not?',
    keyConcept:
      'Sunk cost fallacy — past unrecoverable costs should not affect marginal future decisions',
  },
];

function pickProblem({ topic, difficulty, problemId } = {}) {
  if (problemId) {
    const found = PROBLEMS.find((p) => p.id === problemId);
    if (found) return found;
  }

  let pool = PROBLEMS;
  if (topic && topic !== 'Any') {
    const byTopic = pool.filter(
      (p) => p.topic.toLowerCase() === topic.toLowerCase()
    );
    if (byTopic.length > 0) pool = byTopic;
  }
  if (difficulty && difficulty !== 'Any') {
    const byDiff = pool.filter(
      (p) => p.difficulty.toLowerCase() === difficulty.toLowerCase()
    );
    if (byDiff.length > 0) pool = byDiff;
  }

  return pool[0];
}

function getReferenceSolutionForProblem(problemId) {
  const found = PROBLEMS.find((p) => p.id === problemId);
  return found?.referenceSolution || null;
}

module.exports = {
  PROBLEMS,
  BINARY_SEARCH_REFERENCE_SOLUTION,
  pickProblem,
  getReferenceSolutionForProblem,
};
