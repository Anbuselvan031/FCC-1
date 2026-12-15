import React, { useState, useMemo } from 'react';
import { Award } from 'lucide-react';
import FilterTabs from '../common/FilterTabs';
import EmptyState from '../common/EmptyState';

const LEADERBOARD_SUBTABS = [
  { id: 'BATTING', label: 'BATTING' },
  { id: 'BOWLING', label: 'BOWLING' },
  { id: 'FIELDING', label: 'FIELDING' },
  { id: 'MVP', label: 'MOST VALUABLE PLAYERS' },
];

function PlayerAvatar({ photo, name, isFCC }) {
  const [failed, setFailed] = useState(false);
  const initials = (name || 'PL')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');

  return (
    <div
      className={`w-9 h-9 rounded-full p-0.5 flex-shrink-0 ${
        isFCC ? 'bg-gradient-to-tr from-orange-600 to-amber-500' : 'bg-slate-800 border border-slate-700'
      }`}
    >
      {photo && !failed ? (
        <img
          src={photo}
          alt={name}
          onError={() => setFailed(true)}
          className="w-full h-full object-cover rounded-full bg-slate-900"
        />
      ) : (
        <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center text-[10px] font-display font-bold text-orange-400">
          {initials}
        </div>
      )}
    </div>
  );
}

export default function TournamentLeaderboardView({
  leaderboard,
  searchQuery = '',
  teamFilter = 'ALL',
  onClearFilters,
}) {
  const [subTab, setSubTab] = useState('BATTING');

  const rawRows = useMemo(() => {
    if (!leaderboard) return [];
    if (subTab === 'BATTING') return leaderboard.batting || [];
    if (subTab === 'BOWLING') return leaderboard.bowling || [];
    if (subTab === 'FIELDING') return leaderboard.fielding || [];
    return leaderboard.mvp || [];
  }, [leaderboard, subTab]);

  const filteredRows = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return rawRows.filter((row) => {
      if (teamFilter === 'FCC' && Number(row.teamId) !== 4978895) return false;
      if (teamFilter !== 'ALL' && teamFilter !== 'FCC' && Number(row.teamId) !== Number(teamFilter)) {
        return false;
      }
      if (!q) return true;
      return (
        (row.name || '').toLowerCase().includes(q) ||
        (row.teamName || '').toLowerCase().includes(q)
      );
    });
  }, [rawRows, searchQuery, teamFilter]);

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <FilterTabs
          tabs={LEADERBOARD_SUBTABS}
          activeTab={subTab}
          onTabChange={setSubTab}
          size="sm"
        />
        <span className="text-xs font-mono text-slate-400">
          Showing {filteredRows.length} ranked players
        </span>
      </div>

      {filteredRows.length === 0 ? (
        <EmptyState
          title="No Leaderboard Entries Found"
          message="No tournament players match your current search or team filter criteria."
          actionText={searchQuery || teamFilter !== 'ALL' ? 'Clear Filters' : null}
          onAction={onClearFilters}
        />
      ) : (
        <div className="rounded-2xl bg-[#0d1424] border border-slate-800 shadow-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-800/80 flex items-center justify-between bg-slate-900/50">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-orange-400" />
              <h2 className="font-display text-lg sm:text-xl font-bold uppercase text-white tracking-wide">
                Tournament {subTab === 'MVP' ? 'MVP' : subTab} Leaders
              </h2>
            </div>
            <span className="text-[11px] font-mono text-slate-400">CricHeroes Live Standings</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 font-bold uppercase text-[11px] bg-slate-950/40">
                  <th className="py-3 px-4 w-12 text-center">#</th>
                  <th className="py-3 px-4">PLAYER</th>
                  {subTab === 'BATTING' && (
                    <>
                      <th className="py-3 px-3 text-center">M</th>
                      <th className="py-3 px-3 text-center">INN</th>
                      <th className="py-3 px-3 text-right">RUNS</th>
                      <th className="py-3 px-3 text-right hidden sm:table-cell">HS</th>
                      <th className="py-3 px-3 text-right hidden md:table-cell">AVG</th>
                      <th className="py-3 px-3 text-right">SR</th>
                      <th className="py-3 px-3 text-center hidden lg:table-cell">4s</th>
                      <th className="py-3 px-3 text-center hidden lg:table-cell">6s</th>
                      <th className="py-3 px-4 text-center hidden md:table-cell">50s</th>
                    </>
                  )}
                  {subTab === 'BOWLING' && (
                    <>
                      <th className="py-3 px-3 text-center">M</th>
                      <th className="py-3 px-3 text-center">INN</th>
                      <th className="py-3 px-3 text-right">OV</th>
                      <th className="py-3 px-3 text-right">WKTS</th>
                      <th className="py-3 px-3 text-right hidden sm:table-cell">ECON</th>
                      <th className="py-3 px-3 text-right hidden md:table-cell">AVG</th>
                      <th className="py-3 px-3 text-right hidden lg:table-cell">SR</th>
                      <th className="py-3 px-4 text-center hidden md:table-cell">MAIDENS</th>
                    </>
                  )}
                  {subTab === 'FIELDING' && (
                    <>
                      <th className="py-3 px-3 text-center">M</th>
                      <th className="py-3 px-3 text-right">DISMISSALS</th>
                      <th className="py-3 px-3 text-right">CATCHES</th>
                      <th className="py-3 px-3 text-right hidden sm:table-cell">CB</th>
                      <th className="py-3 px-3 text-right hidden sm:table-cell">RO</th>
                      <th className="py-3 px-4 text-right hidden md:table-cell">ST</th>
                    </>
                  )}
                  {subTab === 'MVP' && (
                    <>
                      <th className="py-3 px-3 text-center">M</th>
                      <th className="py-3 px-3 text-right hidden sm:table-cell">BATTING</th>
                      <th className="py-3 px-3 text-right hidden sm:table-cell">BOWLING</th>
                      <th className="py-3 px-3 text-right hidden md:table-cell">FIELDING</th>
                      <th className="py-3 px-4 text-right">TOTAL MVP</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-sans">
                {filteredRows.map((row) => {
                  const isFCC = Number(row.teamId) === 4978895;
                  return (
                    <tr
                      key={`${subTab}-${row.playerId}`}
                      className={`transition-colors ${
                        isFCC ? 'bg-orange-500/10 hover:bg-orange-500/15' : 'hover:bg-slate-800/30'
                      }`}
                    >
                      <td className="py-3 px-4 text-center font-mono font-bold text-slate-400">
                        #{row.rank}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3 min-w-[180px]">
                          <PlayerAvatar photo={row.photo} name={row.name} isFCC={isFCC} />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className={`font-bold truncate ${isFCC ? 'text-orange-400' : 'text-white'}`}>
                                {row.name}
                              </span>
                              {isFCC && (
                                <span className="px-1.5 py-0.5 rounded text-[9px] font-black uppercase bg-orange-500/20 text-orange-400 border border-orange-500/30 flex-shrink-0">
                                  FCC
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-slate-400 truncate">{row.teamName}</p>
                          </div>
                        </div>
                      </td>

                      {subTab === 'BATTING' && (
                        <>
                          <td className="py-3 px-3 text-center font-mono text-slate-300">{row.matches}</td>
                          <td className="py-3 px-3 text-center font-mono text-slate-300">{row.innings}</td>
                          <td className="py-3 px-3 text-right font-mono font-black text-orange-400">{row.runs}</td>
                          <td className="py-3 px-3 text-right font-mono text-slate-200 hidden sm:table-cell">{row.highestScore}</td>
                          <td className="py-3 px-3 text-right font-mono text-slate-300 hidden md:table-cell">{row.average}</td>
                          <td className="py-3 px-3 text-right font-mono text-emerald-400">{row.strikeRate}</td>
                          <td className="py-3 px-3 text-center font-mono text-slate-300 hidden lg:table-cell">{row.fours}</td>
                          <td className="py-3 px-3 text-center font-mono text-slate-300 hidden lg:table-cell">{row.sixes}</td>
                          <td className="py-3 px-4 text-center font-mono text-amber-400 hidden md:table-cell">{row.fifties}</td>
                        </>
                      )}

                      {subTab === 'BOWLING' && (
                        <>
                          <td className="py-3 px-3 text-center font-mono text-slate-300">{row.matches}</td>
                          <td className="py-3 px-3 text-center font-mono text-slate-300">{row.innings}</td>
                          <td className="py-3 px-3 text-right font-mono text-slate-300">{row.overs}</td>
                          <td className="py-3 px-3 text-right font-mono font-black text-amber-400">{row.wickets}</td>
                          <td className="py-3 px-3 text-right font-mono text-cyan-400 hidden sm:table-cell">{row.economy}</td>
                          <td className="py-3 px-3 text-right font-mono text-slate-300 hidden md:table-cell">{row.average}</td>
                          <td className="py-3 px-3 text-right font-mono text-slate-300 hidden lg:table-cell">{row.strikeRate}</td>
                          <td className="py-3 px-4 text-center font-mono text-slate-300 hidden md:table-cell">{row.maidens}</td>
                        </>
                      )}

                      {subTab === 'FIELDING' && (
                        <>
                          <td className="py-3 px-3 text-center font-mono text-slate-300">{row.matches}</td>
                          <td className="py-3 px-3 text-right font-mono font-black text-emerald-400">{row.dismissals}</td>
                          <td className="py-3 px-3 text-right font-mono text-slate-200">{row.catches}</td>
                          <td className="py-3 px-3 text-right font-mono text-slate-300 hidden sm:table-cell">{row.caughtBehind}</td>
                          <td className="py-3 px-3 text-right font-mono text-cyan-400 hidden sm:table-cell">{row.runOuts}</td>
                          <td className="py-3 px-4 text-right font-mono text-amber-400 hidden md:table-cell">{row.stumpings}</td>
                        </>
                      )}

                      {subTab === 'MVP' && (
                        <>
                          <td className="py-3 px-3 text-center font-mono text-slate-300">{row.matches}</td>
                          <td className="py-3 px-3 text-right font-mono text-orange-300 hidden sm:table-cell">{row.batting}</td>
                          <td className="py-3 px-3 text-right font-mono text-amber-300 hidden sm:table-cell">{row.bowling}</td>
                          <td className="py-3 px-3 text-right font-mono text-emerald-300 hidden md:table-cell">{row.fielding}</td>
                          <td className="py-3 px-4 text-right font-mono font-black text-orange-400">{row.total}</td>
                        </>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
