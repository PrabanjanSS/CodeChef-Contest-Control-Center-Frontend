import React from 'react';
import { Snowflake, Download, Trophy, Flame } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function LeaderboardView() {
  const { leaderboard, problems, activeContest, user } = useApp();

  const contestProbs = problems.filter(p => p.contest_id === activeContest?.id);
  const isOrganizerOrAdmin = user?.role === 'admin' || user?.role === 'organizer';
  const isFrozen = activeContest?.freeze_start_time !== null;

  // Export Leaderboard as CSV (Bonus Feature)
  const exportToCSV = () => {
    const headers = ['Rank', 'Contestant', 'Institution', 'Solved Count', 'Penalty Time'];
    contestProbs.forEach(p => {
      headers.push(p.title);
    });

    const rows = leaderboard.map(row => {
      const data = [
        row.rank,
        row.username,
        row.institution,
        row.solved_count,
        `${row.penalty} mins`
      ];

      contestProbs.forEach(p => {
        const status = row.problem_status[p.id];
        if (status?.solved) {
          data.push(`Solved (+${status.attempts} at ${status.time}m)`);
        } else if (status?.attempts > 0) {
          data.push(`Failed (-${status.attempts})`);
        } else {
          data.push('Unattempted');
        }
      });

      return data.map(val => `"${val}"`).join(',');
    });

    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${activeContest?.name.replace(/\s+/g, '_')}_Leaderboard.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      
      {/* Freeze mode warning banner */}
      {isFrozen && (
        <div className="glass-panel p-6 rounded-3xl bg-blue-500/10 border border-blue-500/25 flex flex-col sm:flex-row items-center justify-between gap-4 animate-glow">
          <div className="flex items-center space-x-4">
            <div className="bg-blue-500/20 p-3 rounded-2xl border border-blue-500/30 animate-spin-slow">
              <Snowflake className="h-6 w-6 text-blue-400" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-blue-300 uppercase tracking-wide">Leaderboard Frozen</h3>
              <p className="text-xs text-gray-400 mt-1">
                {isOrganizerOrAdmin 
                  ? "Showing Live Standings (Contest is currently frozen for participants)" 
                  : "Rankings are frozen. New submissions will not update the leaderboard until unfreeze."}
              </p>
            </div>
          </div>
          <div className="text-[10px] bg-blue-500/20 text-blue-300 font-bold border border-blue-500/35 px-4 py-2 rounded-xl uppercase tracking-widest font-mono">
            {isOrganizerOrAdmin ? "ADMIN_LIVE_FEED" : "FROZEN_MODE_ACTIVE"}
          </div>
        </div>
      )}

      {/* Leaderboard Table Card */}
      <div className="glass-panel rounded-3xl overflow-hidden">
        
        {/* Table Header Controls */}
        <div className="p-6 border-b border-brand-border flex items-center justify-between bg-brand-card/10">
          <div className="flex items-center space-x-2">
            <Trophy className="h-5 w-5 text-yellow-400" />
            <h3 className="text-base font-bold text-white">Dynamic Standings</h3>
          </div>
          
          <button
            onClick={exportToCSV}
            className="flex items-center space-x-1.5 bg-brand-card hover:bg-brand-card-hover border border-brand-border px-4 py-2 rounded-xl text-xs font-semibold text-gray-200 transition-colors"
          >
            <Download className="h-4 w-4 text-brand-cyan" />
            <span>Export CSV</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-brand-border bg-brand-card/20 text-gray-400 font-bold uppercase tracking-wider text-xs">
                <th className="py-4 px-6 text-center w-16">Rank</th>
                <th className="py-4 px-6">Contestant</th>
                <th className="py-4 px-6 text-center w-24">Solved</th>
                <th className="py-4 px-6 text-center w-28">Penalty</th>
                
                {/* Dynamically render problem header columns */}
                {contestProbs.map((p, idx) => (
                  <th key={p.id} className="py-4 px-6 text-center min-w-[120px]" title={p.title}>
                    <span className="block text-[10px] text-gray-500 font-semibold uppercase">Prob {String.fromCharCode(65 + idx)}</span>
                    <span className="block text-xs font-bold text-gray-300 truncate max-w-[100px] mx-auto">{p.title}</span>
                    <span className="block text-[9px] text-brand-cyan font-medium">{p.points} pts</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-border/60">
              {leaderboard.map(row => (
                <tr key={row.user_id} className="hover:bg-brand-card/30 transition-colors">
                  
                  {/* Rank Cell */}
                  <td className="py-4.5 px-6 text-center font-mono">
                    <span className={`inline-flex items-center justify-center h-7 w-7 rounded-lg text-xs font-extrabold ${
                      row.rank === 1 ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30' :
                      row.rank === 2 ? 'bg-gray-400/20 text-gray-300 border border-gray-400/30' :
                      row.rank === 3 ? 'bg-amber-600/20 text-amber-500 border border-amber-600/30' :
                      'text-gray-400 border border-brand-border/40'
                    }`}>
                      {row.rank}
                    </span>
                  </td>

                  {/* Contestant Name */}
                  <td className="py-4.5 px-6">
                    <p className="font-semibold text-white">{row.username}</p>
                    <p className="text-[10px] text-gray-500 truncate max-w-[180px]">{row.institution}</p>
                  </td>

                  {/* Solved Count */}
                  <td className="py-4.5 px-6 text-center font-mono font-bold text-base text-brand-cyan text-glow-cyan">
                    {row.solved_count}
                  </td>

                  {/* Penalty Time */}
                  <td className="py-4.5 px-6 text-center font-mono text-xs text-gray-300">
                    {row.penalty}
                  </td>

                  {/* Individual Problem Status Cells */}
                  {contestProbs.map(p => {
                    const status = row.problem_status[p.id];
                    const isSolved = status?.solved;
                    const hasAttempts = status?.attempts > 0;
                    
                    return (
                      <td key={p.id} className="py-4.5 px-6 text-center">
                        {isSolved ? (
                          <div className="bg-green-500/10 text-green-400 border border-green-500/20 rounded-xl p-2 font-mono text-xs shadow-inner">
                            <span className="block font-bold">+{status.attempts}</span>
                            <span className="block text-[9px] text-green-500/80">{status.time}m</span>
                          </div>
                        ) : hasAttempts ? (
                          <div className="bg-red-500/10 text-red-400 border border-red-500/20 rounded-xl p-2 font-mono text-xs">
                            <span className="block font-bold">-{status.attempts}</span>
                            <span className="block text-[9px] text-red-500/60">WA</span>
                          </div>
                        ) : (
                          <span className="text-gray-600 text-xs font-semibold">-</span>
                        )}
                      </td>
                    );
                  })}

                </tr>
              ))}
              {leaderboard.length === 0 && (
                <tr>
                  <td colSpan={4 + contestProbs.length} className="py-12 text-center text-gray-500 text-xs">
                    No participants registered for this contest yet.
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
