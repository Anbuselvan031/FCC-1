// Client-side service for Fahrenheit T25 League Tournament Season 1 (CricHeroes Tournament ID: 2283563)
// Retrieves live tournament fixtures and results via the dedicated /api/tournament integration endpoint.

export const TOURNAMENT_ID = '2283563';

export const TOURNAMENT_METADATA = {
  id: TOURNAMENT_ID,
  name: 'FAHRENHEIT T25 LEAGUE TOURNAMENT SEASON 1 (NOV 2026 – JAN 2027)',
  location: 'Coimbatore',
  totalTeams: 8,
  totalMatches: 28,
  period: '28 November 2026 – 31 January 2027',
};

export const TOURNAMENT_SOURCE_URLS = {
  upcoming:
    'https://cricheroes.com/tournament/2283563/fahrenheit-t25-league-tournament-season-1-nov-2026-jan-2027/matches/upcoming-matches',
  live:
    'https://cricheroes.com/tournament/2283563/fahrenheit-t25-league-tournament-season-1-nov-2026-jan-2027/matches/live-matches',
  past:
    'https://cricheroes.com/tournament/2283563/fahrenheit-t25-league-tournament-season-1-nov-2026-jan-2027/matches/past-matches',
  pointTable:
    'https://cricheroes.com/tournament/2283563/fahrenheit-t25-league-tournament-season-1-nov-2026-jan-2027/point-table',
  leaderboard:
    'https://cricheroes.com/tournament/2283563/fahrenheit-t25-league-tournament-season-1-nov-2026-jan-2027/leaderboard',
  overallStats:
    'https://cricheroes.com/tournament/2283563/fahrenheit-t25-league-tournament-season-1-nov-2026-jan-2027/stats/overall-stats',
  boundaryTracker:
    'https://cricheroes.com/tournament/2283563/fahrenheit-t25-league-tournament-season-1-nov-2026-jan-2027/stats/boundary-tracker',
};

export const tournamentService = {
  async getTournamentMatches() {
    const res = await fetch('/api/tournament', {
      headers: { Accept: 'application/json' },
    });

    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      throw new Error('Live tournament integration endpoint unavailable.');
    }

    const data = await res.json();
    if (!res.ok || !data?.ok) {
      throw new Error(data?.error || `HTTP ${res.status} while fetching CricHeroes tournament data`);
    }

    return data;
  },
};

export default tournamentService;
