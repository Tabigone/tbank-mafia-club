import { test } from 'node:test';
import assert from 'node:assert/strict';
import { demoState, extraParts, nominations, applyAction, standings } from '../lib/club.ts';
function fixture() {
  const state = demoState(); state.games = [structuredClone(state.games[0])];
  state.games[0].entries = state.games[0].entries.map(e => ({ ...e, base: 50, extra: 0, extraPlus: 0, extraMinus: 0 }));
  return state;
}
test('Each nomination uses only its exact role and positive components, even when net is negative', () => {
  const state = fixture(); const entries = state.games[0].entries;
  entries[0] = { ...entries[0], extraPlus: .5, extraMinus: .8, extra: -.3 };
  entries[2] = { ...entries[2], extraPlus: .8, extraMinus: 0, extra: .8 };
  entries[3] = { ...entries[3], extraPlus: .6, extraMinus: .9, extra: -.3 };
  entries[5] = { ...entries[5], extraPlus: .7, extraMinus: 0, extra: .7 };
  const result = nominations(state, 'demo-season');
  for (const [id, index, points] of [['black',3,.6],['red',0,.5],['don',5,.7],['sheriff',2,.8]]) {
    assert.deepEqual(result.find(c => c.id === id).rows, [{ playerId: entries[index].playerId, points, place: 1 }]);
  }
  assert.equal(result.find(c => c.id === 'mvp').rows.length, 4);
  assert.equal(result.find(c => c.id === 'mvp').rows.find(r => r.playerId === entries[3].playerId).points, .6);
  const saved = applyAction(state, { type: 'saveGame', game: state.games[0] });
  assert.equal(saved.games[0].entries[3].extraPlus, .6);
  assert.equal(saved.games[0].entries[3].extraMinus, .9);
  assert.equal(standings(saved, 'demo-season').find(r => r.playerId === entries[3].playerId).extra, -.3);
});
test('MVP sums positives across roles; ties share a place; games in another season are excluded', () => {
  const state = fixture();
  state.games[0].entries[0] = { ...state.games[0].entries[0], extraPlus: .3, extra: .3 };
  state.games[0].entries[1] = { ...state.games[0].entries[1], extraPlus: .5, extra: .5 };
  const otherRoleGame = structuredClone(state.games[0]); otherRoleGame.id = 'second';
  otherRoleGame.entries.forEach(e => { e.extra = 0; e.extraPlus = 0; e.extraMinus = 0; });
  const entry = otherRoleGame.entries[0]; entry.role = 'Дон'; entry.extraPlus = .2; entry.extra = .2;
  state.games.push(otherRoleGame);
  const excluded = structuredClone(otherRoleGame); excluded.id = 'excluded'; excluded.seasonId = 'other-season'; excluded.entries[0].extraPlus = 99; state.games.push(excluded);
  const result = nominations(state, 'demo-season');
  assert.deepEqual(result.find(c => c.id === 'mvp').rows.map(r => [r.points, r.place]), [[.5,1],[.5,1]]);
  assert.equal(result.find(c => c.id === 'red').rows.find(r => r.playerId === entry.playerId).points, .3);
  assert.equal(result.find(c => c.id === 'don').rows[0].points, .2);
});
test('Legacy signed extras remain compatible and malformed split values are rejected', () => {
  assert.deepEqual(extraParts({ extra: -.4 }), { plus: 0, minus: .4 });
  assert.deepEqual(extraParts({ extra: .4 }), { plus: .4, minus: 0 });
  const state = fixture(); const game = state.games[0];
  game.entries[0].extraPlus = -1;
  assert.throws(() => applyAction(state, { type: 'saveGame', game }), /от 0 до 100/);
  game.entries[0].extraPlus = .3; game.entries[0].extra = .2;
  assert.throws(() => applyAction(state, { type: 'saveGame', game }), /Сумма допов/);
});

