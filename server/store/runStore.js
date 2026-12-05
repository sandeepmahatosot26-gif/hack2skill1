const crypto = require('crypto');

class InMemoryRunStore {
  constructor() {
    this.runs = new Map();
  }

  clear() {
    this.runs.clear();
  }

  list(limit = 20) {
    const all = Array.from(this.runs.values())
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, limit)
      .map((r) => ({
        _id: r._id,
        topic: r.topic,
        difficulty: r.difficulty,
        title: r.title,
        turnsUsed: r.turnsUsed,
        hintsUsed: r.hintsUsed,
        clarificationsUsed: r.clarificationsUsed,
        isComplete: r.isComplete,
        understandingLabel: r.understandingLabel,
        createdAt: r.createdAt,
      }));
    return all;
  }

  create(data) {
    const now = new Date().toISOString();
    const run = {
      _id: crypto.randomBytes(12).toString('hex'),
      ...data,
      turnsUsed: 0,
      hintsUsed: 0,
      clarificationsUsed: 0,
      hints: [],
      messages: [],
      isComplete: false,
      solutionRevealed: false,
      referenceSolution: null,
      isProcessing: false,
      understandingLabel: null,
      nextStep: null,
      report: null,
      createdAt: now,
      updatedAt: now,
    };
    this.runs.set(run._id, run);
    return { ...run };
  }

  getById(id) {
    const run = this.runs.get(id);
    return run ? { ...run } : null;
  }

  acquireLock(id, { maxTurns, maxHints, requireHintQuota = false } = {}) {
    const run = this.runs.get(id);
    if (!run) return null;
    if (run.isComplete) return null;
    if (maxTurns !== undefined && run.turnsUsed >= maxTurns) return null;
    if (run.isProcessing) return null;
    if (requireHintQuota && maxHints !== undefined && run.hintsUsed >= maxHints) {
      return null;
    }
    run.isProcessing = true;
    run.updatedAt = new Date().toISOString();
    return { ...run };
  }

  releaseLock(id) {
    const run = this.runs.get(id);
    if (!run) return;
    run.isProcessing = false;
    run.updatedAt = new Date().toISOString();
  }

  updateAfterTurn(id, { expectedTurnsUsed, setFields, newMessages = [], newHint = null }) {
    const run = this.runs.get(id);
    if (!run || run.isComplete || !run.isProcessing) return null;
    if (expectedTurnsUsed !== undefined && run.turnsUsed !== expectedTurnsUsed) {
      return null;
    }

    Object.assign(run, setFields);
    run.messages = [...run.messages, ...newMessages];
    if (newHint) {
      run.hints = [...run.hints, newHint];
    }
    run.updatedAt = new Date().toISOString();
    return { ...run };
  }
}

const runStore = new InMemoryRunStore();

module.exports = { InMemoryRunStore, runStore };
