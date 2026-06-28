import React, { useState } from 'react';
import { Search, SlidersHorizontal, ChevronLeft, ChevronRight, GraduationCap } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function ParticipantsView() {
  const { leaderboard } = useApp();

  // Search & Filter state
  const [search, setSearch] = useState('');
  const [institutionFilter, setInstitutionFilter] = useState('');
  const [solvedMin, setSolvedMin] = useState<string>('');
  const [rankMax, setRankMax] = useState<string>('');
  const [sortField, setSortField] = useState<'rank' | 'solved_count' | 'username'>('rank');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  
  // Pagination
  const [page, setPage] = useState(1);
  const limit = 8;

  // Extract unique institutions for filtering dropdown
  const institutions = Array.from(new Set(leaderboard.map(p => p.institution).filter(Boolean)));

  // Apply filters in memory
  const filtered = leaderboard.filter(row => {
    // Search username
    if (search && !row.username.toLowerCase().includes(search.toLowerCase())) {
      return false;
    }
    // Institution
    if (institutionFilter && row.institution !== institutionFilter) {
      return false;
    }
    // Solved problems threshold
    if (solvedMin && row.solved_count < Number(solvedMin)) {
      return false;
    }
    // Rank threshold
    if (rankMax && row.rank > Number(rankMax)) {
      return false;
    }
    return true;
  });

  // Apply Sorting
  const sorted = [...filtered].sort((a, b) => {
    let valA: any = a[sortField];
    let valB: any = b[sortField];

    if (typeof valA === 'string') {
      valA = valA.toLowerCase();
      valB = valB.toLowerCase();
    }

    if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
    if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
    return 0;
  });

  // Pagination calculation
  const totalItems = sorted.length;
  const totalPages = Math.ceil(totalItems / limit) || 1;
  const paginated = sorted.slice((page - 1) * limit, page * limit);

  const toggleSort = (field: 'rank' | 'solved_count' | 'username') => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
    setPage(1);
  };

  return (
    <div className="space-y-6">
      
      {/* Search & Filter Panel */}
      <div className="glass-panel p-6 rounded-3xl space-y-4">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3.5 top-3 h-4.5 w-4.5 text-gray-500" />
            <input
              type="text"
              placeholder="Search participants..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className="w-full bg-brand-bg/50 border border-brand-border rounded-xl pl-11 pr-4 py-2.5 text-sm text-white outline-none focus:border-brand-violet transition-colors"
            />
          </div>
          <div className="flex items-center space-x-2 text-xs text-brand-cyan font-bold tracking-wider uppercase">
            <SlidersHorizontal className="h-4 w-4" />
            <span>Combined Multi-Level Filter Panel</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-brand-bg/30 p-4 rounded-2xl border border-brand-border/40">
          <div>
            <label className="text-[10px] text-gray-400 font-bold block mb-1">Filter Institution</label>
            <select
              value={institutionFilter}
              onChange={(e) => { setInstitutionFilter(e.target.value); setPage(1); }}
              className="w-full bg-brand-bg/50 border border-brand-border rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-brand-violet transition-colors"
            >
              <option value="">All Institutions</option>
              {institutions.map((inst, i) => (
                <option key={i} value={inst}>{inst}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-[10px] text-gray-400 font-bold block mb-1">Solved Count &ge;</label>
            <input
              type="number"
              min={0}
              placeholder="e.g. 3"
              value={solvedMin}
              onChange={(e) => { setSolvedMin(e.target.value); setPage(1); }}
              className="w-full bg-brand-bg/50 border border-brand-border rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-brand-violet transition-colors"
            />
          </div>
          <div>
            <label className="text-[10px] text-gray-400 font-bold block mb-1">Current Rank &le;</label>
            <input
              type="number"
              min={1}
              placeholder="e.g. 50"
              value={rankMax}
              onChange={(e) => { setRankMax(e.target.value); setPage(1); }}
              className="w-full bg-brand-bg/50 border border-brand-border rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-brand-violet transition-colors"
            />
          </div>
        </div>
      </div>

      {/* Participants Table */}
      <div className="glass-panel rounded-3xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-brand-border bg-brand-card/20 text-gray-400 font-bold uppercase tracking-wider text-xs">
                <th onClick={() => toggleSort('rank')} className="py-4 px-6 cursor-pointer hover:text-white select-none">
                  Rank {sortField === 'rank' && (sortOrder === 'asc' ? '▲' : '▼')}
                </th>
                <th onClick={() => toggleSort('username')} className="py-4 px-6 cursor-pointer hover:text-white select-none">
                  Contestant {sortField === 'username' && (sortOrder === 'asc' ? '▲' : '▼')}
                </th>
                <th className="py-4 px-6">Affiliation / Institution</th>
                <th onClick={() => toggleSort('solved_count')} className="py-4 px-6 cursor-pointer hover:text-white select-none text-center">
                  Solved {sortField === 'solved_count' && (sortOrder === 'asc' ? '▲' : '▼')}
                </th>
                <th className="py-4 px-6 text-right">Penalty Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-border/60">
              {paginated.map((row, index) => (
                <tr key={row.user_id} className="hover:bg-brand-card/30 transition-colors">
                  <td className="py-4.5 px-6 font-mono font-bold text-white">
                    <span className={`inline-flex items-center justify-center h-6 w-6 rounded-md text-xs font-extrabold ${
                      row.rank === 1 ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30' :
                      row.rank === 2 ? 'bg-gray-400/20 text-gray-300 border border-gray-400/30' :
                      row.rank === 3 ? 'bg-amber-600/20 text-amber-500 border border-amber-600/30' :
                      'text-gray-400'
                    }`}>
                      {row.rank}
                    </span>
                  </td>
                  <td className="py-4.5 px-6 font-semibold text-white">{row.username}</td>
                  <td className="py-4.5 px-6 text-gray-400 text-xs">
                    <div className="flex items-center space-x-1.5">
                      <GraduationCap className="h-4 w-4 text-brand-cyan" />
                      <span>{row.institution}</span>
                    </div>
                  </td>
                  <td className="py-4.5 px-6 font-mono font-bold text-center text-brand-cyan text-glow-cyan">
                    {row.solved_count}
                  </td>
                  <td className="py-4.5 px-6 font-mono text-right text-gray-300">{row.penalty} mins</td>
                </tr>
              ))}
              {paginated.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-gray-500 text-xs">
                    No participants matched the filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Table Pagination */}
        <div className="bg-brand-card/10 border-t border-brand-border px-6 py-4 flex items-center justify-between">
          <p className="text-xs text-gray-500">
            Showing <strong className="text-gray-300">{(page - 1) * limit + 1}</strong> to{' '}
            <strong className="text-gray-300">{Math.min(page * limit, totalItems)}</strong> of{' '}
            <strong className="text-gray-300">{totalItems}</strong> entries
          </p>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="p-2 rounded-lg bg-brand-bg border border-brand-border text-gray-400 hover:text-white disabled:opacity-30 disabled:pointer-events-none transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-xs text-gray-400 px-2">Page {page} of {totalPages}</span>
            <button
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="p-2 rounded-lg bg-brand-bg border border-brand-border text-gray-400 hover:text-white disabled:opacity-30 disabled:pointer-events-none transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
