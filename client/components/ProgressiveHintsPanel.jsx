import { Lightbulb, Lock } from 'lucide-react';

export function ProgressiveHintsPanel({
  hints = [],
  hintsUsed = 0,
  isComplete = false,
  turnsUsed = 0,
  submitting = false,
  onRequestHint,
  hasDraftAnswer = false,
}) {
  const hint1 = hints.find((h) => h.level === 1);
  const hint2 = hints.find((h) => h.level === 2);
  const hintsExhausted = hintsUsed >= 2;
  const canRequestHint = !isComplete && turnsUsed < 3 && !hintsExhausted && !submitting;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
            <Lightbulb className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Progressive Hints
            </h3>
            <p className="text-xs text-slate-500">
              {hintsUsed}/2 hints used this run
            </p>
          </div>
        </div>
      </div>

      <div className="mt-4 space-y-3">
        {/* Hint 1 */}
        <div
          className={`rounded-xl border p-3.5 ${
            hint1
              ? 'border-amber-200 bg-amber-50/70'
              : 'border-dashed border-slate-200 bg-slate-50/60'
          }`}
        >
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className={hint1 ? 'text-amber-800' : 'text-slate-400'}>
              Hint 1 • Small Nudge
            </span>
            {hint1 ? (
              <span className="text-amber-700">Turn {hint1.turnNumber}</span>
            ) : (
              <Lock className="h-3.5 w-3.5 text-slate-400" />
            )}
          </div>
          <p
            className={`mt-1.5 text-xs leading-relaxed ${
              hint1 ? 'text-slate-700' : 'text-slate-400'
            }`}
          >
            {hint1
              ? hint1.text
              : 'A small clue encouraging independent thinking unlocks if needed.'}
          </p>
        </div>

        {/* Hint 2 */}
        <div
          className={`rounded-xl border p-3.5 ${
            hint2
              ? 'border-orange-200 bg-orange-50/70'
              : 'border-dashed border-slate-200 bg-slate-50/60'
          }`}
        >
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className={hint2 ? 'text-orange-800' : 'text-slate-400'}>
              Hint 2 • Focused Clue
            </span>
            {hint2 ? (
              <span className="text-orange-700">Turn {hint2.turnNumber}</span>
            ) : (
              <Lock className="h-3.5 w-3.5 text-slate-400" />
            )}
          </div>
          <p
            className={`mt-1.5 text-xs leading-relaxed ${
              hint2 ? 'text-slate-700' : 'text-slate-400'
            }`}
          >
            {hint2
              ? hint2.text
              : 'A stronger clue that narrows down the reasoning—never reveals the full answer.'}
          </p>
        </div>
      </div>

      <button
        type="button"
        disabled={!canRequestHint}
        onClick={onRequestHint}
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-800 transition hover:bg-amber-100 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400"
      >
        <Lightbulb className="h-3.5 w-3.5" />
        {hintsExhausted
          ? 'All 2 Hints Used'
          : isComplete || turnsUsed >= 3
          ? 'Run Completed'
          : hasDraftAnswer
          ? `Submit & Request Hint ${hintsUsed + 1}`
          : `Submit Reasoning + Hint ${hintsUsed + 1}`}
      </button>
    </div>
  );
}
