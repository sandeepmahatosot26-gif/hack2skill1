import { useEffect, useRef, useState } from 'react';
import {
  Bot,
  CheckCircle2,
  Eye,
  HelpCircle,
  Lightbulb,
  Loader2,
  PlusCircle,
  Send,
  Target,
  User,
} from 'lucide-react';
import { ProgressiveHintsPanel } from './ProgressiveHintsPanel';
import { LearningReport } from './LearningReport';

const ACTION_BADGES = {
  GUIDE: { label: 'Guided Reasoning', cls: 'bg-indigo-50 text-indigo-700' },
  CLARIFY: { label: 'Neutral Clarification', cls: 'bg-sky-50 text-sky-700' },
  HINT_1: { label: 'Hint 1 Unlocked', cls: 'bg-amber-50 text-amber-700' },
  HINT_2: { label: 'Hint 2 Unlocked', cls: 'bg-orange-50 text-orange-700' },
  COMPLETE: { label: 'Run Complete', cls: 'bg-emerald-50 text-emerald-700' },
};

export function TutorWorkspace({
  run,
  submitting,
  error,
  onSubmitAnswer,
  onShowSolution,
  onStartNewRun,
}) {
  const [answer, setAnswer] = useState('');
  const [localError, setLocalError] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [run?.messages?.length]);

  if (!run) return null;

  const isLocked = run.isComplete || run.turnsUsed >= 3;
  const currentTurnDisplay = run.isComplete
    ? `${run.turnsUsed}/3`
    : `${Math.min(run.turnsUsed + 1, 3)}/3`;

  const handleSubmit = async (e, requestHint = false) => {
    if (e) e.preventDefault();
    setLocalError('');

    if (isLocked || submitting) return;
    if (requestHint && run.hintsUsed >= 2) return;

    const trimmed = answer.trim();
    if (requestHint && !trimmed) {
      setLocalError(
        'Share your current reasoning first so the tutor can tailor the hint.'
      );
      return;
    }

    const ok = await onSubmitAnswer(run._id, {
      answer,
      requestHint,
    });
    if (ok) {
      setAnswer('');
    }
  };

  const handleShowSolution = async () => {
    setLocalError('');
    if (isLocked || submitting || !onShowSolution) return;
    await onShowSolution(run._id);
  };

  const hasArray = Array.isArray(run.array) && run.array.length > 0;

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
      {/* Uncluttered Live Counters Bar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-3.5 shadow-xs">
        <div className="flex flex-wrap items-center gap-3 sm:gap-6">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500">Turn</span>
            <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-700">
              {currentTurnDisplay}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500">Hints</span>
            <span className="rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700">
              {run.hintsUsed}/2
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500">
              Clarification
            </span>
            <span
              className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                run.clarificationsUsed >= 1
                  ? 'bg-slate-100 text-slate-600'
                  : 'bg-sky-50 text-sky-700'
              }`}
            >
              {run.clarificationsUsed >= 1 ? 'Used (1/1)' : 'Available (0/1)'}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onStartNewRun}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          <PlusCircle className="h-3.5 w-3.5" />
          Start New Run
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left/Main Column: Problem + Conversation + Input / Report */}
        <div className="space-y-6 lg:col-span-2">
          {/* Problem Card — Array & Target remain visible throughout the entire session */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                  {run.topic}
                </span>
                <span className="rounded-md bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                  {run.difficulty}
                </span>
                {run.isComplete ? (
                  <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Completed
                  </span>
                ) : (
                  <span
                    className="inline-flex items-center gap-1.5 rounded-md bg-sky-50 px-2.5 py-0.5 text-xs font-semibold text-sky-700"
                    title="Ready to evaluate. Provide your reasoning and latest answer."
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-sky-500" />
                    Awaiting Input
                  </span>
                )}
              </div>

              {run.target !== undefined && run.target !== null && (
                <div className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-800">
                  <Target className="h-3.5 w-3.5 text-indigo-600" />
                  Target: {run.target}
                </div>
              )}
            </div>

            <h1 className="mt-3 text-lg font-bold text-slate-900 sm:text-xl">
              {run.title}
            </h1>

            {run.learningObjective && (
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                <span className="font-semibold text-slate-700">
                  Learning Objective:{' '}
                </span>
                {run.learningObjective}
              </p>
            )}

            {/* Visual Sorted Array with Zero-Based Indices */}
            {hasArray && (
              <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 sm:p-4">
                <div className="mb-2 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <span>Sorted Practice Array (0-based indices)</span>
                  <span>Length: {run.array.length}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {run.array.map((val, idx) => (
                    <div
                      key={idx}
                      className="flex min-w-[44px] flex-1 flex-col items-center rounded-lg border border-slate-200 bg-white px-2 py-2 shadow-2xs sm:min-w-[48px]"
                    >
                      <span className="text-[10px] font-semibold text-slate-400">
                        idx {idx}
                      </span>
                      <span className="mt-0.5 font-mono text-sm font-bold text-slate-900 sm:text-base">
                        {val}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <p className="mt-4 text-sm font-medium leading-relaxed text-slate-800 sm:text-base">
              {run.problem}
            </p>

            {Array.isArray(run.requiredSteps) && run.requiredSteps.length > 0 && (
              <div className="mt-3 rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Your explanation must cover:
                </p>
                <ol className="mt-2 list-inside list-decimal space-y-1 text-xs leading-relaxed text-slate-700 sm:text-sm">
                  {run.requiredSteps.map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ol>
              </div>
            )}
          </div>

          {/* Conversation Thread */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
              Reasoning Dialogue
            </h2>

            {run.messages.length === 0 ? (
              <div className="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center">
                <p className="text-sm font-medium text-slate-700">
                  Share your initial reasoning below to begin Turn 1 of 3.
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Walk through each step clearly—partial ideas are welcome!
                </p>
              </div>
            ) : (
              <div className="mt-4 space-y-4">
                {run.messages.map((msg, idx) => {
                  const isLearner = msg.role === 'learner';
                  const badge = msg.action ? ACTION_BADGES[msg.action] : null;

                  return (
                    <div
                      key={idx}
                      className={`flex gap-3 ${
                        isLearner ? 'justify-end' : 'justify-start'
                      }`}
                    >
                      {!isLearner && (
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-indigo-700">
                          <Bot className="h-4 w-4" />
                        </div>
                      )}

                      <div
                        className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                          isLearner
                            ? 'bg-indigo-600 text-white'
                            : 'border border-slate-200 bg-slate-50 text-slate-800'
                        }`}
                      >
                        <div className="mb-1 flex flex-wrap items-center gap-2">
                          <span
                            className={`text-[11px] font-semibold ${
                              isLearner ? 'text-indigo-100' : 'text-slate-500'
                            }`}
                          >
                            {isLearner
                              ? `You • Turn ${msg.turnNumber}/3`
                              : `Socratic Tutor • Turn ${msg.turnNumber}/3`}
                          </span>
                          {!isLearner && badge && (
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${badge.cls}`}
                            >
                              {badge.label}
                            </span>
                          )}
                        </div>

                        <p className="whitespace-pre-wrap">{msg.content}</p>

                        {!isLearner && msg.clarifyingQuestion && (
                          <div className="mt-2.5 flex items-start gap-2 rounded-xl border border-sky-200 bg-sky-50 p-3 text-xs text-sky-900">
                            <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
                            <div>
                              <span className="font-semibold">
                                Clarifying Question:{' '}
                              </span>
                              {msg.clarifyingQuestion}
                            </div>
                          </div>
                        )}

                        {!isLearner && msg.hint && (
                          <div className="mt-2.5 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                            <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                            <div>
                              <span className="font-semibold">
                                {msg.action === 'HINT_2'
                                  ? 'Progressive Hint 2: '
                                  : 'Progressive Hint 1: '}
                              </span>
                              {msg.hint}
                            </div>
                          </div>
                        )}
                      </div>

                      {isLearner && (
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-200 text-slate-700">
                          <User className="h-4 w-4" />
                        </div>
                      )}
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>
            )}

            {/* Answer Input Form (hidden/disabled once complete) */}
            {!isLocked && (
              <form onSubmit={(e) => handleSubmit(e, false)} className="mt-6">
                {(localError || error) && (
                  <div className="mb-3 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                    {localError || error}
                  </div>
                )}

                <label
                  htmlFor="learner-answer"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-500"
                >
                  Your Reasoning (Turn {run.turnsUsed + 1} of 3)
                </label>
                <textarea
                  id="learner-answer"
                  rows={4}
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  onKeyDown={(e) => {
                    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                      handleSubmit(e, false);
                    }
                  }}
                  disabled={submitting || isLocked}
                  placeholder="Trace low, high, mid, array[mid], and the boundary updates step by step..."
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none disabled:bg-slate-100"
                />

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs text-slate-500">
                    {run.turnsUsed === 2
                      ? 'Final turn — submitting generates your understanding summary.'
                      : `${3 - run.turnsUsed} turns remaining`}
                  </span>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={handleShowSolution}
                      disabled={submitting || isLocked}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Eye className="h-4 w-4 text-slate-500" />
                      Show Solution
                    </button>

                    <button
                      type="submit"
                      disabled={submitting || isLocked}
                      className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Analysing...
                        </>
                      ) : (
                        <>
                          <Send className="h-4 w-4" />
                          Submit Response
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>

          {/* Understanding Summary / Learning Report when run completes */}
          {run.isComplete && (
            <LearningReport run={run} onStartNewRun={onStartNewRun} />
          )}
        </div>

        {/* Right Sidebar: Progressive Hints + Run Rules */}
        <div className="space-y-6">
          <ProgressiveHintsPanel
            hints={run.hints}
            hintsUsed={run.hintsUsed}
            isComplete={run.isComplete}
            turnsUsed={run.turnsUsed}
            submitting={submitting}
            hasDraftAnswer={Boolean(answer.trim())}
            onRequestHint={() => handleSubmit(null, true)}
          />

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <h3 className="text-sm font-semibold text-slate-900">
              Session Guardrails
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-slate-600">
              <li className="flex justify-between">
                <span>Max Learner Turns</span>
                <span className="font-semibold text-slate-900">
                  {run.turnsUsed} / 3
                </span>
              </li>
              <li className="flex justify-between">
                <span>Max Progressive Hints</span>
                <span className="font-semibold text-slate-900">
                  {run.hintsUsed} / 2
                </span>
              </li>
              <li className="flex justify-between">
                <span>Max Clarifying Questions</span>
                <span className="font-semibold text-slate-900">
                  {run.clarificationsUsed} / 1
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
