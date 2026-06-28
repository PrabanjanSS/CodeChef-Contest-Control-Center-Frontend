import React, { useState } from 'react';
import { Search, RotateCw, Filter, ShieldCheck, Undo2 } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function SubmissionsView() {
  const { submissions, problems, participants, user, rejudgeSubmission } = useApp();

  const [search, setSearch] = useState('');
  const [verdictFilter, setVerdictFilter] = useState('');
  const [problemFilter, setProblemFilter] = useState('');
  const [activeRejudgeId, setActiveRejudgeId] = useState<number | null>(null);
  
  // Undo support (Bonus Feature)
  const [lastRejudge, setLastRejudge] = useState<{ id: number; previousVerdict: string } | null>(null);

  const isOrganizerOrAdmin = user?.role === 'admin' || user?.role === 'organizer';

  // Helper mappings
  const problemMap = new Map(problems.map(p => [p.id, p]));
  const userMap = new Map(participants.map(p => [p.id, p.username]));

  // Filters
  const filtered = submissions.filter(sub => {
    const username = userMap.get(sub.user_id) || `user_${sub.user_id}`;
    const prob = problemMap.get(sub.problem_id);
    
    // Search username or problem title
    if (search && !username.toLowerCase().includes(search.toLowerCase()) && 
        !(prob && prob.title.toLowerCase().includes(search.toLowerCase()))) {
      return false;
    }
    // Verdict
    if (verdictFilter && sub.verdict !== verdictFilter) {
      return false;
    }
    // Problem
    if (problemFilter && String(sub.problem_id) !== problemFilter) {
      return false;
    }
    return true;
  });

  // Sort: reverse chronological (newest first)
  const sorted = [...filtered].sort((a, b) => 
    new Date(b.submission_time).getTime() - new Date(a.submission_time).getTime()
  );

  const handleRejudge = async (subId: number, currentVerdict: string, newVerdict: string) => {
    try {
      setLastRejudge({ id: subId, previousVerdict: currentVerdict });
      await rejudgeSubmission(subId, newVerdict);
      setActiveRejudgeId(null);
    } catch (err: any) {
      alert(err.message || 'Rejudging failed.');
    }
  };

  const handleUndo = async () => {
    if (!lastRejudge) return;
    try {
      await rejudgeSubmission(lastRejudge.id, lastRejudge.previousVerdict);
      setLastRejudge(null);
    } catch (err: any) {
      alert(err.message || 'Failed to undo rejudge.');
    }
  };

  const getVerdictStyle = (verdict: string) => {
    switch (verdict) {
      case 'accepted':
        return 'bg-green-500/10 text-green-400 border-green-500/25';
      case 'wrong_answer':
        return 'bg-red-500/10 text-red-400 border-red-500/25';
      case 'time_limit_exceeded':
      case 'runtime_error':
        return 'bg-yellow-500/10 text-yellow-400 border-yellow-500/25';
      case 'pending':
      case 'running':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/25 animate-pulse';
      default:
        return 'bg-gray-500/10 text-gray-400 border-gray-500/25';
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Filters Toolbar */}
      <div className="glass-panel p-5 rounded-3xl flex flex-wrap gap-4 items-center justify-between">
        <div className="flex flex-wrap gap-4 items-center flex-1">
          {/* Search box */}
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-500" />
            <input
              type="text"
              placeholder="Search contestant or problem..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-brand-bg/50 border border-brand-border rounded-xl pl-9 pr-4 py-2 text-xs text-white outline-none focus:border-brand-violet transition-colors"
            />
          </div>

          {/* Verdict Filter */}
          <select
            value={verdictFilter}
            onChange={(e) => setVerdictFilter(e.target.value)}
            className="bg-brand-bg border border-brand-border text-white text-xs rounded-xl px-3 py-2 outline-none focus:border-brand-violet"
          >
            <option value="">All Verdicts</option>
            <option value="accepted">Accepted</option>
            <option value="wrong_answer">Wrong Answer</option>
            <option value="time_limit_exceeded">Time Limit Exceeded</option>
            <option value="runtime_error">Runtime Error</option>
            <option value="pending">Pending</option>
          </select>

          {/* Problem Filter */}
          <select
            value={problemFilter}
            onChange={(e) => setProblemFilter(e.target.value)}
            className="bg-brand-bg border border-brand-border text-white text-xs rounded-xl px-3 py-2 outline-none focus:border-brand-violet max-w-xs"
          >
            <option value="">All Problems</option>
            {problems.map(p => (
              <option key={p.id} value={p.id}>{p.title}</option>
            ))}
          </select>
        </div>

        {/* Undo Trigger */}
        {lastRejudge && (
          <button
            onClick={handleUndo}
            className="flex items-center space-x-1.5 text-xs text-brand-pink border border-brand-pink/30 bg-brand-pink/10 hover:bg-brand-pink/20 px-3 py-2 rounded-xl transition-all"
          >
            <Undo2 className="h-4 w-4" />
            <span>Undo Rejudge</span>
          </button>
        )}
      </div>

      {/* Submissions Stream Card */}
      <div className="glass-panel rounded-3xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-brand-border bg-brand-card/20 text-gray-400 font-bold uppercase tracking-wider text-xs">
                <th className="py-4 px-6">ID</th>
                <th className="py-4 px-6">Contestant</th>
                <th className="py-4 px-6">Problem</th>
                <th className="py-4 px-6">Submission Time</th>
                <th className="py-4 px-6">Language</th>
                <th className="py-4 px-6">Verdict</th>
                {isOrganizerOrAdmin && <th className="py-4 px-6 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-border/60">
              {sorted.map(sub => {
                const username = userMap.get(sub.user_id) || `user_${sub.user_id}`;
                const prob = problemMap.get(sub.problem_id);
                return (
                  <tr key={sub.id} className="hover:bg-brand-card/30 transition-colors">
                    <td className="py-4 px-6 font-mono text-xs text-gray-500">#{sub.id}</td>
                    <td className="py-4 px-6 font-semibold text-white">{username}</td>
                    <td className="py-4 px-6 text-gray-200">{prob?.title || 'Unknown Problem'}</td>
                    <td className="py-4 px-6 text-gray-400 text-xs">
                      {new Date(sub.submission_time).toLocaleString()}
                    </td>
                    <td className="py-4 px-6 font-mono text-xs text-gray-300">
                      <span className="bg-brand-bg px-2.5 py-1 border border-brand-border/60 rounded-md">
                        {sub.language}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <span className={`inline-block px-3 py-1 text-xs border rounded-full capitalize font-semibold ${getVerdictStyle(sub.verdict)}`}>
                        {sub.verdict.replace('_', ' ')}
                      </span>
                    </td>
                    
                    {/* Rejudge dropdown for organizers */}
                    {isOrganizerOrAdmin && (
                      <td className="py-4 px-6 text-right relative">
                        {activeRejudgeId === sub.id ? (
                          <div className="flex items-center justify-end space-x-1.5">
                            {['accepted', 'wrong_answer', 'time_limit_exceeded', 'runtime_error'].map(v => (
                              <button
                                key={v}
                                onClick={() => handleRejudge(sub.id, sub.verdict, v)}
                                className={`text-[10px] px-2 py-1 rounded-md font-bold uppercase transition-all ${
                                  v === 'accepted' ? 'bg-green-500/20 text-green-400 border border-green-500/30' :
                                  v === 'wrong_answer' ? 'bg-red-500/20 text-red-400 border border-red-500/30' :
                                  'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                                }`}
                              >
                                {v === 'accepted' ? 'AC' : v === 'wrong_answer' ? 'WA' : v === 'time_limit_exceeded' ? 'TLE' : 'RE'}
                              </button>
                            ))}
                            <button
                              onClick={() => setActiveRejudgeId(null)}
                              className="text-[10px] text-gray-400 hover:text-white px-1.5 py-1 border border-brand-border rounded-md font-semibold"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setActiveRejudgeId(sub.id)}
                            className="text-xs bg-brand-card hover:bg-brand-card-hover border border-brand-border hover:border-brand-violet text-gray-300 hover:text-white px-3 py-1.5 rounded-lg transition-all flex items-center space-x-1 ml-auto"
                          >
                            <RotateCw className="h-3 w-3 text-brand-cyan" />
                            <span>Rejudge</span>
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                );
              })}
              {sorted.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-gray-500 text-xs">
                    No submissions found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
