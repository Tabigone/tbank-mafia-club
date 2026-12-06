import { test } from 'node:test';
import assert from 'node:assert/strict';
import { availableRoles, roleLimits, demoState, seasonExtraTotals } from '../lib/club.ts';
test('Full roles disappear for other seats; current roles remain editable and clearing frees a slot', () => {
  const entries = Array.from({ length: 10 }, (_, i) => ({ seat: i + 1, playerId: `p${i}`, role: '', base: 0, extra: 0 }));
  entries[0].role = 'Шериф'; entries[1].role = 'Дон'; entries[2].role = entries[3].role = 'Мафия';
  assert.deepEqual(availableRoles(entries, 5), ['Мирный']);
  assert.ok(availableRoles(entries, 1).includes('Шериф'));
  entries[0].role = '';
  assert.ok(availableRoles(entries, 5).includes('Шериф'));
  entries[0].role = 'Мирный'; entries[1].role = 'Мирный'; entries[2].role = 'Мирный'; entries[3].role = 'Мирный'; entries[4].role = 'Мирный'; entries[5].role = 'Мирный';
  assert.ok(!availableRoles(entries, 7).includes('Мирный'));
  assert.ok(availableRoles(entries, 6).includes('Мирный'));
  assert.equal(Object.values(roleLimits).reduce((a,b) => a+b, 0), 10);
});
test('Expanded rating totals preserve positive and negative extras separately across games', () => {
  const state = demoState(); state.games = [structuredClone(state.games[0])];
  const first = state.games[0].entries[0]; first.extraPlus = .7; first.extraMinus = .9; first.extra = -.2;
  const next = structuredClone(state.games[0]); next.id = 'next'; next.entries[0].extraPlus = .2; next.entries[0].extraMinus = .1; next.entries[0].extra = .1; state.games.push(next);
  assert.deepEqual(seasonExtraTotals(state,'demo-season').get(first.playerId), { plus: .9, minus: 1 });
  assert.equal(seasonExtraTotals(state,'other-season').size, 0);
});

