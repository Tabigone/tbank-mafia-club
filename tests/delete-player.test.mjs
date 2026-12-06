import { test } from 'node:test';
import assert from 'node:assert/strict';
import { applyAction, demoState, standings } from '../lib/club.ts';

test('Deleting a player hides their club entry while retaining protocols and season results', () => {
  const original = demoState();
  const closed = applyAction(original, { type: 'closeSeason', seasonId: 'demo-season' });
  const deleted = applyAction(closed, { type: 'deletePlayer', playerId: 'p0' });
  assert.equal(deleted.players.find(p => p.id === 'p0').active, false);
  assert.equal(original.players.find(p => p.id === 'p0').active, true);
  assert.deepEqual(deleted.games, closed.games);
  assert.deepEqual(deleted.seasons, closed.seasons);
  assert.deepEqual(standings(deleted, 'demo-season'), standings(closed, 'demo-season'));
  assert.throws(() => applyAction(deleted, { type: 'deletePlayer', playerId: 'p0' }), /не найден/);
  assert.throws(() => applyAction(deleted, { type: 'deletePlayer', playerId: 'unknown' }), /не найден/);
});

test('Deleted players cannot join new games but their existing protocols can be corrected', () => {
  const original = demoState();
  const deleted = applyAction(original, { type: 'deletePlayer', playerId: 'p0' });
  const game = structuredClone(deleted.games.find(g => g.entries.some(e => e.playerId === 'p0')));
  game.comment = 'Исправление протокола';
  const edited = applyAction(deleted, { type: 'saveGame', game });
  assert.equal(edited.games.find(g => g.id === game.id).comment, game.comment);
  assert.deepEqual(standings(deleted, 'demo-season'), standings(original, 'demo-season'));
  game.id = 'new-game';
  assert.throws(() => applyAction(deleted, { type: 'saveGame', game }), /Удалённого игрока/);
  assert.throws(() => applyAction(deleted, { type: 'addMembers', seasonId: 'demo-season', playerIds: ['p0'] }), /не найден/);
});

