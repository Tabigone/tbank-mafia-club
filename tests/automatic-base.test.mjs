import { test } from 'node:test';
import assert from 'node:assert/strict';
import { automaticBase } from '../lib/club.ts';

test('Victory awards one base point only to winning roles, including special roles', () => {
  const roles = ['Мирный', 'Шериф', 'Мафия', 'Дон', ''];
  assert.deepEqual(roles.map(role => automaticBase('red', role)), [1, 1, 0, 0, 0]);
  assert.deepEqual(roles.map(role => automaticBase('black', role)), [0, 0, 1, 1, 0]);
  assert.deepEqual(roles.map(role => automaticBase('draw', role)), [0, 0, 0, 0, 0]);
});

