const MAX_TURNS = 3;
const MAX_HINTS = 2;
const MAX_CLARIFICATIONS = 1;

const UNDERSTANDING_LABELS = Object.freeze([
  'Demonstrated Understanding',
  'Developing',
  'Getting Started',
]);

const AI_STATUSES = Object.freeze([
  'correct',
  'partially_correct',
  'incorrect',
  'clarification_needed',
  'off_topic',
]);

const HINT_TYPES = Object.freeze(['none', 'hint_1', 'hint_2']);

const ACTIONS = Object.freeze([
  'GUIDE',
  'CLARIFY',
  'HINT_1',
  'HINT_2',
  'COMPLETE',
]);

const DIFFICULTIES = Object.freeze(['Beginner', 'Intermediate', 'Advanced']);

module.exports = {
  MAX_TURNS,
  MAX_HINTS,
  MAX_CLARIFICATIONS,
  UNDERSTANDING_LABELS,
  AI_STATUSES,
  HINT_TYPES,
  ACTIONS,
  DIFFICULTIES,
};
