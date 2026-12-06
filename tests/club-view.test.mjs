import { test } from 'node:test';
import assert from 'node:assert/strict';
import { demoState } from '../lib/club.ts';
import { activeSeason, clubHref, filterGames, gameIndex, groupGameDays, parseClubRoute, roleHistory } from '../lib/club-view.ts';

test('route round trip retains season and detail; invalid hashes do not break navigation', () => {
  const route = { view: 'players', seasonId: 'season A+B', itemId: 'ник/ID' };
  assert.deepEqual(parseClubRoute(clubHref(route)), route);
  assert.equal(parseClubRoute('#rating').view, 'rating');
  assert.equal(parseClubRoute('#outside/other').view, 'rating');
  assert.deepEqual(parseClubRoute('#games/%FF?season=x'), { view: 'games', seasonId: 'x' });
});

test('protocol links resolve the game season; archived season is selectable', () => {
  const s = demoState();
  const old = s.seasons[0];
  old.closedAt = '2026-12-03T22:00:00Z';
  s.seasons.push({ ...old, id: 'new-season', closedAt: null });
  assert.equal(activeSeason(s, { view: 'rating' }).id, 'new-season');
  assert.equal(activeSeason(s, { view: 'rating', seasonId: old.id }).id, old.id);
  assert.equal(activeSeason(s, { view: 'games', itemId: s.games[0].id, seasonId: 'new-season' }).id, old.id);
});

test('archive sorts newest dates first and preserves protocol numbers when filtered', () => {
  const s = demoState();
  s.games[0].date = '2026-12-08';
  const index = gameIndex(s.games);
  assert.equal(index[0].number, 1);
  assert.equal(index[1].number, 12);
  const hits = filterGames(index, { day: '2026-12-03', winner: 'red', query: '№ 12' }, () => '');
  assert.deepEqual(hits.map(item => item.number), [12]);
  const days = groupGameDays(index);
  assert.equal(days[0].day, '2026-12-08');
  assert.equal(days[1].items.length, 3);
  assert.deepEqual(days.flatMap(d => d.items), index);
});

test('game and profile filters use names and actual roles, not just remembered game positions', () => {
  const s = demoState();
  const playerId = s.games[0].entries[2].playerId;
  s.players.find(p => p.id === playerId).nickname = 'Тёмный';
  const index = gameIndex(s.games);
  const games = filterGames(index, { query: ' ТЕМНЫЙ ', winner: '', day: '' }, id => s.players.find(p => p.id === id)?.nickname ?? '');
  assert.ok(games.some(item => item.number === 1));
  assert.ok(games.every(item => item.game.entries.some(e => e.playerId === playerId)));
  const played = roleHistory(index, playerId, 'Шериф');
  assert.ok(played.some(item => item.number === 1));
  assert.ok(played.every(item => item.entry.playerId === playerId && item.entry.role === 'Шериф'));
});

