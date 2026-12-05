import {
  AlertTriangle,
  Award,
  BookOpen,
  CheckCircle2,
  Compass,
  PlusCircle,
  Sparkles,
  XCircle,
} from 'lucide-react';

const LABEL_CONFIG = {
  'Demonstrated Understanding': {
    badge: 'bg-emerald-100 text-emerald-800 ring-1 ring-emerald-300',
    icon: CheckCircle2,
    iconColor: 'text-emerald-600',
    subtitle: 'Answered correctly before receiving any hint.',
  },
  Developing: {
    badge: 'bg-amber-100 text-amber-800 ring-1 ring-amber-300',
    icon: AlertTriangle,
    iconColor: 'text-amber-600',
    subtitle: 'Answered correctly after receiving one or more hints.',
  },
  'Getting Started': {
    badge: 'bg-rose-100 text-rose-800 ring-1 ring-rose-300',
    icon: XCircle,
    iconColor: 'text-rose-600',
    subtitle: 'Required the worked solution to complete this run.',
  },
};

export function LearningReport({ run, onStartNewRun }) {
  const label = run.understandingLabel || 'Getting Started';
  const cfg = LABEL_CONFIG[label] || LABEL_CONFIG['Getting Started'];
  const LabelIcon = cfg.icon;
  const workedSolution =
    run.referenceSolution || run.report?.conceptExplanation || '';

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-600">
            <Award className="h-4 w-4" />
            Understanding Summary
          </div>
          <h2 className="mt-1.5 text-xl font-bold text-slate-900">
            {run.title}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Completed in {run.turnsUsed}/3 turns • {run.hintsUsed}/2 hints used •{' '}
            {run.clarificationsUsed}/1 clarification used
          </p>
        </div>

        <div className="flex flex-col items-start sm:items-end">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold tracking-wide ${cfg.badge}`}
          >
            <LabelIcon className={`h-4 w-4 ${cfg.iconColor}`} />
            {label}
          </span>
          <span className="mt-1.5 text-xs text-slate-500">{cfg.subtitle}</span>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/50 p-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-800">
            <Sparkles className="h-4 w-4" />
            Assessment Summary
          </div>
          <p className="mt-2 text-sm leading-relaxed text-slate-700">
            {run.report?.strengths ||
              'You engaged with the reasoning exercise.'}
          </p>
        </div>

        <div className="rounded-xl border border-amber-200/80 bg-amber-50/50 p-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-800">
            <AlertTriangle className="h-4 w-4" />
            Areas to Strengthen
          </div>
          <p className="mt-2 text-sm leading-relaxed text-slate-700">
            {run.report?.knowledgeGaps ||
              'Continue practicing boundary tracing on sorted arrays.'}
          </p>
        </div>
      </div>

      {workedSolution && (
        <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/80 p-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-700">
            <BookOpen className="h-4 w-4 text-indigo-600" />
            {run.solutionRevealed
              ? 'Official Reference Solution'
              : 'Concept Summary'}
          </div>
          <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
            {workedSolution}
          </p>
        </div>
      )}

      <div className="mt-4 rounded-xl border border-indigo-200 bg-indigo-50/70 p-4">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-800">
          <Compass className="h-4 w-4" />
          Personalised Next Step
        </div>
        <p className="mt-2 text-sm font-medium leading-relaxed text-indigo-950">
          {run.nextStep}
        </p>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5">
        <p className="text-xs text-slate-500">
          Ready for a fresh challenge? Starting a new run resets all counters to zero.
        </p>
        <button
          type="button"
          onClick={onStartNewRun}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
        >
          <PlusCircle className="h-4 w-4" />
          Start New Run
        </button>
      </div>
    </div>
  );
}
