import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { GeminiService } = require('../services/geminiService');

describe('GeminiService model configuration', () => {
  const originalModel = process.env.GEMINI_MODEL;

  beforeEach(() => {
    delete process.env.GEMINI_MODEL;
  });

  afterEach(() => {
    if (originalModel === undefined) {
      delete process.env.GEMINI_MODEL;
    } else {
      process.env.GEMINI_MODEL = originalModel;
    }
  });

  it('uses process.env.GEMINI_MODEL for evaluateTurn and generateCompletionReport', async () => {
    process.env.GEMINI_MODEL = 'gemini-3.5-flash-lite';
    const calls = [];
    const fakeClient = {
      models: {
        async generateContent(params) {
          calls.push(params);
          return {
            text: JSON.stringify({
              action: 'GUIDE',
              feedback: 'Good start.',
              isComplete: false,
            }),
          };
        },
      },
    };

    const service = new GeminiService(fakeClient);
    const run = {
      topic: 'CS',
      difficulty: 'Beginner',
      title: 'Recursion',
      problem: 'Why do we need a base case?',
      turnsUsed: 0,
      hintsUsed: 0,
      clarificationsUsed: 0,
      messages: [],
    };

    await service.evaluateTurn(run, 'To stop the recursion.');
    await service.generateCompletionReport(run);

    expect(calls).toHaveLength(2);
    expect(calls[0].model).toBe('gemini-3.5-flash-lite');
    expect(calls[1].model).toBe('gemini-3.5-flash-lite');
  });

  it('throws a 503 error instead of falling back to an outdated model when GEMINI_MODEL is unset', async () => {
    const fakeClient = {
      models: {
        async generateContent() {
          throw new Error('Should not be called without GEMINI_MODEL');
        },
      },
    };

    const service = new GeminiService(fakeClient);
    const run = {
      topic: 'CS',
      difficulty: 'Beginner',
      title: 'Recursion',
      problem: 'Why do we need a base case?',
      turnsUsed: 0,
      hintsUsed: 0,
      clarificationsUsed: 0,
      messages: [],
    };

    await expect(service.evaluateTurn(run, 'test')).rejects.toMatchObject({
      statusCode: 503,
      code: 'GEMINI_MODEL_MISSING',
    });
    await expect(service.generateCompletionReport(run)).rejects.toMatchObject({
      statusCode: 503,
      code: 'GEMINI_MODEL_MISSING',
    });
  });
});
