import { useCallback, useEffect, useState } from 'react';
import { api } from './api/client';
import { Navbar } from './components/Navbar';
import { LandingPage } from './components/LandingPage';
import { DashboardPage } from './components/DashboardPage';
import { NewRunPage } from './components/NewRunPage';
import { TutorWorkspace } from './components/TutorWorkspace';

export default function App() {
  const [view, setView] = useState('landing'); // 'landing' | 'dashboard' | 'new-run' | 'workspace'
  const [geminiConfigured, setGeminiConfigured] = useState(true);

  const [problems, setProblems] = useState([]);
  const [topics, setTopics] = useState([]);
  const [difficulties, setDifficulties] = useState([
    'Beginner',
    'Intermediate',
    'Advanced',
  ]);

  const [runs, setRuns] = useState([]);
  const [runsLoading, setRunsLoading] = useState(false);
  const [runsError, setRunsError] = useState('');

  const [activeRun, setActiveRun] = useState(null);
  const [creatingRun, setCreatingRun] = useState(false);
  const [createError, setCreateError] = useState('');

  const [submittingAnswer, setSubmittingAnswer] = useState(false);
  const [workspaceError, setWorkspaceError] = useState('');

  const loadRuns = useCallback(async () => {
    setRunsLoading(true);
    setRunsError('');
    try {
      const data = await api.fetchRuns();
      setRuns(data.runs || []);
    } catch (err) {
      setRunsError(err.message);
    } finally {
      setRunsLoading(false);
    }
  }, []);

  useEffect(() => {
    api
      .checkHealth()
      .then((h) => setGeminiConfigured(Boolean(h.geminiConfigured)))
      .catch(() => setGeminiConfigured(false));

    api
      .fetchProblems()
      .then((data) => {
        setProblems(data.problems || []);
        setTopics(data.topics || []);
        if (data.difficulties) setDifficulties(data.difficulties);
      })
      .catch(() => {});

    loadRuns();
  }, [loadRuns]);

  const handleCreateRun = async (payload = {}) => {
    setCreatingRun(true);
    setCreateError('');
    setWorkspaceError('');
    try {
      const data = await api.createRun(payload);
      setActiveRun(data.run);
      setView('workspace');
      loadRuns();
    } catch (err) {
      setCreateError(err.message);
    } finally {
      setCreatingRun(false);
    }
  };

  const handleSelectRun = async (runId) => {
    setWorkspaceError('');
    try {
      const data = await api.getRun(runId);
      setActiveRun(data.run);
      setView('workspace');
    } catch (err) {
      setRunsError(err.message);
    }
  };

  const handleSubmitAnswer = async (runId, { answer, requestHint }) => {
    setSubmittingAnswer(true);
    setWorkspaceError('');
    try {
      const data = await api.submitAnswer(runId, { answer, requestHint });
      setActiveRun(data.run);
      loadRuns();
      return true;
    } catch (err) {
      setWorkspaceError(err.message);
      return false;
    } finally {
      setSubmittingAnswer(false);
    }
  };

  const handleShowSolution = async (runId) => {
    setSubmittingAnswer(true);
    setWorkspaceError('');
    try {
      const data = await api.showSolution(runId);
      setActiveRun(data.run);
      loadRuns();
      return true;
    } catch (err) {
      setWorkspaceError(err.message);
      return false;
    } finally {
      setSubmittingAnswer(false);
    }
  };

  const handleStartNewRun = () => {
    setActiveRun(null);
    setWorkspaceError('');
    setCreateError('');
    setView('new-run');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar
        currentView={view}
        onNavigate={(nextView) => {
          setView(nextView);
          if (nextView === 'dashboard') loadRuns();
        }}
        activeRun={activeRun}
        geminiConfigured={geminiConfigured}
      />

      <main className="pb-16">
        {view === 'landing' && (
          <LandingPage
            onStartNewRun={handleStartNewRun}
            onOpenDashboard={() => {
              loadRuns();
              setView('dashboard');
            }}
          />
        )}

        {view === 'dashboard' && (
          <DashboardPage
            runs={runs}
            loading={runsLoading}
            error={runsError}
            onRefresh={loadRuns}
            onSelectRun={handleSelectRun}
            onStartNewRun={handleStartNewRun}
          />
        )}

        {view === 'new-run' && (
          <NewRunPage
            problems={problems}
            topics={topics}
            difficulties={difficulties}
            creating={creatingRun}
            error={createError}
            onCreateRun={handleCreateRun}
          />
        )}

        {view === 'workspace' && (
          <TutorWorkspace
            key={activeRun?._id || 'empty'}
            run={activeRun}
            submitting={submittingAnswer}
            error={workspaceError}
            onSubmitAnswer={handleSubmitAnswer}
            onShowSolution={handleShowSolution}
            onStartNewRun={handleStartNewRun}
          />
        )}
      </main>
    </div>
  );
}
