const mongoose = require('mongoose');
const {
  MAX_TURNS,
  MAX_HINTS,
  MAX_CLARIFICATIONS,
  UNDERSTANDING_LABELS,
  ACTIONS,
  DIFFICULTIES,
} = require('../config/constants');

const hintSchema = new mongoose.Schema(
  {
    level: { type: Number, enum: [1, 2], required: true },
    text: { type: String, required: true },
    turnNumber: { type: Number, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const messageSchema = new mongoose.Schema(
  {
    role: { type: String, enum: ['learner', 'tutor'], required: true },
    content: { type: String, required: true },
    action: { type: String, enum: [...ACTIONS, null], default: null },
    clarifyingQuestion: { type: String, default: null },
    hint: { type: String, default: null },
    turnNumber: { type: Number, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const reportSchema = new mongoose.Schema(
  {
    strengths: { type: String, default: '' },
    knowledgeGaps: { type: String, default: '' },
    conceptExplanation: { type: String, default: '' },
  },
  { _id: false }
);

const runSchema = new mongoose.Schema(
  {
    problemId: { type: String, default: 'custom' },
    topic: { type: String, required: true, trim: true },
    difficulty: {
      type: String,
      enum: DIFFICULTIES,
      default: 'Intermediate',
    },
    title: { type: String, required: true, trim: true },
    learningObjective: { type: String, default: '' },
    array: { type: [Number], default: undefined },
    target: { type: Number, default: undefined },
    requiredSteps: { type: [String], default: undefined },
    problem: { type: String, required: true, trim: true },
    keyConcept: { type: String, default: '' },

    turnsUsed: { type: Number, default: 0, min: 0, max: MAX_TURNS },
    hintsUsed: { type: Number, default: 0, min: 0, max: MAX_HINTS },
    clarificationsUsed: {
      type: Number,
      default: 0,
      min: 0,
      max: MAX_CLARIFICATIONS,
    },

    hints: { type: [hintSchema], default: [] },
    messages: { type: [messageSchema], default: [] },

    isComplete: { type: Boolean, default: false },
    solutionRevealed: { type: Boolean, default: false },
    referenceSolution: { type: String, default: null },
    isProcessing: { type: Boolean, default: false },
    understandingLabel: {
      type: String,
      enum: [...UNDERSTANDING_LABELS, null],
      default: null,
    },
    nextStep: { type: String, default: null },
    report: { type: reportSchema, default: null },
  },
  {
    timestamps: true,
  }
);

const Run = mongoose.model('Run', runSchema);

module.exports = Run;
