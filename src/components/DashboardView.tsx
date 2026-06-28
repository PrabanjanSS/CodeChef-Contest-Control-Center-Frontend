import React, { useState, useEffect } from 'react';
import { 
  Users, Code2, AlertCircle, CheckCircle2, Play, Flame, StopCircle, Snowflake, Thermometer, Plus, Clock, FilePlus2, BookOpen
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function DashboardView() {
  const { 
    activeContest, problems, participants, submissions, activities, user, registerSelfForContest,
    startContest, endContest, toggleFreezeMode, addProblem
  } = useApp();

  const [timeText, setTimeText] = useState('00:00:00');
  const [progressPercent, setProgressPercent] = useState(0);
  
  // Modal for adding problems
  const [probModal, setProbModal] = useState(false);
  const [probTitle, setProbTitle] = useState('');
  const [probDiff, setProbDiff] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [probPoints, setProbPoints] = useState(100);
  const [probTime, setProbTime] = useState(1000);
  const [probMem, setProbMem] = useState(256);
  const [probError, setProbError] = useState<string | null>(null);

  // Filter lists for active contest
  const contestProbs = problems.filter(p => p.contest_id === activeContest?.id);
  const contestSubs = submissions.filter(s => s.contest_id === activeContest?.id);
  
  const acceptedSubs = contestSubs.filter(s => s.verdict === 'accepted').length;
  const rejectedSubs = contestSubs.filter(s => s.verdict !== 'accepted' && s.verdict !== 'pending' && s.verdict !== 'running').length;

  const isOrganizerOrAdmin = user?.role === 'admin' || user?.role === 'organizer';
  const isParticipant = user?.role === 'participant';
  const isRegistered = participants.some(p => p.id === user?.id);

  // Countdown timer & Progress bar logic
  useEffect(() => {
    if (!activeContest) return;

    const timer = setInterval(() => {
      const now = new Date().getTime();
      const start = new Date(activeContest.start_time).getTime();
      const end = new Date(activeContest.end_time).getTime();
      
      if (activeContest.status === 'ended' || now > end) {
        setTimeText('CONTEST ENDED');
        setProgressPercent(100);
        clearInterval(timer);
        return;
      }
      
      if (now < start) {
        // Starts in...
        const diff = start - now;
        setTimeText(`Starts in: ${formatDiff(diff)}`);
        setProgressPercent(0);
      } else {
        // Live. Remaining...
        const diff = end - now;
        setTimeText(formatDiff(diff));
        
        const totalDuration = end - start;
        const elapsed = now - start;
        setProgressPercent(Math.min(100, Math.floor((elapsed / totalDuration) * 100)));
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [activeContest]);

  const formatDiff = (diffMs: number): string => {
    const hours = Math.floor(diffMs / 3600000);
    const mins = Math.floor((diffMs % 3600000) / 60000);
    const secs = Math.floor((diffMs % 60000) / 1000);
    return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const handleRegister = async () => {
    try {
      await registerSelfForContest();
      alert('Successfully registered for this contest!');
    } catch (err: any) {
      alert(err.message || 'Registration failed');
    }
  };

  const handleAddProblem = async (e: React.FormEvent) => {
    e.preventDefault();
    setProbError(null);
    try {
      await addProblem(probTitle, probDiff, probPoints, probTime, probMem);
      setProbModal(false);
      setProbTitle('');
      setProbPoints(100);
    } catch (err: any) {
      setProbError(err.message || 'Failed to add problem.');
    }
  };

  if (!activeContest) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center">
        <AlertCircle className="h-12 w-12 text-gray-500 mb-4" />
        <h3 className="text-xl font-bold text-gray-300">No Contest Selected</h3>
        <p className="text-sm text-gray-500 mt-2">Please select an active contest in the header dropdown.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      {/* Contest Status Header Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Countdown Timer Block */}
        <div className="glass-panel p-6 rounded-3xl flex flex-col justify-between border-l-4 border-l-brand-violet relative overflow-hidden">
          <div className="absolute -right-4 -bottom-4 opacity-5 text-white">
            <Clock className="h-32 w-32" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-brand-cyan tracking-widest block mb-1">Time Dimension</span>
            <h3 className="text-sm font-semibold text-gray-400">Time Clock</h3>
          </div>
          <div className="my-5">
            <h1 className="text-3xl font-extrabold tracking-wider text-white text-glow-violet font-mono">{timeText}</h1>
          </div>
          <div>
            <div className="w-full bg-brand-bg/50 h-2 rounded-full overflow-hidden border border-brand-border">
              <div 
                className="bg-gradient-to-r from-brand-violet to-brand-cyan h-full rounded-full transition-all duration-1000" 
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <div className="flex justify-between items-center mt-2">
              <span className="text-[10px] text-gray-500">Progress: {progressPercent}%</span>
              <span className="text-[10px] text-gray-500 capitalize">Status: {activeContest.status}</span>
            </div>
          </div>
        </div>

        {/* Quick Details Block */}
        <div className="glass-panel p-6 rounded-3xl lg:col-span-2 flex flex-col justify-between relative overflow-hidden">
          <div>
            <span className="text-[10px] uppercase font-bold text-brand-cyan tracking-widest block mb-1">Meta Details</span>
            <h2 className="text-xl font-extrabold text-white truncate">{activeContest.name}</h2>
            <p className="text-xs text-gray-400 mt-2 line-clamp-2">{activeContest.description}</p>
          </div>

          {/* Action Controllers */}
          <div className="mt-4 flex flex-wrap gap-3">
            {isParticipant && !isRegistered && (activeContest.status === 'draft' || activeContest.status === 'scheduled') && (
              <button
                onClick={handleRegister}
                className="bg-gradient-to-r from-brand-violet to-brand-pink hover:opacity-90 px-6 py-2.5 rounded-xl text-xs font-bold text-white transition-all shadow-md flex items-center space-x-2 border border-brand-violet/20"
              >
                <Flame className="h-4 w-4" />
                <span>Register for Contest</span>
              </button>
            )}
            
            {isParticipant && isRegistered && (
              <span className="bg-green-500/10 text-green-400 border border-green-500/20 px-4 py-2.5 rounded-xl text-xs font-bold flex items-center space-x-1.5">
                <CheckCircle2 className="h-4 w-4" />
                <span>Registered Participant</span>
              </span>
            )}

            {isOrganizerOrAdmin && (
              <>
                {/* Contest Start/End state operations */}
                {activeContest.status !== 'live' && activeContest.status !== 'ended' && (
                  <button
                    onClick={() => startContest(activeContest.id)}
                    className="bg-green-500/20 hover:bg-green-500/30 text-green-400 border border-green-500/30 px-5 py-2.5 rounded-xl text-xs font-bold transition-colors flex items-center space-x-2"
                  >
                    <Play className="h-4 w-4" />
                    <span>Start Contest (Live)</span>
                  </button>
                )}

                {activeContest.status === 'live' && (
                  <button
                    onClick={() => endContest(activeContest.id)}
                    className="bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/30 px-5 py-2.5 rounded-xl text-xs font-bold transition-colors flex items-center space-x-2"
                  >
                    <StopCircle className="h-4 w-4" />
                    <span>End Contest</span>
                  </button>
                )}

                {/* Freeze Mode toggles */}
                {activeContest.status === 'live' && (
                  <button
                    onClick={() => toggleFreezeMode(!activeContest.freeze_start_time)}
                    className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 border ${
                      activeContest.freeze_start_time
                        ? 'bg-blue-500/20 text-blue-400 border-blue-500/30'
                        : 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30'
                    }`}
                  >
                    {activeContest.freeze_start_time ? (
                      <>
                        <Thermometer className="h-4 w-4" />
                        <span>Disable Freeze Mode (Unfreeze)</span>
                      </>
                    ) : (
                      <>
                        <Snowflake className="h-4 w-4 animate-spin-slow" />
                        <span>Enable Freeze Mode (Freeze)</span>
                      </>
                    )}
                  </button>
                )}

                {/* Add Problem Button */}
                <button
                  onClick={() => setProbModal(true)}
                  className="bg-brand-card hover:bg-brand-card-hover text-white border border-brand-border px-5 py-2.5 rounded-xl text-xs font-bold transition-colors flex items-center space-x-2"
                >
                  <FilePlus2 className="h-4 w-4 text-brand-violet" />
                  <span>Add Problem</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Stats Grids */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {[
          { label: 'Total Participants', value: participants.length, icon: Users, color: 'text-blue-400' },
          { label: 'Total Problems', value: contestProbs.length, icon: BookOpen, color: 'text-yellow-400' },
          { label: 'Total Submissions', value: contestSubs.length, icon: Code2, color: 'text-purple-400' },
          { label: 'Accepted Verdicts', value: acceptedSubs, icon: CheckCircle2, color: 'text-green-400' },
          { label: 'Rejected Verdicts', value: rejectedSubs, icon: AlertCircle, color: 'text-red-400' }
        ].map((stat, i) => {
          const Icon = stat.icon;
          return (
            <div key={i} className="glass-panel p-5 rounded-2xl flex items-center justify-between border-b border-b-brand-border/60">
              <div>
                <span className="text-[10px] text-gray-400 font-semibold block uppercase tracking-wider">{stat.label}</span>
                <span className="text-2xl font-extrabold text-white mt-1 block">{stat.value}</span>
              </div>
              <div className={`p-2.5 rounded-xl bg-brand-bg/40 border border-brand-border/40 ${stat.color}`}>
                <Icon className="h-5 w-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Activities Timeline */}
      <div className="glass-panel p-6 rounded-3xl">
        <h3 className="text-base font-bold text-white mb-4">Recent Control Room Activity</h3>
        <div className="space-y-4">
          {activities.slice(0, 5).map(act => (
            <div key={act.id} className="flex items-start space-x-4 p-3 bg-brand-card/25 border border-brand-border/30 rounded-xl">
              <div className="bg-brand-violet/10 p-2 rounded-xl border border-brand-violet/20 mt-0.5">
                <Flame className="h-4 w-4 text-brand-violet" />
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-center">
                  <h4 className="text-sm font-bold text-gray-200">{act.action}</h4>
                  <span className="text-[10px] text-gray-500">
                    {new Date(act.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <p className="text-xs text-gray-400 mt-1">
                  Action performed by <strong className="text-brand-cyan">{act.username}</strong>
                  {act.details?.contest_id && ` on contest #${act.details.contest_id}`}
                  {act.details?.problem_title && `, problem: ${act.details.problem_title}`}
                </p>
              </div>
            </div>
          ))}
          {activities.length === 0 && (
            <p className="text-center text-xs text-gray-500 py-6">No logs registered yet.</p>
          )}
        </div>
      </div>

      {/* Add Problem Modal */}
      {probModal && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <div className="glass-panel max-w-md w-full p-8 rounded-3xl border border-brand-border relative">
            <button 
              onClick={() => setProbModal(false)}
              className="absolute top-5 right-5 text-gray-400 hover:text-white transition-colors"
            >
              <StopCircle className="h-5 w-5 rotate-45" />
            </button>
            <h2 className="text-xl font-bold mb-5 text-white flex items-center space-x-2">
              <Plus className="h-5 w-5 text-brand-violet" />
              <span>Add Problem to Contest</span>
            </h2>
            {probError && (
              <div className="mb-4 p-3 bg-red-500/15 text-red-300 border border-red-500/20 rounded-xl text-xs">
                {probError}
              </div>
            )}
            <form onSubmit={handleAddProblem} className="space-y-4">
              <div>
                <label className="text-xs text-gray-400 font-bold block mb-1">Problem Title</label>
                <input
                  type="text"
                  required
                  value={probTitle}
                  onChange={(e) => setProbTitle(e.target.value)}
                  placeholder="Invert a Binary Tree"
                  className="w-full bg-brand-bg/50 border border-brand-border rounded-xl px-4 py-2.5 text-white outline-none focus:border-brand-violet transition-colors text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-gray-400 font-bold block mb-1">Difficulty</label>
                  <select
                    value={probDiff}
                    onChange={(e) => setProbDiff(e.target.value as any)}
                    className="w-full bg-brand-bg/50 border border-brand-border rounded-xl px-4 py-2.5 text-white outline-none focus:border-brand-violet transition-colors text-sm"
                  >
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-gray-400 font-bold block mb-1">Points</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={probPoints}
                    onChange={(e) => setProbPoints(Number(e.target.value))}
                    className="w-full bg-brand-bg/50 border border-brand-border rounded-xl px-4 py-2.5 text-white outline-none focus:border-brand-violet transition-colors text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-gray-400 font-bold block mb-1">Time Limit (ms)</label>
                  <input
                    type="number"
                    required
                    step={100}
                    value={probTime}
                    onChange={(e) => setProbTime(Number(e.target.value))}
                    className="w-full bg-brand-bg/50 border border-brand-border rounded-xl px-4 py-2.5 text-white outline-none focus:border-brand-violet transition-colors text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400 font-bold block mb-1">Memory Limit (MB)</label>
                  <input
                    type="number"
                    required
                    step={32}
                    value={probMem}
                    onChange={(e) => setProbMem(Number(e.target.value))}
                    className="w-full bg-brand-bg/50 border border-brand-border rounded-xl px-4 py-2.5 text-white outline-none focus:border-brand-violet transition-colors text-sm"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full bg-gradient-to-r from-brand-violet to-brand-pink hover:opacity-90 py-3 text-sm font-semibold rounded-xl text-white transition-all shadow-lg mt-2"
              >
                Insert Problem
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
