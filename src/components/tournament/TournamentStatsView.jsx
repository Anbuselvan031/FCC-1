import React from 'react';
import { Activity, Flame, Zap } from 'lucide-react';
import EmptyState from '../common/EmptyState';

export function TournamentOverallStatsView({ overallStats }) {
  const items = overallStats?.items || [];

  if (items.length === 0) {
    return (
      <EmptyState
        title="No Tournament Statistics Yet"
        message="Overall tournament statistics will appear here as matches are completed."
      />
    );
  }

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="rounded-2xl bg-[#0d1424] border border-slate-800 p-5 sm:p-6 shadow-xl space-y-5">
        <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-800/80">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-orange-400" />
            <h2 className="font-display text-xl sm:text-2xl font-bold uppercase text-white tracking-wide">
              Tournament Overall Statistics
            </h2>
          </div>
          <span className="text-[11px] font-mono text-slate-400">Live CricHeroes Totals</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
          {items.map((stat) => (
            <div
              key={stat.title}
              className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 hover:border-orange-500/35 transition-colors text-center"
            >
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                {stat.title}
              </span>
              <p className="font-mono text-xl sm:text-2xl font-black text-orange-400 mt-1.5">
                {stat.value}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function TournamentBoundaryTrackerView({
  boundaryTracker,
  searchQuery = '',
  teamFilter = 'ALL',
  onClearFilters,
}) {
  const teamsRaw = boundaryTracker?.teams || [];
  const fourLB = boundaryTracker?.fourCounter?.leaderboard || [];
  const sixLB = boundaryTracker?.sixCounter?.leaderboard || [];
  const lastFour = boundaryTracker?.fourCounter?.lastFour;
  const lastSix = boundaryTracker?.sixCounter?.lastSix;

  const q = searchQuery.toLowerCase().trim();
  const teams = teamsRaw.filter((t) => {
    if (teamFilter === 'FCC' && Number(t.teamId) !== 4978895) return false;
    if (teamFilter !== 'ALL' && teamFilter !== 'FCC' && Number(t.teamId) !== Number(teamFilter)) {
      return false;
    }
    if (q && !t.teamName.toLowerCase().includes(q)) return false;
    return true;
  });

  const maxBoundaries = Math.max(...teamsRaw.map((t) => t.totalBoundaries), 1);

  if (teamsRaw.length === 0 && fourLB.length === 0 && sixLB.length === 0) {
    return (
      <EmptyState
        title="No Boundary Data Available"
        message="Boundary tracker details will appear once tournament innings are recorded."
      />
    );
  }

  return (
    <div className="space-y-8 animate-fade-in-up">
      {/* Recent Boundary Highlights */}
      {(lastFour || lastSix) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {lastFour && (
            <div className="p-5 rounded-2xl bg-[#0d1424] border border-slate-800 flex items-center justify-between gap-4">
              <div>
                <span className="text-[10px] font-black uppercase tracking-widest text-amber-400">
                  LATEST TOURNAMENT FOUR
                </span>
                <h3 className="font-display text-xl font-bold text-white mt-1">
                  {lastFour.player_name}
                </h3>
                <p className="text-xs text-slate-400">{lastFour.team_name}</p>
              </div>
              <span className="px-3.5 py-2 rounded-xl bg-amber-500/15 text-amber-400 border border-amber-500/30 font-mono text-lg font-black">
                4s
              </span>
            </div>
          )}
          {lastSix && (
            <div className="p-5 rounded-2xl bg-[#0d1424] border border-slate-800 flex items-center justify-between gap-4">
              <div>
                <span className="text-[10px] font-black uppercase tracking-widest text-orange-400">
                  LATEST TOURNAMENT SIX
                </span>
                <h3 className="font-display text-xl font-bold text-white mt-1">
                  {lastSix.player_name}
                </h3>
                <p className="text-xs text-slate-400">{lastSix.team_name}</p>
              </div>
              <span className="px-3.5 py-2 rounded-xl bg-orange-500/15 text-orange-400 border border-orange-500/30 font-mono text-lg font-black">
                6s
              </span>
            </div>
          )}
        </div>
      )}

      {/* Team Boundary Tracker */}
      <div className="rounded-2xl bg-[#0d1424] border border-slate-800 p-5 sm:p-6 shadow-xl space-y-5">
        <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-800/80">
          <div className="flex items-center gap-2">
            <Flame className="w-5 h-5 text-orange-400" />
            <h2 className="font-display text-xl font-bold uppercase text-white tracking-wide">
              Team Boundary Tracker
            </h2>
          </div>
          <span className="text-xs font-mono text-slate-400">Fours + Sixes</span>
        </div>

        {teams.length === 0 ? (
          <EmptyState
            title="No Matching Teams"
            message="No teams match your current filter."
            actionText="Clear Filters"
            onAction={onClearFilters}
          />
        ) : (
          <div className="space-y-4">
            {teams.map((t, idx) => {
              const isFCC = Number(t.teamId) === 4978895;
              const pct = Math.round((t.totalBoundaries / maxBoundaries) * 100);
              return (
                <div key={t.teamId} className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                    <div className="flex items-center gap-2.5">
                      <span className="text-xs font-mono text-slate-500 w-5">#{idx + 1}</span>
                      <span className={`font-bold ${isFCC ? 'text-orange-400' : 'text-white'}`}>
                        {t.teamName}
                      </span>
                      {isFCC && (
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-black uppercase bg-orange-500/20 text-orange-400 border border-orange-500/30">
                          FCC
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 font-mono text-xs">
                      <span className="text-amber-400">{t.fours} Fours</span>
                      <span className="text-orange-400">{t.sixes} Sixes</span>
                      <span className="font-black text-white">{t.totalBoundaries} Total</span>
                    </div>
                  </div>
                  <div className="w-full h-3 rounded-full bg-slate-900 border border-slate-800 overflow-hidden p-0.5">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${
                        isFCC
                          ? 'bg-gradient-to-r from-orange-600 to-amber-400'
                          : 'bg-gradient-to-r from-slate-600 to-amber-500/80'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Top 4s and Top 6s Players */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {fourLB.length > 0 && (
          <div className="rounded-2xl bg-[#0d1424] border border-slate-800 shadow-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-800/80 flex items-center justify-between bg-slate-900/50">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-400" />
                <h3 className="font-display text-lg font-bold uppercase text-white">Most Fours</h3>
              </div>
              <span className="text-[11px] font-mono text-slate-400">Top Batters</span>
            </div>
            <div className="divide-y divide-slate-800/60">
              {fourLB.map((p) => (
                <div key={p.playerId} className="px-5 py-3 flex items-center justify-between gap-3 text-xs sm:text-sm hover:bg-slate-800/30">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-mono text-slate-500 w-6">#{p.rank}</span>
                    <div className="min-w-0">
                      <p className="font-bold text-white truncate">{p.name}</p>
                      <p className="text-[11px] text-slate-400 truncate">{p.teamName}</p>
                    </div>
                  </div>
                  <span className="font-mono font-black text-amber-400 text-base">{p.totalFours}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {sixLB.length > 0 && (
          <div className="rounded-2xl bg-[#0d1424] border border-slate-800 shadow-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-800/80 flex items-center justify-between bg-slate-900/50">
              <div className="flex items-center gap-2">
                <Flame className="w-4 h-4 text-orange-400" />
                <h3 className="font-display text-lg font-bold uppercase text-white">Most Sixes</h3>
              </div>
              <span className="text-[11px] font-mono text-slate-400">Top Batters</span>
            </div>
            <div className="divide-y divide-slate-800/60">
              {sixLB.map((p) => (
                <div key={p.playerId} className="px-5 py-3 flex items-center justify-between gap-3 text-xs sm:text-sm hover:bg-slate-800/30">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-mono text-slate-500 w-6">#{p.rank}</span>
                    <div className="min-w-0">
                      <p className="font-bold text-white truncate">{p.name}</p>
                      <p className="text-[11px] text-slate-400 truncate">{p.teamName}</p>
                    </div>
                  </div>
                  <span className="font-mono font-black text-orange-400 text-base">{p.totalSixes}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
