import {
  ArrowRight,
  CheckCircle2,
  Compass,
  HelpCircle,
  Lightbulb,
  MessageSquare,
  ShieldCheck,
} from 'lucide-react';

export function LandingPage({ onStartNewRun, onOpenDashboard }) {
  const pillars = [
    {
      icon: MessageSquare,
      title: '3-Turn Guided Reasoning',
      description:
        'Work through each concept in up to 3 structured turns. Finish early if you already demonstrate mastery.',
    },
    {
      icon: HelpCircle,
      title: '1 Neutral Clarification',
      description:
        'When your phrasing is ambiguous, the tutor asks at most one neutral clarifying question before guiding.',
    },
    {
      icon: Lightbulb,
      title: '2 Progressive Hints',
      description:
        'Start with a small nudge that sparks independent thinking, then a focused clue if needed—never spoiling the answer.',
    },
    {
      icon: Compass,
      title: 'Clear Mastery Report',
      description:
        'Every completed run ends with one clear understanding label, strengths & gaps, and one personalised next step.',
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:p-12">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
            <ShieldCheck className="h-3.5 w-3.5" />
            Socratic AI Tutor • Concept-First Learning
          </div>

          <h1 className="mt-5 text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl sm:leading-tight">
            Develop genuine conceptual understanding, one reasoning turn at a time.
          </h1>

          <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
            Instead of handing you final answers, SocraticLab analyses how you think,
            pinpoints misconceptions without judgment, and guides you with progressive
            hints and a personalised next step.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onStartNewRun}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
            >
              Start a Learning Run
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={onOpenDashboard}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              View Learner Dashboard
            </button>
          </div>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {pillars.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-5"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-xs ring-1 ring-slate-200">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-sm font-semibold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-slate-200 pt-6 text-xs font-medium text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            Max 3 learner turns per run
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            Max 2 progressive hints
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            Max 1 neutral clarifying question
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            Fresh counters on every new run
          </span>
        </div>
      </div>
    </div>
  );
}
