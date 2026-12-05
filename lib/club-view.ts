import type { ClubState, Game, Role } from './club.ts';

export const clubViews = ['rating', 'games', 'players', 'seasons'] as const;
export type ClubView = (typeof clubViews)[number];
export type ClubRoute = { view: ClubView; seasonId?: string; itemId?: string };
export const defaultRoute: ClubRoute = { view: 'rating' };

export function parseClubRoute(hash: string): ClubRoute {
  const match = hash.match(/^#([a-z]+)(?:\/([^/?#]+))?(?:\?([^#]*))?$/);
  if (!match || !clubViews.includes(match[1] as ClubView)) return defaultRoute;
  const view = match[1] as ClubView;
  const seasonId = new URLSearchParams(match[3]).get('season') || undefined;
  let itemId: string | undefined;
  if (match[2] && (view === 'games' || view === 'players')) {
    try { itemId = decodeURIComponent(match[2]); } catch { return { view, seasonId }; }
  }
  return { view, seasonId, itemId };
}

export function clubHref({ view, itemId, seasonId }: ClubRoute): string {
  const item = itemId && (view === 'games' || view === 'players') ? '/' + encodeURIComponent(itemId) : '';
  return '#' + view + item + (seasonId ? '?' + new URLSearchParams({ season: seasonId }) : '');
}

export function activeSeason(state: ClubState, route: ClubRoute) {
  const gameSeason = route.view === 'games' && route.itemId
    ? state.games.find(g => g.id === route.itemId)?.seasonId
    : undefined;
  return state.seasons.find(s => s.id === (gameSeason || route.seasonId))
    ?? state.seasons.find(s => !s.closedAt)
    ?? state.seasons.at(-1)!;
}

export const winnerLabels = { red: 'Победа города', black: 'Победа мафии', draw: 'Ничья' } as const;

export const nicknameKey = (s: string) => s.trim().toLocaleLowerCase('ru').replaceAll('ё', 'е');

export function gameIndex(games: Game[]) {
  return games.map((game, i) => ({ game, number: i + 1 }))
    .sort((a, b) => b.game.date.localeCompare(a.game.date) || b.number - a.number);
}

export type IndexedGame = ReturnType<typeof gameIndex>[number];

export function filterGames(
  games: IndexedGame[],
  filters: { query: string; winner: string; day: string },
  nick: (id: string) => string,
) {
  const query = nicknameKey(filters.query);
  return games.filter(({ game, number }) =>
    (!filters.winner || game.winner === filters.winner) &&
    (!filters.day || game.date === filters.day) &&
    (!query || number.toString() === query.replace(/^#|^№/, '').trim()
      || game.entries.some(e => nicknameKey(nick(e.playerId)).includes(query)))
  );
}

export function groupGameDays(games: IndexedGame[]) {
  const days = new Map<string, IndexedGame[]>();
  for (const item of games) {
    const day = days.get(item.game.date);
    if (day) day.push(item);
    else days.set(item.game.date, [item]);
  }
  return [...days].map(([day, items]) => ({ day, items }));
}

export function roleHistory(games: IndexedGame[], playerId: string, role?: Role | '') {
  return games.flatMap(item => {
    const entry = item.game.entries.find(e => e.playerId === playerId);
    return entry && (!role || entry.role === role) ? [{ ...item, entry }] : [];
  });
}
