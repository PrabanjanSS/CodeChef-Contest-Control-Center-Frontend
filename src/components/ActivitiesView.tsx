import React, { useState } from 'react';
import { ListFilter, Search, Clock, Shield, Calendar } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function ActivitiesView() {
  const { activities } = useApp();

  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('');

  // Extract unique actions for filter options
  const actions = Array.from(new Set(activities.map(a => a.action)));

  const filtered = activities.filter(act => {
    if (search && !act.username.toLowerCase().includes(search.toLowerCase()) &&
        !act.action.toLowerCase().includes(search.toLowerCase())) {
      return false;
    }
    if (actionFilter && act.action !== actionFilter) {
      return false;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      
      {/* Search & Filter bar */}
      <div className="glass-panel p-5 rounded-3xl flex flex-wrap gap-4 items-center justify-between">
        <div className="flex flex-wrap gap-4 items-center flex-1">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-500" />
            <input
              type="text"
              placeholder="Search actor or action..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-brand-bg/50 border border-brand-border rounded-xl pl-9 pr-4 py-2 text-xs text-white outline-none focus:border-brand-violet transition-colors"
            />
          </div>

          <select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="bg-brand-bg border border-brand-border text-white text-xs rounded-xl px-3 py-2 outline-none focus:border-brand-violet"
          >
            <option value="">All Action Types</option>
            {actions.map((act, i) => (
              <option key={i} value={act}>{act}</option>
            ))}
          </select>
        </div>

        <div className="flex items-center space-x-1.5 text-xs text-brand-cyan font-bold uppercase tracking-wider">
          <ListFilter className="h-4 w-4" />
          <span>Audit Timeline</span>
        </div>
      </div>

      {/* Audit Log Timeline */}
      <div className="glass-panel p-8 rounded-3xl relative">
        
        {/* Continuous Timeline vertical line */}
        <div className="absolute left-[37px] top-10 bottom-10 w-0.5 bg-brand-border/60 z-0" />

        <div className="space-y-8 z-10 relative">
          {filtered.map((act, i) => (
            <div key={act.id} className="flex items-start space-x-6">
              
              {/* Timeline dot */}
              <div className="bg-brand-bg border-2 border-brand-violet h-7 w-7 rounded-full flex items-center justify-center z-10 text-white shrink-0 shadow-glow shadow-brand-violet/20">
                <Clock className="h-3 w-3 text-brand-violet" />
              </div>

              {/* Log Details Card */}
              <div className="flex-1 bg-brand-card/25 border border-brand-border/40 p-5 rounded-2xl flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm font-bold text-white tracking-wide">{act.action}</span>
                    <span className="text-[10px] bg-brand-violet/15 text-brand-violet border border-brand-violet/25 px-2 py-0.5 rounded-full font-semibold uppercase font-mono">
                      #{act.id}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 mt-1.5">
                    User <strong className="text-brand-cyan font-bold">{act.username}</strong> triggered state changes.
                    {act.details && (
                      <span className="block mt-2 bg-brand-bg/50 border border-brand-border/30 rounded-xl p-2.5 font-mono text-[10px] text-gray-400 max-w-lg overflow-x-auto">
                        {JSON.stringify(act.details, null, 2)}
                      </span>
                    )}
                  </p>
                </div>
                
                <div className="flex items-center space-x-4 shrink-0 text-right sm:text-left text-xs text-gray-500">
                  <div className="flex items-center space-x-1.5">
                    <Calendar className="h-4.5 w-4.5 text-brand-cyan" />
                    <span>
                      {new Date(act.created_at).toLocaleString([], {
                        month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit'
                      })}
                    </span>
                  </div>
                </div>
              </div>

            </div>
          ))}

          {filtered.length === 0 && (
            <p className="text-center text-xs text-gray-500 py-12">No activity events matching filters.</p>
          )}
        </div>
      </div>

    </div>
  );
}
