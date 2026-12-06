import { test } from 'node:test';
import assert from 'node:assert/strict';
import { applyAction, demoState, standings, nominations } from '../lib/club.ts';

test('Deleting a game removes its points and nominations and recalculates season Ci', () => {
  const original = demoState();
  original.games = [structuredClone(original.games[0])];
  const game = original.games[0];
  const second = structuredClone(game); second.id = 'second';
  game.entries[0].extra = 10;
  original.games.push(second);
  const before = standings(original, game.seasonId).find(r => r.playerId === game.entries[0].playerId);
  const deleted = applyAction(original, { type: 'deleteGame', gameId: game.id });
  const after = standings(deleted, game.seasonId).find(r => r.playerId === game.entries[0].playerId);
  assert.equal(after.games, 1);
  assert.equal(after.extra, second.entries[0].extra);
  assert.ok(after.ci < before.ci);
  assert.ok(after.compensation < before.compensation);
  const expected = structuredClone(original); expected.games = [second];
  assert.deepEqual(standings(deleted, game.seasonId), standings(expected, game.seasonId));
  assert.deepEqual(nominations(deleted, game.seasonId), nominations(expected, game.seasonId));
  assert.equal(original.games.length, 2);
  assert.equal(deleted.audit.length, original.audit.length + 1);
});

test('Deleting the final game clears its season participants without affecting other seasons or club players', () => {
  const original = demoState();
  const game = structuredClone(original.games[0]); game.id = 'only-game'; game.seasonId = 'new-season';
  original.seasons.push({ id: 'new-season', name: 'Новый сезон', openedAt: '2026-12-04', closedAt: null, members: game.entries.map(e => e.playerId) });
  original.games.push(game);
  const deleted = applyAction(original, { type: 'deleteGame', gameId: game.id });
  assert.deepEqual(deleted.games, original.games.filter(g => g.id !== game.id));
  assert.deepEqual(deleted.seasons[0], original.seasons[0]);
  assert.deepEqual(deleted.players, original.players);
  assert.deepEqual(deleted.seasons.at(-1).members, []);
  assert.deepEqual(standings(deleted, 'new-season'), []);
  assert.throws(() => applyAction(deleted, { type: 'deleteGame', gameId: game.id }), /не найдена/);
});

test('Finalized seasons reject game deletion until reopened', () => {
  const original = demoState();
  const closed = applyAction(original, { type: 'closeSeason', seasonId: 'demo-season' });
  assert.throws(() => applyAction(closed, { type: 'deleteGame', gameId: closed.games[0].id }), /закрыт/);
  const reopened = applyAction(closed, { type: 'reopenSeason', seasonId: 'demo-season' });
  assert.equal(applyAction(reopened, { type: 'deleteGame', gameId: reopened.games[0].id }).games.length, reopened.games.length - 1);
});

