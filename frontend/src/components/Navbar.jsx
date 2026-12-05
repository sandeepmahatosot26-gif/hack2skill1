import { BrainCircuit, LayoutDashboard, PlusCircle, Sparkles } from 'lucide-react';

export function Navbar({ currentView, onNavigate, activeRun, geminiConfigured }) {
  const navItems = [
    { id: 'landing', label: 'Overview', icon: Sparkles },
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'new-run', label: 'New Run', icon: PlusCircle },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={() => onNavigate('landing')}
          className="flex items-center gap-2.5 text-left focus:outline-none"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
            <BrainCircuit className="h-5 w-5" />
          </div>
          <div>
            <span className="block text-base font-bold tracking-tight text-slate-900">
              SocraticLab
            </span>
            <span className="block text-[11px] font-medium text-slate-500">
              Interactive Learning Companion
            </span>
          </div>
        </button>

        <nav className="flex items-center gap-1 sm:gap-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = currentView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="hidden sm:inline">{item.label}</span>
              </button>
            );
          })}

          {activeRun && (
            <button
              type="button"
              onClick={() => onNavigate('workspace')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                currentView === 'workspace'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'border border-indigo-200 bg-indigo-50/70 text-indigo-700 hover:bg-indigo-100'
              }`}
            >
              <span className="h-2 w-2 rounded-full bg-current" />
              <span>
                Active Run ({activeRun.turnsUsed}/3)
              </span>
            </button>
          )}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
              geminiConfigured
                ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                : 'bg-amber-50 text-amber-700 ring-1 ring-amber-200'
            }`}
            title={
              geminiConfigured
                ? 'Google Gemini API is configured on the backend'
                : 'Set GEMINI_API_KEY in backend/.env to enable AI evaluation'
            }
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                geminiConfigured ? 'bg-emerald-500' : 'bg-amber-500'
              }`}
            />
            {geminiConfigured ? 'Gemini Connected' : 'API Key Needed'}
          </span>
        </div>
      </div>
    </header>
  );
}
