import React from 'react';
import { BarChart3, PieChart, Activity, Code2, AlertTriangle, BookOpen } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function AnalyticsView() {
  const { submissions, problems, activeContest } = useApp();

  const contestSubs = submissions.filter(s => s.contest_id === activeContest?.id);
  const totalSubs = contestSubs.length;

  // 1. Verdict Statistics
  const verdicts = {
    accepted: contestSubs.filter(s => s.verdict === 'accepted').length,
    wrong_answer: contestSubs.filter(s => s.verdict === 'wrong_answer').length,
    time_limit_exceeded: contestSubs.filter(s => s.verdict === 'time_limit_exceeded').length,
    runtime_error: contestSubs.filter(s => s.verdict === 'runtime_error').length,
    pending: contestSubs.filter(s => s.verdict === 'pending' || s.verdict === 'running').length
  };

  // 2. Language Statistics
  const languages: { [key: string]: number } = {};
  contestSubs.forEach(s => {
    languages[s.language] = (languages[s.language] || 0) + 1;
  });

  // 3. Problem Statistics (Success Rates)
  const contestProbs = problems.filter(p => p.contest_id === activeContest?.id);
  const problemStats = contestProbs.map(p => {
    const probSubs = contestSubs.filter(s => s.problem_id === p.id);
    const solved = probSubs.filter(s => s.verdict === 'accepted').length;
    const rate = probSubs.length > 0 ? Math.round((solved / probSubs.length) * 100) : 0;
    
    return {
      title: p.title,
      total: probSubs.length,
      solved,
      rate
    };
  });

  // SVG Chart Calculations
  const maxLangCount = Math.max(...Object.values(languages), 1);
  const maxVerdictCount = Math.max(...Object.values(verdicts), 1);

  return (
    <div className="space-y-6">
      
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Total Submission volume */}
        <div className="glass-panel p-6 rounded-3xl relative overflow-hidden">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider block">Submission Volume</span>
              <h2 className="text-3xl font-extrabold text-white mt-1">{totalSubs}</h2>
              <p className="text-xs text-gray-500 mt-2">Total compiled solutions sent to the judge</p>
            </div>
            <div className="bg-brand-violet/10 p-2.5 rounded-xl border border-brand-violet/20 text-brand-violet">
              <Activity className="h-5 w-5" />
            </div>
          </div>
        </div>

        {/* Global Acceptance Rate */}
        <div className="glass-panel p-6 rounded-3xl relative overflow-hidden">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider block">Judge Success Rate</span>
              <h2 className="text-3xl font-extrabold text-green-400 mt-1">
                {totalSubs > 0 ? Math.round((verdicts.accepted / totalSubs) * 100) : 0}%
              </h2>
              <p className="text-xs text-gray-500 mt-2">{verdicts.accepted} solutions accepted globally</p>
            </div>
            <div className="bg-green-500/10 p-2.5 rounded-xl border border-green-500/20 text-green-400">
              <PieChart className="h-5 w-5" />
            </div>
          </div>
        </div>

        {/* Problem count */}
        <div className="glass-panel p-6 rounded-3xl relative overflow-hidden">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider block">Contest Scope</span>
              <h2 className="text-3xl font-extrabold text-brand-cyan mt-1">{contestProbs.length}</h2>
              <p className="text-xs text-gray-500 mt-2">Active tasks configured on the compiler</p>
            </div>
            <div className="bg-brand-cyan/10 p-2.5 rounded-xl border border-brand-cyan/20 text-brand-cyan">
              <BookOpen className="h-5 w-5" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Verdict Distribution Chart */}
        <div className="glass-panel p-6 rounded-3xl">
          <div className="flex items-center space-x-2 mb-6">
            <AlertTriangle className="h-5 w-5 text-brand-violet" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Verdict Analytics</h3>
          </div>

          <div className="space-y-4">
            {[
              { label: 'Accepted (AC)', count: verdicts.accepted, color: 'bg-green-500' },
              { label: 'Wrong Answer (WA)', count: verdicts.wrong_answer, color: 'bg-red-500' },
              { label: 'Time Limit Exceeded (TLE)', count: verdicts.time_limit_exceeded, color: 'bg-yellow-500' },
              { label: 'Runtime Error (RE)', count: verdicts.runtime_error, color: 'bg-orange-500' },
              { label: 'Pending/Judging', count: verdicts.pending, color: 'bg-blue-500' }
            ].map((v, i) => {
              const pct = Math.round((v.count / maxVerdictCount) * 100);
              return (
                <div key={i} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-gray-300">{v.label}</span>
                    <span className="text-white font-mono">{v.count} ({totalSubs > 0 ? Math.round((v.count / totalSubs) * 100) : 0}%)</span>
                  </div>
                  <div className="w-full bg-brand-bg/50 h-2 rounded-full overflow-hidden border border-brand-border">
                    <div className={`${v.color} h-full rounded-full transition-all duration-1000`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Programming Languages Chart */}
        <div className="glass-panel p-6 rounded-3xl">
          <div className="flex items-center space-x-2 mb-6">
            <Code2 className="h-5 w-5 text-brand-cyan" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Compiler Languages</h3>
          </div>

          <div className="space-y-5">
            {Object.keys(languages).map((lang, i) => {
              const count = languages[lang];
              const pct = Math.round((count / maxLangCount) * 100);
              return (
                <div key={i} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-gray-300 uppercase font-mono">{lang}</span>
                    <span className="text-white font-mono">{count} submissions</span>
                  </div>
                  <div className="w-full bg-brand-bg/50 h-2.5 rounded-full overflow-hidden border border-brand-border">
                    <div className="bg-gradient-to-r from-brand-violet to-brand-cyan h-full rounded-full transition-all duration-1000" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
            {Object.keys(languages).length === 0 && (
              <p className="text-center text-xs text-gray-500 py-12">No language analytics registered yet.</p>
            )}
          </div>
        </div>
      </div>

      {/* Problem Performance List */}
      <div className="glass-panel p-6 rounded-3xl">
        <div className="flex items-center space-x-2 mb-6">
          <BarChart3 className="h-5 w-5 text-brand-pink" />
          <h3 className="text-sm font-bold text-white uppercase tracking-wider font-semibold">Problem Success Rates</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {problemStats.map((p, i) => (
            <div key={i} className="bg-brand-card/25 border border-brand-border/40 p-5 rounded-2xl flex flex-col justify-between">
              <div>
                <h4 className="text-sm font-bold text-white truncate">{p.title}</h4>
                <p className="text-[10px] text-gray-500 mt-1 uppercase tracking-wider font-semibold">Success Performance</p>
              </div>

              {/* Progress gauge circle */}
              <div className="my-6 flex items-center justify-center">
                <div className="relative h-24 w-24 flex items-center justify-center">
                  <svg className="absolute inset-0 transform -rotate-90" viewBox="0 0 36 36">
                    <path
                      className="text-brand-bg/40 stroke-current"
                      strokeWidth="3"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                    <path
                      className="text-brand-violet stroke-current"
                      strokeDasharray={`${p.rate}, 100`}
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                  </svg>
                  <div className="text-center">
                    <span className="text-lg font-extrabold text-white font-mono">{p.rate}%</span>
                    <span className="block text-[8px] text-gray-400 uppercase tracking-widest">Rate</span>
                  </div>
                </div>
              </div>

              <div className="flex justify-between text-xs text-gray-400 border-t border-brand-border/30 pt-3">
                <span>Submissions: <strong>{p.total}</strong></span>
                <span>Solved: <strong>{p.solved}</strong></span>
              </div>
            </div>
          ))}
          {problemStats.length === 0 && (
            <p className="text-center text-xs text-gray-500 py-6 col-span-3">No problems configured on this contest.</p>
          )}
        </div>
      </div>

    </div>
  );
}
