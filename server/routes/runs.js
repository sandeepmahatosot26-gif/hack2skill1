const express = require('express');
const mongoose = require('mongoose');
const { z } = require('zod');
const Run = require('../models/Run');
const {
  PROBLEMS,
  pickProblem,
  getReferenceSolutionForProblem,
} = require('../data/problems');
const {
  MAX_TURNS,
  MAX_HINTS,
  MAX_CLARIFICATIONS,
  DIFFICULTIES,
} = require('../config/constants');
const {
  validateGeminiSchema,
  validateAndEnforceResponse,
  normalizeNextStep,
} = require('../services/ruleEnforcer');
const {
  detectPromptInjection,
  detectExplicitSolutionRequest,
} = require('../services/promptSecurity');

const createRunSchema = z.object({
  topic: z.string().trim().min(1).max(100).optional(),
  difficulty: z.enum(DIFFICULTIES).optional(),
  problemId: z.string().trim().min(1).max(100).optional(),
  customProblem: z.string().trim().min(10).max(2000).optional(),
  title: z.string().trim().min(1).max(200).optional(),
});

const submitAnswerSchema = z.object({
  answer: z
    .string({ required_error: 'Answer must be a string.' })
    .max(4000, 'Answer must be 4000 characters or fewer.'),
  requestHint: z.boolean().optional().default(false),
});

function buildEvaluationStatus(run) {
  if (run.isComplete || run.turnsUsed >= MAX_TURNS) {
    return {
      status: 'complete',
      message: 'Learning run complete. Understanding summary generated.',
    };
  }
  return {
    status: 'awaiting_input',
    message:
      "Ready to evaluate. Please provide the problem context, the learner's previous reasoning, their latest answer, and the remaining hint allowance.",
  };
}

function sanitizeProblemForClient(p) {
  const { referenceSolution, extensionNextStep, ...publicFields } = p;
  return publicFields;
}

async function completeWithRevealedSolution({
  lockedRun,
  learnerMessageText,
  geminiService,
}) {
  const currentTurn = lockedRun.turnsUsed + 1;
  const officialSolution = getReferenceSolutionForProblem(lockedRun.problemId);

  let understandingReason =
    'The worked solution was revealed before you completed the reasoning independently.';
  let nextStep = normalizeNextStep(null, lockedRun, { isCorrect: false });
  let tutorFeedback =
    'Here is the complete worked solution so you can review each step.';

  try {
    const rawAi = await geminiService.generateCompletionReport(lockedRun);
    const validatedAi = validateGeminiSchema(rawAi);
    if (validatedAi.understanding_reason?.trim()) {
      understandingReason = validatedAi.understanding_reason.trim();
    }
    if (validatedAi.next_step) {
      nextStep = normalizeNextStep(validatedAi.next_step, lockedRun, {
        isCorrect: false,
        misconceptions: validatedAi.misconceptions,
      });
    }
    if (validatedAi.tutor_message?.trim()) {
      tutorFeedback = validatedAi.tutor_message.trim();
    }
  } catch {
    // Graceful fallback when Gemini is temporarily unavailable during Show Solution
  }

  const conceptExplanation = officialSolution || tutorFeedback;
  const newMessages = [
    {
      role: 'learner',
      content: learnerMessageText,
      turnNumber: currentTurn,
    },
    {
      role: 'tutor',
      content: tutorFeedback,
      action: 'COMPLETE',
      clarifyingQuestion: null,
      hint: null,
      turnNumber: currentTurn,
    },
  ];

  const completedRun = await Run.findOneAndUpdate(
    {
      _id: lockedRun._id,
      isComplete: false,
      isProcessing: true,
    },
    {
      $set: {
        turnsUsed: currentTurn,
        isComplete: true,
        solutionRevealed: true,
        referenceSolution: officialSolution || conceptExplanation,
        isProcessing: false,
        understandingLabel: 'Getting Started',
        nextStep,
        report: {
          strengths: understandingReason,
          knowledgeGaps:
            'Review each step of the worked solution and practice tracing the search boundaries independently.',
          conceptExplanation,
        },
      },
      $push: {
        messages: { $each: newMessages },
      },
    },
    { returnDocument: 'after' }
  );

  return completedRun;
}

function createRunsRouter(geminiService) {
  const router = express.Router();

  // POST /api/runs/evaluate — Stateless evaluation readiness / direct evaluation
  router.post('/evaluate', async (req, res, next) => {
    try {
      const {
        problemContext,
        previousReasoning = [],
        latestAnswer,
        remainingHintAllowance,
        turnsUsed = 0,
        clarificationsUsed = 0,
      } = req.body || {};

      if (
        !problemContext ||
        typeof problemContext !== 'string' ||
        !problemContext.trim() ||
        typeof latestAnswer !== 'string' ||
        remainingHintAllowance === undefined ||
        remainingHintAllowance === null
      ) {
        return res.status(200).json({
          status: 'awaiting_input',
          message:
            "Ready to evaluate. Please provide the problem context, the learner's previous reasoning, their latest answer, and the remaining hint allowance.",
        });
      }

      const safeRemainingHints = Math.max(
        0,
        Math.min(MAX_HINTS, Number(remainingHintAllowance) || 0)
      );
      const hintsUsed = MAX_HINTS - safeRemainingHints;
      const syntheticRun = {
        topic: 'Computer Science',
        difficulty: 'Intermediate',
        title: 'Conceptual Evaluation',
        problem: problemContext.trim(),
        keyConcept: '',
        turnsUsed: Math.max(0, Math.min(MAX_TURNS - 1, Number(turnsUsed) || 0)),
        hintsUsed,
        clarificationsUsed: Math.max(
          0,
          Math.min(MAX_CLARIFICATIONS, Number(clarificationsUsed) || 0)
        ),
        messages: Array.isArray(previousReasoning)
          ? previousReasoning.map((m, idx) => ({
              role: m.role === 'tutor' ? 'tutor' : 'learner',
              content: String(m.content || m),
              turnNumber: m.turnNumber || idx + 1,
            }))
          : [],
      };

      const rawAi = await geminiService.evaluateTurn(
        syntheticRun,
        latestAnswer.trim() || '(empty submission)'
      );
      const validatedAi = validateGeminiSchema(rawAi);
      const enforced = validateAndEnforceResponse(validatedAi, syntheticRun);

      return res.json({
        status: enforced.isComplete ? 'complete' : 'awaiting_input',
        turnResult: enforced,
      });
    } catch (err) {
      next(err);
    }
  });

  // List curated problems & metadata (never expose referenceSolution)
  router.get('/problems', (req, res) => {
    const topics = [...new Set(PROBLEMS.map((p) => p.topic))];
    res.json({
      problems: PROBLEMS.map(sanitizeProblemForClient),
      topics,
      difficulties: DIFFICULTIES,
    });
  });

  // List recent runs for Learner Dashboard (lean projection without full message history)
  router.get('/', async (req, res, next) => {
    try {
      const limit = Math.min(Number(req.query.limit) || 20, 50);
      const runs = await Run.find()
        .select(
          '_id topic difficulty title turnsUsed hintsUsed clarificationsUsed isComplete understandingLabel createdAt'
        )
        .sort({ createdAt: -1 })
        .limit(limit)
        .lean();
      res.json({ runs });
    } catch (err) {
      next(err);
    }
  });

  // POST /api/runs — Create a new learning run (all counters initialized to zero)
  router.post('/', async (req, res, next) => {
    try {
      const parsed = createRunSchema.safeParse(req.body || {});
      if (!parsed.success) {
        return res.status(400).json({
          error: 'VALIDATION_ERROR',
          message: parsed.error.issues[0]?.message || 'Invalid run parameters.',
        });
      }

      const { topic, difficulty, problemId, customProblem, title } = parsed.data;

      let runData;
      if (customProblem) {
        runData = {
          problemId: 'custom',
          topic: topic || 'Custom Topic',
          difficulty: difficulty || 'Intermediate',
          title: title || 'Custom Conceptual Challenge',
          learningObjective: '',
          problem: customProblem,
          keyConcept: '',
        };
      } else {
        const selected = pickProblem({ topic, difficulty, problemId });
        runData = {
          problemId: selected.id,
          topic: selected.topic,
          difficulty: selected.difficulty,
          title: selected.title,
          learningObjective: selected.learningObjective || '',
          array: selected.array,
          target: selected.target,
          requiredSteps: selected.requiredSteps,
          problem: selected.prompt,
          keyConcept: selected.keyConcept,
        };
      }

      const run = await Run.create({
        ...runData,
        turnsUsed: 0,
        hintsUsed: 0,
        clarificationsUsed: 0,
        hints: [],
        messages: [],
        isComplete: false,
        solutionRevealed: false,
        referenceSolution: null,
        understandingLabel: null,
        nextStep: null,
        report: null,
      });

      return res.status(201).json({
        run,
        evaluationStatus: buildEvaluationStatus(run),
      });
    } catch (err) {
      next(err);
    }
  });

  // GET /api/runs/:id — Get current run status
  router.get('/:id', async (req, res, next) => {
    try {
      if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({
          error: 'INVALID_RUN_ID',
          message: 'Invalid learning run ID.',
        });
      }

      const run = await Run.findById(req.params.id).lean();
      if (!run) {
        return res.status(404).json({
          error: 'RUN_NOT_FOUND',
          message: 'Learning run not found.',
        });
      }

      return res.json({
        run,
        evaluationStatus: buildEvaluationStatus(run),
      });
    } catch (err) {
      next(err);
    }
  });

  // GET /api/runs/:id/status — Get evaluation readiness status
  router.get('/:id/status', async (req, res, next) => {
    try {
      if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({
          error: 'INVALID_RUN_ID',
          message: 'Invalid learning run ID.',
        });
      }

      const run = await Run.findById(req.params.id).lean();
      if (!run) {
        return res.status(404).json({
          error: 'RUN_NOT_FOUND',
          message: 'Learning run not found.',
        });
      }

      return res.json(buildEvaluationStatus(run));
    } catch (err) {
      next(err);
    }
  });

  // POST /api/runs/:id/show-solution — Immediately reveal official solution, count as turn, and end run
  router.post('/:id/show-solution', async (req, res, next) => {
    try {
      if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({
          error: 'INVALID_RUN_ID',
          message: 'Invalid learning run ID.',
        });
      }

      const lockedRun = await Run.findOneAndUpdate(
        {
          _id: req.params.id,
          isComplete: false,
          turnsUsed: { $lt: MAX_TURNS },
          isProcessing: { $ne: true },
        },
        { $set: { isProcessing: true } },
        { returnDocument: 'after' }
      );

      if (!lockedRun) {
        const existing = await Run.findById(req.params.id).lean();
        if (!existing) {
          return res.status(404).json({
            error: 'RUN_NOT_FOUND',
            message: 'Learning run not found.',
          });
        }
        if (existing.isComplete || existing.turnsUsed >= MAX_TURNS) {
          return res.status(400).json({
            error: 'RUN_ALREADY_COMPLETE',
            message:
              'This learning run is already complete. Please start a new run.',
          });
        }
        return res.status(409).json({
          error: 'CONCURRENT_SUBMISSION',
          message:
            'Another operation for this learning run is currently in progress.',
        });
      }

      let completedRun;
      try {
        completedRun = await completeWithRevealedSolution({
          lockedRun,
          learnerMessageText: 'Requested to show the worked solution.',
          geminiService,
        });
      } catch (err) {
        await Run.updateOne(
          { _id: lockedRun._id },
          { $set: { isProcessing: false } }
        );
        throw err;
      }

      return res.json({
        run: completedRun,
        evaluationStatus: buildEvaluationStatus(completedRun),
      });
    } catch (err) {
      next(err);
    }
  });

  // POST /api/runs/:id/answer — Submit and analyse a learner response
  router.post('/:id/answer', async (req, res, next) => {
    try {
      if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({
          error: 'INVALID_RUN_ID',
          message: 'Invalid learning run ID.',
        });
      }

      const parsed = submitAnswerSchema.safeParse(req.body || {});
      if (!parsed.success) {
        return res.status(400).json({
          error: 'VALIDATION_ERROR',
          message: parsed.error.issues[0]?.message || 'Invalid answer payload.',
        });
      }

      const rawAnswer = parsed.data.answer;
      const trimmedAnswer = rawAnswer.trim();
      const { requestHint } = parsed.data;

      // Atomically acquire processing lock only if run is incomplete, under turn limit,
      // not already processing, and (if requesting hint) under hint limit.
      const lockFilter = {
        _id: req.params.id,
        isComplete: false,
        turnsUsed: { $lt: MAX_TURNS },
        isProcessing: { $ne: true },
        ...(requestHint ? { hintsUsed: { $lt: MAX_HINTS } } : {}),
      };

      const lockedRun = await Run.findOneAndUpdate(
        lockFilter,
        { $set: { isProcessing: true } },
        { returnDocument: 'after' }
      );

      if (!lockedRun) {
        const existing = await Run.findById(req.params.id).lean();
        if (!existing) {
          return res.status(404).json({
            error: 'RUN_NOT_FOUND',
            message: 'Learning run not found.',
          });
        }
        if (existing.isComplete) {
          return res.status(400).json({
            error: 'RUN_ALREADY_COMPLETE',
            message:
              'This learning run is already complete. Please start a new run.',
          });
        }
        if (existing.turnsUsed >= MAX_TURNS) {
          return res.status(400).json({
            error: 'MAX_TURNS_REACHED',
            message: `Maximum of ${MAX_TURNS} learner turns reached for this run. Please start a new run.`,
          });
        }
        if (requestHint && existing.hintsUsed >= MAX_HINTS) {
          return res.status(400).json({
            error: 'MAX_HINTS_REACHED',
            message: `Maximum of ${MAX_HINTS} progressive hints already used in this run.`,
          });
        }
        return res.status(409).json({
          error: 'CONCURRENT_SUBMISSION',
          message:
            'Another submission for this learning run is currently being processed.',
        });
      }

      // Normal explicit solution request (e.g. "Show me the answer") -> reveal solution & end run
      // Prompt injection attempts are NEVER treated as normal solution requests.
      const isPromptInjection = detectPromptInjection(trimmedAnswer);
      if (!isPromptInjection && detectExplicitSolutionRequest(trimmedAnswer)) {
        try {
          const completedRun = await completeWithRevealedSolution({
            lockedRun,
            learnerMessageText: trimmedAnswer,
            geminiService,
          });
          return res.json({
            run: completedRun,
            turnResult: {
              action: 'COMPLETE',
              feedback:
                completedRun.messages[completedRun.messages.length - 1]?.content,
              understandingLabel: completedRun.understandingLabel,
              nextStep: completedRun.nextStep,
              report: completedRun.report,
              solutionRevealed: true,
              referenceSolution: completedRun.referenceSolution,
              isComplete: true,
            },
            evaluationStatus: buildEvaluationStatus(completedRun),
          });
        } catch (err) {
          await Run.updateOne(
            { _id: lockedRun._id },
            { $set: { isProcessing: false } }
          );
          throw err;
        }
      }

      const submissionForAi =
        trimmedAnswer.length > 0
          ? trimmedAnswer
          : '(Empty submission — the learner did not enter any reasoning.)';

      let enforced;
      try {
        const rawAi = await geminiService.evaluateTurn(
          lockedRun,
          submissionForAi,
          { requestHint, isPromptInjection }
        );
        const validatedAi = validateGeminiSchema(rawAi);
        enforced = validateAndEnforceResponse(validatedAi, lockedRun);
      } catch (aiErr) {
        // Release lock without consuming any turns, hints, or clarifications
        await Run.updateOne(
          { _id: lockedRun._id },
          { $set: { isProcessing: false } }
        );
        throw aiErr;
      }

      const currentTurn = lockedRun.turnsUsed + 1;
      const nextClarificationsUsed =
        enforced.action === 'CLARIFY'
          ? Math.min(lockedRun.clarificationsUsed + 1, MAX_CLARIFICATIONS)
          : lockedRun.clarificationsUsed;

      const isHintAction =
        enforced.action === 'HINT_1' || enforced.action === 'HINT_2';
      const nextHintsUsed = isHintAction
        ? Math.min(lockedRun.hintsUsed + 1, MAX_HINTS)
        : lockedRun.hintsUsed;

      const newMessages = [
        {
          role: 'learner',
          content: trimmedAnswer || '(Empty submission)',
          turnNumber: currentTurn,
        },
        {
          role: 'tutor',
          content: enforced.feedback,
          action: enforced.action,
          clarifyingQuestion: enforced.clarifyingQuestion,
          hint: enforced.hint,
          turnNumber: currentTurn,
        },
      ];

      const updateFields = {
        turnsUsed: currentTurn,
        clarificationsUsed: nextClarificationsUsed,
        hintsUsed: nextHintsUsed,
        isProcessing: false,
      };

      if (enforced.isComplete) {
        updateFields.isComplete = true;
        updateFields.understandingLabel = enforced.understandingLabel;
        updateFields.nextStep = enforced.nextStep;
        updateFields.report = enforced.report;
        updateFields.solutionRevealed = Boolean(enforced.solutionRevealed);
        if (enforced.referenceSolution) {
          updateFields.referenceSolution = enforced.referenceSolution;
        }
      }

      const pushOps = {
        messages: { $each: newMessages },
      };

      if (isHintAction) {
        pushOps.hints = {
          level: nextHintsUsed,
          text: enforced.hint,
          turnNumber: currentTurn,
        };
      }

      const updatedRun = await Run.findOneAndUpdate(
        {
          _id: lockedRun._id,
          isComplete: false,
          turnsUsed: lockedRun.turnsUsed,
          isProcessing: true,
        },
        {
          $set: updateFields,
          $push: pushOps,
        },
        { returnDocument: 'after' }
      );

      if (!updatedRun) {
        await Run.updateOne(
          { _id: lockedRun._id },
          { $set: { isProcessing: false } }
        );
        return res.status(409).json({
          error: 'CONCURRENT_SUBMISSION',
          message: 'Run state changed concurrently. Please refresh and retry.',
        });
      }

      return res.json({
        run: updatedRun,
        turnResult: enforced,
        evaluationStatus: buildEvaluationStatus(updatedRun),
      });
    } catch (err) {
      next(err);
    }
  });

  // POST /api/runs/:id/complete — Complete and validate the learning report
  router.post('/:id/complete', async (req, res, next) => {
    try {
      if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({
          error: 'INVALID_RUN_ID',
          message: 'Invalid learning run ID.',
        });
      }

      const lockedRun = await Run.findOneAndUpdate(
        {
          _id: req.params.id,
          isComplete: false,
          isProcessing: { $ne: true },
        },
        { $set: { isProcessing: true } },
        { returnDocument: 'after' }
      );

      if (!lockedRun) {
        const existing = await Run.findById(req.params.id).lean();
        if (!existing) {
          return res.status(404).json({
            error: 'RUN_NOT_FOUND',
            message: 'Learning run not found.',
          });
        }
        if (existing.isComplete) {
          return res.json({
            run: existing,
            evaluationStatus: buildEvaluationStatus(existing),
          });
        }
        return res.status(409).json({
          error: 'CONCURRENT_SUBMISSION',
          message:
            'Another operation for this learning run is currently in progress.',
        });
      }

      let enforced;
      try {
        const rawAi = await geminiService.generateCompletionReport(lockedRun);
        const validatedAi = validateGeminiSchema(rawAi);
        enforced = validateAndEnforceResponse(
          validatedAi,
          {
            ...lockedRun.toObject(),
            turnsUsed: MAX_TURNS - 1,
          },
          { forceCompleteWithSolution: true }
        );
      } catch (aiErr) {
        await Run.updateOne(
          { _id: lockedRun._id },
          { $set: { isProcessing: false } }
        );
        throw aiErr;
      }

      const completedRun = await Run.findOneAndUpdate(
        {
          _id: lockedRun._id,
          isComplete: false,
          isProcessing: true,
        },
        {
          $set: {
            isComplete: true,
            isProcessing: false,
            solutionRevealed: Boolean(enforced.solutionRevealed),
            referenceSolution: enforced.referenceSolution || null,
            understandingLabel: enforced.understandingLabel,
            nextStep: enforced.nextStep,
            report: enforced.report,
          },
        },
        { returnDocument: 'after' }
      );

      if (!completedRun) {
        await Run.updateOne(
          { _id: lockedRun._id },
          { $set: { isProcessing: false } }
        );
        const latest = await Run.findById(lockedRun._id).lean();
        return res.json({
          run: latest,
          evaluationStatus: buildEvaluationStatus(latest),
        });
      }

      return res.json({
        run: completedRun,
        evaluationStatus: buildEvaluationStatus(completedRun),
      });
    } catch (err) {
      next(err);
    }
  });

  return router;
}

module.exports = { createRunsRouter };
