import { useState } from 'react';
import { ArrowRight, Shuffle, Sparkles } from 'lucide-react';

export function NewRunPage({
  problems,
  topics,
  difficulties,
  creating,
  error,
  onCreateRun,
}) {
  const [selectedTopic, setSelectedTopic] = useState('Any');
  const [selectedDifficulty, setSelectedDifficulty] = useState('Any');
  const [mode, setMode] = useState('curated'); // 'curated' | 'custom'
  const [customTopic, setCustomTopic] = useState('Computer Science');
  const [customDifficulty, setCustomDifficulty] = useState('Beginner');
  const [customTitle, setCustomTitle] = useState('');
  const [customProblem, setCustomProblem] = useState('');

  const filteredProblems = problems.filter((p) => {
    const topicMatch = selectedTopic === 'Any' || p.topic === selectedTopic;
    const diffMatch =
      selectedDifficulty === 'Any' || p.difficulty === selectedDifficulty;
    return topicMatch && diffMatch;
  });

  const handleCustomSubmit = (e) => {
    e.preventDefault();
    if (customProblem.trim().length < 10) return;
    onCreateRun({
      topic: customTopic.trim() || 'Custom Topic',
      difficulty: customDifficulty,
      title: customTitle.trim() || 'Custom Conceptual Challenge',
      customProblem: customProblem.trim(),
    });
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Start a New Learning Run
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Choose a conceptual challenge or bring your own question. All counters start at zero.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-xs">
          <button
            type="button"
            onClick={() => setMode('curated')}
            className={`rounded-lg px-3.5 py-1.5 text-sm font-medium transition ${
              mode === 'curated'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Curated Challenges
          </button>
          <button
            type="button"
            onClick={() => setMode('custom')}
            className={`rounded-lg px-3.5 py-1.5 text-sm font-medium transition ${
              mode === 'custom'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Custom Question
          </button>
        </div>
      </div>

      {error && (
        <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {mode === 'curated' ? (
        <div className="mt-6 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex flex-wrap gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Topic
                </label>
                <select
                  value={selectedTopic}
                  onChange={(e) => setSelectedTopic(e.target.value)}
                  className="mt-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none"
                >
                  <option value="Any">All Topics</option>
                  {topics.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Difficulty
                </label>
                <select
                  value={selectedDifficulty}
                  onChange={(e) => setSelectedDifficulty(e.target.value)}
                  className="mt-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none"
                >
                  <option value="Any">All Levels</option>
                  {difficulties.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="button"
              disabled={creating}
              onClick={() =>
                onCreateRun({
                  topic: selectedTopic === 'Any' ? undefined : selectedTopic,
                  difficulty:
                    selectedDifficulty === 'Any'
                      ? undefined
                      : selectedDifficulty,
                })
              }
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-50"
            >
              <Shuffle className="h-4 w-4" />
              {creating ? 'Starting Run...' : 'Start Random Match'}
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {filteredProblems.map((p) => (
              <div
                key={p.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-indigo-300 hover:shadow-sm"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                      {p.topic}
                    </span>
                    <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700">
                      {p.difficulty}
                    </span>
                  </div>
                  <h3 className="mt-3 text-base font-semibold text-slate-900">
                    {p.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {p.prompt}
                  </p>
                  {Array.isArray(p.array) && (
                    <p className="mt-2 rounded-lg bg-slate-50 px-2.5 py-1.5 font-mono text-xs text-slate-700">
                      Array: [{p.array.join(', ')}] • Target: {p.target}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  disabled={creating}
                  onClick={() => onCreateRun({ problemId: p.id })}
                  className="mt-5 inline-flex items-center justify-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100 disabled:opacity-50"
                >
                  Start This Challenge
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleCustomSubmit}
          className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                Topic
              </label>
              <input
                type="text"
                value={customTopic}
                onChange={(e) => setCustomTopic(e.target.value)}
                placeholder="e.g., Physics, Algorithms, Economics"
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                Difficulty
              </label>
              <select
                value={customDifficulty}
                onChange={(e) => setCustomDifficulty(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              >
                {difficulties.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Challenge Title (Optional)
            </label>
            <input
              type="text"
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              placeholder="e.g., Understanding Hash Table Collisions"
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="mt-4">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Conceptual Problem Statement
            </label>
            <textarea
              rows={4}
              value={customProblem}
              onChange={(e) => setCustomProblem(e.target.value)}
              placeholder="Enter a conceptual question you want to reason through (minimum 10 characters)..."
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
              required
              minLength={10}
            />
          </div>

          <div className="mt-6 flex justify-end">
            <button
              type="submit"
              disabled={creating || customProblem.trim().length < 10}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-50"
            >
              <Sparkles className="h-4 w-4" />
              {creating ? 'Creating Run...' : 'Begin Learning Run'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
