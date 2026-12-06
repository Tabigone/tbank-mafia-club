import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ciValue, compensation, standings, demoState, applyAction, validateGame } from '../lib/club.ts';
const copy = v => structuredClone(v);
test('Ci: minimum B, rounding, saturation and longer distance', () => {
  assert.equal(ciValue(1, 1), .1);
  assert.equal(ciValue(10, 2), .2);
  assert.equal(ciValue(10, 6), .4);
  assert.ok(Math.abs(ciValue(14, 3) - .2) < 1e-12);
  assert.equal(ciValue(20, 2), .1);
});
test('Compensation requires a red first kill and a black in best move; victory halves it', () => {
  const g = copy(demoState().games[0]); const p = g.entries[0].playerId;
  assert.equal(compensation(g, .2, p), .2);
  g.winner = 'red'; assert.equal(compensation(g, .2, p), .1);
  g.bestMove = [2, 3, 5]; assert.equal(compensation(g, .2, p), 0);
  g.bestMove = [4, 6]; g.firstKilled = g.entries[3].playerId;
  assert.equal(compensation(g, .2, g.entries[3].playerId), 0);
  g.firstKilled = p; g.winner = 'draw'; assert.equal(compensation(g, .2, p), 0);
});
test('Rating recalculates past compensation across the entire distance', () => {
  const s = demoState(); s.games = [copy(s.games[0])]; const p = s.games[0].entries[0].playerId;
  assert.equal(standings(s, 'demo-season').find(r => r.playerId === p).compensation, .1);
  const repeated = copy(s.games[0]); repeated.id = 'second'; s.games.push(repeated);
  assert.equal(standings(s, 'demo-season').find(r => r.playerId === p).compensation, .4);
});
test('Finalization freezes standings and prevents editing, reopening recalculates', () => {
  const s = demoState(); const closed = applyAction(s, { type: 'closeSeason', seasonId: 'demo-season' });
  assert.ok(closed.seasons[0].snapshot); assert.ok(closed.seasons[0].closedAt);
  assert.deepEqual(standings(closed, 'demo-season'), standings(s, 'demo-season'));
  assert.throws(() => applyAction(closed, { type: 'saveGame', game: closed.games[0] }), /закрыт/);
  const reopened = applyAction(closed, { type: 'reopenSeason', seasonId: 'demo-season' });
  assert.equal(reopened.seasons[0].closedAt, null); assert.equal(reopened.seasons[0].snapshot, undefined);
});
test('Duplicate nicknames, duplicate seats, invalid roles and outsiders are rejected', () => {
  const s = demoState();
  assert.throws(() => applyAction(s, { type: 'addPlayer', seasonId: 'demo-season', nickname: '  ФАНТОМ  ' }), /уже существует/);
  const g = copy(s.games[0]); g.entries[1].playerId = g.entries[0].playerId;
  assert.throws(() => validateGame(s, g), /два места/);
  const g2 = copy(s.games[0]); g2.entries[3].role = 'Мирный'; assert.throws(() => validateGame(s, g2), /6 мирных/);
  const g3 = copy(s.games[0]); g3.entries[0].playerId = 'stranger'; assert.throws(() => validateGame(s, g3), /списка/);
});
test('A new season resets scores and first deaths while preserving players and archive', () => {
  const closed = applyAction(demoState(), { type: 'closeSeason', seasonId: 'demo-season' });
  const next = applyAction(closed, { type: 'createSeason', name: 'Следующий сезон' });
  const table = standings(next, next.seasons.at(-1).id);
  assert.deepEqual(next.seasons.at(-1).members, []);
  assert.equal(table.length, 0);
  assert.equal(next.players.length, 18); assert.equal(next.games.length, 12);
  assert.ok(table.every(r => r.total === 0 && r.ci === 0 && r.games === 0));
  assert.throws(() => applyAction(next, { type: 'reopenSeason', seasonId: 'demo-season' }), /завершите/);
});
test('Correcting nickname keeps the same player identity and past results', () => {
  const s = demoState(); const updated = applyAction(s, { type: 'renamePlayer', playerId: 'p0', nickname: 'Фантом II' });
  assert.deepEqual(standings(s, 'demo-season'), standings(updated, 'demo-season'));
  assert.equal(updated.players[0].id, 'p0'); assert.equal(updated.audit.length, 1);
});
test('All demo games are valid and modifying a game replaces rather than duplicates it', () => {
  const s = demoState(); s.games.forEach(g => validateGame(s, g));
  const g = copy(s.games[0]); g.entries[0].extra = .5;
  const updated = applyAction(s, { type: 'saveGame', game: g });
  assert.equal(updated.games.length, s.games.length);
  assert.equal(updated.games[0].entries[0].extra, .5);
});
test('Saving the first game adds its club players to an empty season atomically', () => {
  const closed = applyAction(demoState(), { type: 'closeSeason', seasonId: 'demo-season' });
  const fresh = applyAction(closed, { type: 'createSeason', name: 'Автосостав' });
  const season = fresh.seasons.at(-1);
  const game = { ...copy(fresh.games[0]), id: 'new-season-game', seasonId: season.id };
  const saved = applyAction(fresh, { type: 'saveGame', game });
  assert.equal(fresh.seasons.at(-1).members.length, 0);
  assert.equal(saved.seasons.at(-1).members.length, 10);
  assert.ok(standings(saved, season.id).every(r => r.games === 1));
  const again = applyAction(saved, { type: 'saveGame', game });
  assert.equal(again.seasons.at(-1).members.length, 10);
  assert.equal(again.games.length, saved.games.length);
  const invalid = copy(game); invalid.entries[0].playerId = 'unknown';
  assert.throws(() => applyAction(fresh, { type: 'saveGame', game: invalid }), /списка клуба/);
  assert.deepEqual(fresh.seasons.at(-1).members, []);
});
test('Creating a club player does not enroll them before a saved game', () => {
  const original = demoState();
  const state = applyAction(original, { type: 'addPlayer', seasonId: 'demo-season', nickname: 'Новичок' });
  assert.equal(state.players.length, original.players.length + 1);
  assert.deepEqual(state.seasons[0].members, original.seasons[0].members);
});

