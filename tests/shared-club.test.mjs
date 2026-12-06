import { test } from 'node:test';
import assert from 'node:assert/strict';
import { initialSharedClub } from '../lib/initial-shared-club.ts';
import { validateGame, applyAction, standings } from '../lib/club.ts';

test('The shared club starts with valid fictional games and retains changes across serialized database reads', () => {
  const state = initialSharedClub();
  assert.equal(state.games.length, 6);
  state.games.forEach(game => validateGame(state, game));
  const game = structuredClone(state.games[0]);
  game.comment = 'Обновление общего протокола';
  const updated = applyAction(state, { type: 'saveGame', game });
  const stored = JSON.parse(JSON.stringify(updated));
  assert.equal(stored.games[0].comment, game.comment);
  assert.notEqual(initialSharedClub().games[0].comment, game.comment);
  assert.deepEqual(standings(stored, state.seasons[0].id), standings(updated, state.seasons[0].id));
});

