import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  PlusCircle,
  RefreshCw,
} from 'lucide-react';

const LABEL_STYLES = {
  'Demonstrated Understanding':
    'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
  Developing: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200',
  'Getting Started': 'bg-rose-50 text-rose-700 ring-1 ring-rose-200',
};

export function DashboardPage({
  runs,
  loading,
  error,
  onRefresh,
  onSelectRun,
  onStartNewRun,
}) {
  const completedRuns = runs.filter((r) => r.isComplete);
  const understoodCount = completedRuns.filter(
    (r) => r.understandingLabel === 'Demonstrated Understanding'
  ).length;
  const partialCount = completedRuns.filter(
    (r) => r.understandingLabel === 'Developing'
  ).length;
  const notYetCount = completedRuns.filter(
    (r) => r.understandingLabel === 'Getting Started'
  ).length;

  const stats = [
    { label: 'Total Runs', value: runs.length, tone: 'text-slate-900' },
    {
      label: 'Demonstrated Understanding',
      value: understoodCount,
      tone: 'text-emerald-600',
    },
    { label: 'Developing', value: partialCount, tone: 'text-amber-600' },
    { label: 'Getting Started', value: notYetCount, tone: 'text-rose-600' },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Learner Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Review your reasoning sessions, mastery labels, and personalised next steps.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={onStartNewRun}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
          >
            <PlusCircle className="h-4 w-4" />
            Start New Run
          </button>
        </div>
      </div>

      {error && (
        <div className="mt-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {stats.map((s) => (
          <div
            key={s.label}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
          >
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
              {s.label}
            </p>
            <p className={`mt-2 text-3xl font-bold ${s.tone}`}>{s.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="text-base font-semibold text-slate-900">
            Recent Learning Runs
          </h2>
        </div>

        {loading && runs.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            Loading your learning history...
          </div>
        ) : runs.length === 0 ? (
          <div className="p-10 text-center">
            <BookOpen className="mx-auto h-10 w-10 text-slate-300" />
            <h3 className="mt-3 text-sm font-semibold text-slate-900">
              No learning runs yet
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Start your first 3-turn Socratic learning session to see your progress here.
            </p>
            <button
              type="button"
              onClick={onStartNewRun}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Start First Run
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <ul className="divide-y divide-slate-200">
            {runs.map((run) => (
              <li
                key={run._id}
                className="flex flex-col justify-between gap-4 px-6 py-4 transition hover:bg-slate-50/70 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                      {run.topic}
                    </span>
                    <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700">
                      {run.difficulty}
                    </span>
                    {run.isComplete && run.understandingLabel ? (
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          LABEL_STYLES[run.understandingLabel] ||
                          'bg-slate-100 text-slate-700'
                        }`}
                      >
                        <CheckCircle2 className="h-3 w-3" />
                        {run.understandingLabel}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-medium text-sky-700 ring-1 ring-sky-200">
                        <Clock className="h-3 w-3" />
                        In Progress ({run.turnsUsed}/3)
                      </span>
                    )}
                  </div>

                  <h3 className="mt-1.5 truncate text-sm font-semibold text-slate-900">
                    {run.title}
                  </h3>
                  <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">
                    Turns: {run.turnsUsed}/3 • Hints: {run.hintsUsed}/2 • Clarifications:{' '}
                    {run.clarificationsUsed}/1
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectRun(run._id)}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  {run.isComplete ? 'View Report' : 'Resume Run'}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
