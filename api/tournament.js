const TOURNAMENT_ID = '2283563';
const TOURNAMENT_SLUG = 'fahrenheit-t25-league-tournament-season-1-nov-2026-jan-2027';

export const CRICHEROES_TOURNAMENT_URLS = {
  upcoming: `https://cricheroes.com/tournament/${TOURNAMENT_ID}/${TOURNAMENT_SLUG}/matches/upcoming-matches`,
  live: `https://cricheroes.com/tournament/${TOURNAMENT_ID}/${TOURNAMENT_SLUG}/matches/live-matches`,
  past: `https://cricheroes.com/tournament/${TOURNAMENT_ID}/${TOURNAMENT_SLUG}/matches/past-matches`,
  pointTable: `https://cricheroes.com/tournament/${TOURNAMENT_ID}/${TOURNAMENT_SLUG}/point-table`,
  leaderboard: `https://cricheroes.com/tournament/${TOURNAMENT_ID}/${TOURNAMENT_SLUG}/leaderboard`,
  overallStats: `https://cricheroes.com/tournament/${TOURNAMENT_ID}/${TOURNAMENT_SLUG}/stats/overall-stats`,
  boundaryTracker: `https://cricheroes.com/tournament/${TOURNAMENT_ID}/${TOURNAMENT_SLUG}/stats/boundary-tracker`,
};

const API_HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'api-key': 'cr!CkH3r0s',
  'device-type': 'web',
  'udid': 'web-client-12345',
  'Accept': 'application/json',
};

const HTML_HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function toISTDate(isoStr) {
  if (!isoStr) return null;
  const d = new Date(isoStr);
  if (Number.isNaN(d.getTime())) return null;
  return new Date(d.getTime() + 5.5 * 60 * 60 * 1000);
}

function formatDateIST(isoStr) {
  const ist = toISTDate(isoStr);
  if (!ist) return '--';
  const day = String(ist.getUTCDate()).padStart(2, '0');
  const month = MONTHS[ist.getUTCMonth()];
  const year = ist.getUTCFullYear();
  return `${day} ${month} ${year}`;
}

function formatTimeIST(isoStr) {
  const ist = toISTDate(isoStr);
  if (!ist) return '--';
  let hours = ist.getUTCHours();
  const minutes = String(ist.getUTCMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${hours}:${minutes} ${ampm} IST`;
}

function resolveLogoUrl(logo) {
  if (!logo || typeof logo !== 'string') return '';
  const trimmed = logo.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  return `https://media.cricheroes.in/team_logo/${trimmed}`;
}

function buildMatchSlug(teamA, teamB) {
  return `${teamA || 'team-a'}-vs-${teamB || 'team-b'}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function buildCricHeroesMatchUrl(match, category) {
  const slug = buildMatchSlug(match.team_a, match.team_b);
  const subPath = category === 'past' ? 'scorecard' : category === 'live' ? 'live' : 'summary';
  return `https://cricheroes.com/scorecard/${match.match_id}/individual/${slug}/${subPath}`;
}

function normalizeMatch(raw, category) {
  const innA = Array.isArray(raw.team_a_innings) && raw.team_a_innings.length > 0 ? raw.team_a_innings[0] : null;
  const innB = Array.isArray(raw.team_b_innings) && raw.team_b_innings.length > 0 ? raw.team_b_innings[0] : null;
  const statusLabel = category === 'live' ? 'LIVE' : category === 'past' ? 'COMPLETED' : 'UPCOMING';

  return {
    id: raw.match_id,
    category,
    status: statusLabel,
    matchType: raw.match_type || 'Limited Overs',
    overs: raw.overs || 25,
    ballType: raw.ball_type || 'LEATHER',
    tournamentRound: raw.tournament_round_name || 'League Matches',
    dateTimeRaw: raw.match_start_time || '',
    date: formatDateIST(raw.match_start_time),
    time: formatTimeIST(raw.match_start_time),
    venue: raw.ground_name || 'Coimbatore Ground',
    city: raw.city_name || 'Coimbatore',
    isFCCMatch: Number(raw.team_a_id) === 4978895 || Number(raw.team_b_id) === 4978895,
    teamA: {
      id: raw.team_a_id,
      name: raw.team_a || 'Team A',
      logo: resolveLogoUrl(raw.team_a_logo),
      score: raw.team_a_summary || innA?.summary?.score || '',
      overs: innA?.overs_played || '',
      runs: innA?.total_run ?? null,
      wickets: innA?.total_wicket ?? null,
      runRate: innA?.summary?.rr || '',
    },
    teamB: {
      id: raw.team_b_id,
      name: raw.team_b || 'Team B',
      logo: resolveLogoUrl(raw.team_b_logo),
      score: raw.team_b_summary || innB?.summary?.score || '',
      overs: innB?.overs_played || '',
      runs: innB?.total_run ?? null,
      wickets: innB?.total_wicket ?? null,
      runRate: innB?.summary?.rr || '',
    },
    winningTeamId: raw.winning_team_id ? Number(raw.winning_team_id) : null,
    winningTeam: raw.winning_team || '',
    winBy: raw.win_by || '',
    matchResult: raw.match_result || '',
    result: raw.match_summary?.summary || '',
    toss: raw.toss_details || '',
    target: raw.match_summary?.target && raw.match_summary.target !== '-' ? raw.match_summary.target : '',
    requiredRunRate: raw.match_summary?.rrr && raw.match_summary.rrr !== '0.00' ? raw.match_summary.rrr : '',
    currentInning: raw.current_inning || 0,
    cricHeroesUrl: buildCricHeroesMatchUrl(raw, category),
  };
}

function extractMatchesFromSsrHtml(html) {
  const pushesAll = [...html.matchAll(/self\.__next_f\.push\(\[1,([\s\S]*?)\]\)/g)];
  let stream = '';
  for (const p of pushesAll) {
    try {
      stream += JSON.parse(`[${p[1]}]`)[0];
    } catch {
      stream += p[1];
    }
  }
  const marker = '{"matches":';
  const idx = stream.indexOf(marker);
  if (idx === -1) return null;

  const rest = stream.slice(idx);
  let depth = 0;
  let inStr = false;
  let esc = false;
  for (let i = 0; i < rest.length; i++) {
    const c = rest[i];
    if (esc) { esc = false; continue; }
    if (c === '\\') { esc = true; continue; }
    if (c === '"') { inStr = !inStr; continue; }
    if (!inStr) {
      if (c === '{') depth++;
      else if (c === '}') {
        depth--;
        if (depth === 0) {
          try {
            const parsed = JSON.parse(rest.slice(0, i + 1));
            const list = parsed?.matches?.data;
            if (Array.isArray(list)) return list;
            if (parsed?.matches?.status === false) return [];
            return null;
          } catch {
            return null;
          }
        }
      }
    }
  }
  return null;
}

async function fetchCategoryViaApi(statusCode) {
  const all = [];
  let page = 1;
  while (page <= 5) {
    const url = `https://api.cricheroes.in/api/v1/match/get-tournament-matches/${statusCode}/-1/-1?pagesize=50&tournamentid=${TOURNAMENT_ID}&status=${statusCode}&divisionId=-1&pageno=${page}`;
    const res = await fetch(url, { headers: API_HEADERS, signal: AbortSignal.timeout(10000) });
    if (!res.ok) {
      throw new Error(`CricHeroes API HTTP ${res.status}`);
    }
    const json = await res.json();
    // CricHeroes returns code 20202 ("Check upcoming or past matches.") when 0 matches exist in a tab (e.g. Live)
    if (json.status === false && json.error?.code === 20202) {
      return [];
    }
    if (!json.status || !Array.isArray(json.data)) {
      throw new Error(json.error?.message || 'Unexpected CricHeroes API response');
    }
    all.push(...json.data);
    if (json.data.length < 50 || !json.page?.next) {
      break;
    }
    page++;
  }
  return all;
}

async function fetchCategoryViaSsr(category) {
  const url = CRICHEROES_TOURNAMENT_URLS[category];
  const res = await fetch(url, { headers: HTML_HEADERS, signal: AbortSignal.timeout(10000) });
  if (!res.ok) {
    throw new Error(`CricHeroes SSR HTTP ${res.status}`);
  }
  const html = await res.text();
  const extracted = extractMatchesFromSsrHtml(html);
  if (extracted === null) {
    throw new Error(`Could not parse CricHeroes ${category} page`);
  }
  return extracted;
}

async function fetchCategory(category, statusCode) {
  try {
    const raw = await fetchCategoryViaApi(statusCode);
    return { ok: true, source: 'api', matches: raw.map((m) => normalizeMatch(m, category)) };
  } catch (apiErr) {
    try {
      const raw = await fetchCategoryViaSsr(category);
      return { ok: true, source: 'ssr', matches: raw.map((m) => normalizeMatch(m, category)) };
    } catch (ssrErr) {
      return { ok: false, error: `${apiErr.message}; ${ssrErr.message}`, matches: [] };
    }
  }
}

async function fetchTournamentDetail() {
  try {
    const res = await fetch(
      `https://api.cricheroes.in/api/v1/tournament/get-tournament-detail/${TOURNAMENT_ID}`,
      { headers: API_HEADERS, signal: AbortSignal.timeout(10000) }
    );
    if (!res.ok) return null;
    const json = await res.json();
    if (!json.status || !json.data) return null;
    const d = json.data;
    return {
      id: d.tournament_id,
      name: d.name,
      city: d.city_name || 'Coimbatore',
      totalTeams: Array.isArray(d.teams) && d.teams.length > 0 ? d.teams.length : 8,
      totalMatches: d.match_count || 28,
      ballType: d.ball_type || 'LEATHER',
      tournamentType: d.tournament_type || 'Limited Overs',
      logo: d.tournament_logo || '',
      teams: Array.isArray(d.teams) ? d.teams.map((t) => ({ id: t.team_id, name: t.team_name })) : [],
      grounds: Array.isArray(d.grounds) ? d.grounds.map((g) => g.ground_name) : [],
      counts: {
        upcoming: d.upcoming_matches_count ?? null,
        live: d.live_matches_count ?? 0,
        past: d.past_matches_count ?? null,
      },
    };
  } catch {
    return null;
  }
}

function normalizeStandingRow(row, logoByTeamId = {}) {
  const teamId = Number(row.team_id || row.TeamID);
  const netRrRaw = row.net_rr ?? row['Net RR'] ?? '0.000';
  return {
    teamId,
    teamName: row.team_name || row['Team Name'] || 'Team',
    logo: logoByTeamId[teamId] || '',
    matches: Number(row.matches ?? row.Matches ?? 0),
    won: Number(row.won ?? row.Won ?? 0),
    lost: Number(row.lost ?? row.Lost ?? 0),
    drawn: Number(row.drawn ?? row.Drawn ?? 0),
    tied: Number(row.tied ?? row.Tied ?? 0),
    noResult: Number(row.no_result ?? row['N/R'] ?? 0),
    points: Number(row.points ?? row.Points ?? 0),
    netRunRate: String(netRrRaw),
    forRunsOvers: row.for || row.For || '--',
    againstRunsOvers: row.against || row.Against || '--',
    last5: row.last_5 || row['Last 5'] || '',
    group: row.group || row.Group || 'League Matches',
  };
}

async function fetchPointsTable() {
  try {
    const res = await fetch(
      `https://api.cricheroes.in/api/v1/tournament/get-tournament-standing/${TOURNAMENT_ID}`,
      { headers: API_HEADERS, signal: AbortSignal.timeout(10000) }
    );
    if (!res.ok) {
      throw new Error(`CricHeroes Standing API HTTP ${res.status}`);
    }
    const json = await res.json();
    if (!json.status || !Array.isArray(json.data)) {
      throw new Error(json.error?.message || 'Points table data unavailable');
    }
    return { ok: true, groups: json.data };
  } catch (err) {
    return { ok: false, error: err.message, groups: [] };
  }
}

async function fetchJsonSafe(url) {
  const res = await fetch(url, { headers: API_HEADERS, signal: AbortSignal.timeout(10000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

async function fetchTournamentLeaderboard() {
  try {
    const [batRes, bowlRes, fieldRes, mvpRes] = await Promise.all([
      fetchJsonSafe(`https://api.cricheroes.in/api/v1/leaderboard/get-batting-leaderboard?tournamentId=${TOURNAMENT_ID}&pagesize=30&pageno=1`),
      fetchJsonSafe(`https://api.cricheroes.in/api/v1/leaderboard/get-bowling-leaderboard?tournamentId=${TOURNAMENT_ID}&pagesize=30&pageno=1`),
      fetchJsonSafe(`https://api.cricheroes.in/api/v1/leaderboard/get-fielding-leaderboard?tournamentId=${TOURNAMENT_ID}&pagesize=30&pageno=1`),
      fetchJsonSafe(`https://api.cricheroes.in/api/v1/mvp/get-tournament-player-mvp/${TOURNAMENT_ID}?pagesize=30&pageno=1`),
    ]);

    const batting = (Array.isArray(batRes?.data) ? batRes.data : []).map((r, i) => ({
      rank: r.rank || i + 1,
      playerId: Number(r.player_id),
      name: r.name || 'Player',
      photo: r.profile_photo || '',
      teamId: Number(r.team_id),
      teamName: r.team_name || '',
      matches: Number(r.total_match || 0),
      innings: Number(r.innings || 0),
      runs: Number(r.total_runs || 0),
      highestScore: `${r.highest_run ?? 0}${r.highest_run_with_not_out || ''}`,
      average: r.average ?? '--',
      strikeRate: r.strike_rate ?? '--',
      fours: Number(r['4s'] || 0),
      sixes: Number(r['6s'] || 0),
      fifties: Number(r['50s'] || 0),
      centuries: Number(r['100s'] || 0),
      ballsFaced: Number(r.ball_faced || 0),
    }));

    const bowling = (Array.isArray(bowlRes?.data) ? bowlRes.data : []).map((r, i) => ({
      rank: r.rank || i + 1,
      playerId: Number(r.player_id),
      name: r.name || 'Player',
      photo: r.profile_photo || '',
      teamId: Number(r.team_id),
      teamName: r.team_name || '',
      matches: Number(r.total_match || 0),
      innings: Number(r.innings || 0),
      overs: String(r.overs || '0.0'),
      wickets: Number(r.total_wickets || 0),
      runs: Number(r.runs || 0),
      maidens: Number(r.maidens || 0),
      economy: r.economy ?? '--',
      average: r.avg ?? '--',
      strikeRate: r.SR ?? '--',
      bestWickets: Number(r.highest_wicket || 0),
    }));

    const fielding = (Array.isArray(fieldRes?.data) ? fieldRes.data : []).map((r, i) => ({
      rank: r.rank || i + 1,
      playerId: Number(r.player_id),
      name: r.name || 'Player',
      photo: r.profile_photo || '',
      teamId: Number(r.team_id),
      teamName: r.team_name || '',
      matches: Number(r.total_match || 0),
      dismissals: Number(r.total_dismissal || 0),
      catches: Number(r.catches || 0),
      caughtBehind: Number(r.caught_behind || 0),
      runOuts: Number(r.run_outs || 0),
      stumpings: Number(r.stumpings || 0),
    }));

    const mvp = (Array.isArray(mvpRes?.data) ? mvpRes.data : []).map((r, i) => ({
      rank: r.rank || i + 1,
      playerId: Number(r.player_id),
      name: r.name || 'Player',
      photo: r.profile_photo || '',
      teamId: Number(r.team_id),
      teamName: r.team_name || '',
      matches: Number(r.matches || 0),
      batting: r.batting ?? '0.000',
      bowling: r.bowling ?? '0.000',
      fielding: r.fielding ?? '0.000',
      total: r.total ?? '0.000',
    }));

    return {
      ok: Boolean(batRes?.status || bowlRes?.status || fieldRes?.status || mvpRes?.status),
      batting,
      bowling,
      fielding,
      mvp,
    };
  } catch (err) {
    return { ok: false, error: err.message, batting: [], bowling: [], fielding: [], mvp: [] };
  }
}

async function fetchOverallStats() {
  try {
    const json = await fetchJsonSafe(`https://api.cricheroes.in/api/v1/tournament/get-tournament-statistic/${TOURNAMENT_ID}`);
    if (!json.status || !Array.isArray(json.data?.graph_data)) {
      throw new Error(json.error?.message || 'Overall stats unavailable');
    }
    return { ok: true, items: json.data.graph_data };
  } catch (err) {
    return { ok: false, error: err.message, items: [] };
  }
}

async function fetchBoundaryTracker() {
  try {
    const [teamRes, detailRes] = await Promise.all([
      fetchJsonSafe(`https://api.cricheroes.in/api/v1/special/get-tournament-team-boundary-tracker/${TOURNAMENT_ID}`),
      fetchJsonSafe(`https://api.cricheroes.in/api/v1/special/get-tournament-boundary-tracker-detail/${TOURNAMENT_ID}`),
    ]);

    const teams = (Array.isArray(teamRes?.data) ? teamRes.data : []).map((t) => ({
      teamId: Number(t.team_id),
      teamName: t.team_name || 'Team',
      logo: resolveLogoUrl(t.logo),
      fours: Number(t.total_four || 0),
      sixes: Number(t.total_six || 0),
      totalBoundaries: Number(t.total_four || 0) + Number(t.total_six || 0),
    }));

    const fourCounter = {
      lastFour: detailRes?.data?.four_counter?.last_four || null,
      leaderboard: (detailRes?.data?.four_counter?.leaderboard || []).map((p, i) => ({
        rank: i + 1,
        playerId: Number(p.player_id),
        name: p.player_name || 'Player',
        photo: p.profile_photo || '',
        teamName: p.team_name || '',
        totalFours: Number(p.total_four || 0),
      })),
    };

    const sixCounter = {
      lastSix: detailRes?.data?.six_counter?.last_six || null,
      leaderboard: (detailRes?.data?.six_counter?.leaderboard || []).map((p, i) => ({
        rank: i + 1,
        playerId: Number(p.player_id),
        name: p.player_name || 'Player',
        photo: p.profile_photo || '',
        teamName: p.team_name || '',
        totalSixes: Number(p.total_six || 0),
      })),
    };

    return {
      ok: Boolean(teamRes?.status || detailRes?.status),
      teams,
      fourCounter,
      sixCounter,
    };
  } catch (err) {
    return { ok: false, error: err.message, teams: [], fourCounter: null, sixCounter: null };
  }
}

export async function fetchTournamentPayload() {
  const [detail, upcomingRes, liveRes, pastRes, pointsTableRes, leaderboardRes, overallStatsRes, boundaryTrackerRes] =
    await Promise.all([
      fetchTournamentDetail(),
      fetchCategory('upcoming', 2),
      fetchCategory('live', 1),
      fetchCategory('past', 3),
      fetchPointsTable(),
      fetchTournamentLeaderboard(),
      fetchOverallStats(),
      fetchBoundaryTracker(),
    ]);

  const logoByTeamId = {};
  for (const m of [...upcomingRes.matches, ...liveRes.matches, ...pastRes.matches]) {
    if (m.teamA?.id && m.teamA?.logo) logoByTeamId[Number(m.teamA.id)] = m.teamA.logo;
    if (m.teamB?.id && m.teamB?.logo) logoByTeamId[Number(m.teamB.id)] = m.teamB.logo;
  }

  const normalizedPointsGroups = (pointsTableRes.groups || []).map((grp) => ({
    group: grp.group || 'League Matches',
    standing: (grp.standing || []).map((row) => normalizeStandingRow(row, logoByTeamId)),
  }));

  const anySuccess =
    upcomingRes.ok ||
    liveRes.ok ||
    pastRes.ok ||
    pointsTableRes.ok ||
    leaderboardRes.ok ||
    overallStatsRes.ok ||
    boundaryTrackerRes.ok;

  return {
    ok: anySuccess,
    fetchedAt: new Date().toISOString(),
    sourceUrls: CRICHEROES_TOURNAMENT_URLS,
    detail,
    categories: {
      upcoming: upcomingRes,
      live: liveRes,
      past: pastRes,
    },
    pointsTable: {
      ok: pointsTableRes.ok,
      error: pointsTableRes.error || '',
      groups: normalizedPointsGroups,
    },
    leaderboard: leaderboardRes,
    overallStats: overallStatsRes,
    boundaryTracker: boundaryTrackerRes,
  };
}

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=120');

  if (req.method !== 'GET') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  try {
    const payload = await fetchTournamentPayload();
    const statusCode = payload.ok ? 200 : 502;
    return res.status(statusCode).json(payload);
  } catch (err) {
    return res.status(502).json({
      ok: false,
      fetchedAt: new Date().toISOString(),
      sourceUrls: CRICHEROES_TOURNAMENT_URLS,
      error: err.message || 'Failed to retrieve CricHeroes tournament data',
    });
  }
}
