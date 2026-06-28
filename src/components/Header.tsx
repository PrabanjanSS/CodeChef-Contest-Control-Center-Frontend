import React, { useState } from 'react';
import { 
  Database, Wifi, WifiOff, Plus, AlertTriangle, X
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Header() {
  const { 
    isMockMode, setIsMockMode, contests, activeContestId, changeContest, createContest, user, error, setError
  } = useApp();

  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [modalError, setModalError] = useState<string | null>(null);

  const handleCreateContest = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError(null);
    try {
      await createContest(name, description, start, end, 'draft');
      setModalOpen(false);
      setName('');
      setDescription('');
      setStart('');
      setEnd('');
    } catch (err: any) {
      setModalError(err.message || 'Failed to create contest.');
    }
  };

  const isOrganizerOrAdmin = user?.role === 'admin' || user?.role === 'organizer';

  return (
    <header className="glass-panel border-b border-brand-border px-8 py-4 flex flex-col space-y-3 z-10">
      <div className="flex items-center justify-between">
        
        {/* Contest Switcher Dropdown */}
        <div className="flex items-center space-x-4">
          <label className="text-xs font-semibold text-gray-400 uppercase tracking-widest">Active Contest:</label>
          <select
            value={activeContestId || ''}
            onChange={(e) => changeContest(Number(e.target.value))}
            className="bg-brand-bg border border-brand-border text-white text-sm rounded-xl px-4 py-2.5 outline-none focus:border-brand-violet transition-colors font-medium min-w-[240px]"
          >
            {contests.map(c => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          
          {isOrganizerOrAdmin && (
            <button
              onClick={() => setModalOpen(true)}
              className="bg-gradient-to-r from-brand-violet to-brand-pink hover:opacity-90 text-white font-medium rounded-xl p-2.5 flex items-center justify-center transition-all shadow-md"
              title="Create New Contest"
            >
              <Plus className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Connection State Controls */}
        <div className="flex items-center space-x-4">
          
          {/* Connection Toggle Switch */}
          <button
            onClick={() => setIsMockMode(!isMockMode)}
            className={`flex items-center space-x-2.5 px-4 py-2 rounded-2xl border text-xs font-bold transition-all shadow-inner ${
              isMockMode 
                ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30'
                : 'bg-green-500/10 text-green-400 border-green-500/30 text-glow-cyan'
            }`}
          >
            {isMockMode ? (
              <>
                <WifiOff className="h-4 w-4" />
                <span>Mock Mode (Local Data)</span>
              </>
            ) : (
              <>
                <Wifi className="h-4 w-4 animate-pulse" />
                <span>Connected to Backend API</span>
              </>
            )}
          </button>

          <div className="text-right">
            <span className="text-[10px] text-gray-400 font-semibold block uppercase tracking-wider">Access Node</span>
            <span className="text-xs text-brand-cyan font-bold text-glow-cyan">
              {isMockMode ? 'LOCAL_HOST_SANDBOX' : 'EXPRESS_PORT_3000'}
            </span>
          </div>
        </div>
      </div>

      {/* Error / Offline Alert Bar */}
      {error && (
        <div className="flex items-center justify-between bg-yellow-500/15 border border-yellow-500/20 text-yellow-300 px-4 py-2.5 rounded-xl text-xs">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="h-4 w-4 text-yellow-400 animate-bounce" />
            <span>{error}</span>
          </div>
          <button onClick={() => setError(null)} className="text-yellow-400 hover:text-white transition-colors">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Create Contest Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <div className="glass-panel max-w-md w-full p-8 rounded-3xl border border-brand-border relative animate-glow">
            <button 
              onClick={() => setModalOpen(false)}
              className="absolute top-5 right-5 text-gray-400 hover:text-white transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
            <h2 className="text-xl font-bold mb-5 text-white flex items-center space-x-2">
              <Database className="h-5 w-5 text-brand-violet" />
              <span>Create New Contest</span>
            </h2>
            {modalError && (
              <div className="mb-4 p-3 bg-red-500/15 text-red-300 border border-red-500/20 rounded-xl text-xs">
                {modalError}
              </div>
            )}
            <form onSubmit={handleCreateContest} className="space-y-4">
              <div>
                <label className="text-xs text-gray-400 font-bold block mb-1">Contest Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="CodeChef Summer Showdown"
                  className="w-full bg-brand-bg/50 border border-brand-border rounded-xl px-4 py-2.5 text-white outline-none focus:border-brand-violet transition-colors text-sm"
                />
              </div>
              <div>
                <label className="text-xs text-gray-400 font-bold block mb-1">Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Enter details..."
                  className="w-full bg-brand-bg/50 border border-brand-border rounded-xl px-4 py-2.5 text-white outline-none focus:border-brand-violet transition-colors text-sm h-20 resize-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-gray-400 font-bold block mb-1">Start Time</label>
                  <input
                    type="datetime-local"
                    required
                    value={start}
                    onChange={(e) => setStart(e.target.value)}
                    className="w-full bg-brand-bg/50 border border-brand-border rounded-xl px-3 py-2 text-white outline-none focus:border-brand-violet transition-colors text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400 font-bold block mb-1">End Time</label>
                  <input
                    type="datetime-local"
                    required
                    value={end}
                    onChange={(e) => setEnd(e.target.value)}
                    className="w-full bg-brand-bg/50 border border-brand-border rounded-xl px-3 py-2 text-white outline-none focus:border-brand-violet transition-colors text-xs"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full bg-gradient-to-r from-brand-violet to-brand-pink hover:opacity-90 py-3 text-sm font-semibold rounded-xl text-white transition-all shadow-lg mt-2"
              >
                Create Contest
              </button>
            </form>
          </div>
        </div>
      )}
    </header>
  );
}
