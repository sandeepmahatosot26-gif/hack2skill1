const { z } = require('zod');
const {
  MAX_TURNS,
  MAX_HINTS,
  MAX_CLARIFICATIONS,
  AI_STATUSES,
  HINT_TYPES,
  UNDERSTANDING_LABELS,
} = require('../config/constants');
const { getReferenceSolutionForProblem } = require('../data/problems');

const geminiResponseZodSchema = z.object({
  status: z.enum(AI_STATUSES),
  misconceptions: z.array(z.string()).default([]),
  missing_steps: z.array(z.string()).default([]),
  hint_type: z.enum(HINT_TYPES).default('none'),
  tutor_message: z
    .string()
    .trim()
    .min(1, 'AI tutor_message must be a non-empty string.'),
  clarifying_question: z.string().nullable().optional(),
  hint: z.string().nullable().optional(),
  solution_required: z.boolean().default(false),
  understanding_level: z.string().nullable().optional(),
  understanding_reason: z.string().nullable().optional(),
  next_step: z.union([z.string(), z.array(z.string())]).nullable().optional(),
});

function validateGeminiSchema(rawAi) {
  const parsed = geminiResponseZodSchema.safeParse(rawAi);
  if (!parsed.success) {
    const err = new Error(
      `AI response failed strict schema validation: ${parsed.error.issues[0]?.message || 'Invalid structure'}`
    );
    err.statusCode = 502;
    err.code = 'AI_RESPONSE_INVALID';
    throw err;
  }
  return parsed.data;
}

function computeUnderstandingLabel({ isCorrect, hintsUsed = 0, solutionRevealed = false }) {
  if (solutionRevealed || !isCorrect) {
    return 'Getting Started';
  }
  return hintsUsed === 0 ? 'Demonstrated Understanding' : 'Developing';
}

function normalizeLabel(label, fallback = 'Getting Started') {
  if (typeof label === 'string') {
    const trimmed = label.trim();
    const match = UNDERSTANDING_LABELS.find(
      (l) => l.toLowerCase() === trimmed.toLowerCase()
    );
    if (match) return match;
  }
  return fallback;
}

function normalizeNextStep(nextStep, runState, { isCorrect, misconceptions = [] } = {}) {
  if (Array.isArray(nextStep) && nextStep.length > 0) {
    return String(nextStep[0]).trim();
  }
  if (typeof nextStep === 'string' && nextStep.trim().length > 0) {
    return nextStep.trim();
  }

  if (runState?.problemId === 'cs-binary-search-target') {
    if (isCorrect) {
      return 'Trace Binary Search on the same sorted array [3, 8, 12, 17, 23, 31, 38, 42, 56] when the target is absent (e.g., target = 25), and explain how low > high signals termination.';
    }
    if (misconceptions.length > 0) {
      return `Revisit how Binary Search updates low and high (${misconceptions[0]}) and trace the steps on a small 5-element sorted array.`;
    }
    return 'Practice tracing low, high, mid = floor((low + high) / 2), and array[mid] step-by-step on another sorted array.';
  }

  const topic = runState?.topic || 'this concept';
  return `Review the core mechanism behind ${topic} and practice explaining it step by step with one concrete example.`;
}

function buildReport(validatedAi, runState, { isCorrect, solutionRevealed, referenceSolution }) {
  const misconceptions = Array.isArray(validatedAi.misconceptions)
    ? validatedAi.misconceptions.filter(Boolean)
    : [];
  const missingSteps = Array.isArray(validatedAi.missing_steps)
    ? validatedAi.missing_steps.filter(Boolean)
    : [];

  const strengths =
    typeof validatedAi.understanding_reason === 'string' &&
    validatedAi.understanding_reason.trim()
      ? validatedAi.understanding_reason.trim()
      : isCorrect
      ? 'You accurately traced the required steps and demonstrated solid conceptual reasoning.'
      : 'You engaged with the problem and shared your reasoning.';

  const knowledgeGaps =
    misconceptions.length > 0 || missingSteps.length > 0
      ? [...misconceptions, ...missingSteps].join(' • ')
      : isCorrect
      ? 'No major conceptual gaps observed for this exercise.'
      : 'Tracing the exact search boundaries (low, high, mid) and boundary updates after each comparison.';

  const conceptExplanation = solutionRevealed && referenceSolution
    ? referenceSolution
    : validatedAi.tutor_message;

  return {
    strengths,
    knowledgeGaps,
    conceptExplanation,
  };
}

/**
 * Validates and strictly enforces all challenge rules on an AI response
 * against the current run state before persisting or returning to the client.
 */
function validateAndEnforceResponse(rawAi, runState, { forceCompleteWithSolution = false } = {}) {
  const nextTurn = (runState.turnsUsed || 0) + 1;
  const hintsUsed = runState.hintsUsed || 0;
  const clarificationsUsed = runState.clarificationsUsed || 0;
  const referenceSolution = getReferenceSolutionForProblem(runState.problemId);

  const safeAi = rawAi && typeof rawAi === 'object' ? rawAi : {};
  const status = AI_STATUSES.includes(safeAi.status) ? safeAi.status : 'incorrect';
  const isCorrect = !forceCompleteWithSolution && status === 'correct';
  const misconceptions = Array.isArray(safeAi.misconceptions) ? safeAi.misconceptions : [];

  let feedback =
    typeof safeAi.tutor_message === 'string' && safeAi.tutor_message.trim()
      ? safeAi.tutor_message.trim()
      : 'Let us examine your reasoning step by step.';

  // 1. If learner answered fully correctly on any turn (1, 2, or 3) -> Complete immediately!
  if (isCorrect) {
    const label = computeUnderstandingLabel({
      isCorrect: true,
      hintsUsed,
      solutionRevealed: false,
    });
    const nextStep = normalizeNextStep(safeAi.next_step, runState, {
      isCorrect: true,
      misconceptions,
    });
    const report = buildReport(safeAi, runState, {
      isCorrect: true,
      solutionRevealed: false,
      referenceSolution,
    });

    return {
      action: 'COMPLETE',
      status: 'correct',
      feedback,
      clarifyingQuestion: null,
      hint: null,
      understandingLabel: label,
      nextStep,
      report,
      solutionRevealed: false,
      referenceSolution: null,
      isComplete: true,
    };
  }

  // 2. Turn 3 (final submission) or forced completion -> Reveal reference solution & complete
  if (nextTurn >= MAX_TURNS || forceCompleteWithSolution) {
    const label = computeUnderstandingLabel({
      isCorrect: false,
      hintsUsed,
      solutionRevealed: true,
    });
    const nextStep = normalizeNextStep(safeAi.next_step, runState, {
      isCorrect: false,
      misconceptions,
    });
    const report = buildReport(safeAi, runState, {
      isCorrect: false,
      solutionRevealed: true,
      referenceSolution,
    });

    return {
      action: 'COMPLETE',
      status,
      feedback,
      clarifyingQuestion: null,
      hint: null,
      understandingLabel: label,
      nextStep,
      report,
      solutionRevealed: true,
      referenceSolution,
      isComplete: true,
    };
  }

  // 3. Turn 1: Optional 1 neutral clarification if clarification_needed and not yet used
  if (
    status === 'clarification_needed' &&
    nextTurn === 1 &&
    clarificationsUsed < MAX_CLARIFICATIONS
  ) {
    const clarifyingQuestion =
      typeof safeAi.clarifying_question === 'string' &&
      safeAi.clarifying_question.trim()
        ? safeAi.clarifying_question.trim()
        : 'Could you clarify how you chose your initial boundaries or middle index?';

    return {
      action: 'CLARIFY',
      status: 'clarification_needed',
      feedback,
      clarifyingQuestion,
      hint: null,
      understandingLabel: null,
      nextStep: null,
      report: null,
      solutionRevealed: false,
      referenceSolution: null,
      isComplete: false,
    };
  }

  // 4. Progressive hints for partially_correct, incorrect, or off_topic on Turn 1 or Turn 2
  // Rule: If a clarification was already used, ONLY Hint 1 may be provided during this run.
  const maxAllowedHintsForRun =
    clarificationsUsed >= MAX_CLARIFICATIONS ? 1 : MAX_HINTS;

  if (hintsUsed < maxAllowedHintsForRun) {
    const enforcedAction = hintsUsed === 0 ? 'HINT_1' : 'HINT_2';
    const defaultHint =
      enforcedAction === 'HINT_1'
        ? 'Start by identifying low = 0 and high = 8, then calculate the first middle index mid = floor((low + high) / 2) and compare array[mid] with the target 31.'
        : 'After comparing array[mid] with 31, decide whether the target must lie in the left half or right half, and update low or high accordingly.';
    const hintText =
      typeof safeAi.hint === 'string' && safeAi.hint.trim()
        ? safeAi.hint.trim()
        : defaultHint;

    return {
      action: enforcedAction,
      status,
      feedback,
      clarifyingQuestion: null,
      hint: hintText,
      understandingLabel: null,
      nextStep: null,
      report: null,
      solutionRevealed: false,
      referenceSolution: null,
      isComplete: false,
    };
  }

  // Fallback GUIDE if hint allowance reached before Turn 3
  return {
    action: 'GUIDE',
    status,
    feedback,
    clarifyingQuestion: null,
    hint: null,
    understandingLabel: null,
    nextStep: null,
    report: null,
    solutionRevealed: false,
    referenceSolution: null,
    isComplete: false,
  };
}

module.exports = {
  geminiResponseZodSchema,
  validateGeminiSchema,
  validateAndEnforceResponse,
  computeUnderstandingLabel,
  normalizeLabel,
  normalizeNextStep,
  buildReport,
};
