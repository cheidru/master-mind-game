import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, createRound, evaluateGuess, submitGuess, scoreRound, isValidRound } from '../js/engine.mjs';

test('all original levels generate correctly sized codes and empty guesses', () => {
  LEVELS.forEach(({ positions, colors }, level) => {
    const round = createRound(level, () => 0.9999);
    assert.deepEqual(round.secret, Array(positions).fill(colors - 1));
    assert.deepEqual(round.draft, Array(positions).fill(null));
    assert.equal(isValidRound(round), true);
  });
});

test('feedback handles duplicates without counting absent colors or counting a peg twice', () => {
  assert.deepEqual(evaluateGuess([0, 0, 1, 1], [1, 2, 2, 2]), { exact: 0, misplaced: 1 });
  assert.deepEqual(evaluateGuess([0, 0, 1, 1], [0, 1, 0, 0]), { exact: 1, misplaced: 2 });
  assert.deepEqual(evaluateGuess([0, 1, 2, 3], [0, 1, 2, 3]), { exact: 4, misplaced: 0 });
  assert.deepEqual(evaluateGuess([0, 0, 0, 0], [1, 1, 1, 1]), { exact: 0, misplaced: 0 });
});

test('all two-color four-slot combinations agree with an independent multiset count', () => {
  const codes = Array.from({ length: 16 }, (_, value) => Array.from({ length: 4 }, (_, i) => (value >> i) & 1));
  for (const secret of codes) for (const guess of codes) {
    const result = evaluateGuess(secret, guess);
    const matches = [0, 1].reduce((sum, color) => sum + Math.min(secret.filter(c => c === color).length, guess.filter(c => c === color).length), 0);
    assert.equal(result.exact + result.misplaced, matches);
    assert.equal(result.exact, guess.filter((color, i) => secret[i] === color).length);
  }
});

test('incomplete and out-of-palette guesses cannot consume an attempt', () => {
  const round = createRound(0, () => 0);
  assert.equal(submitGuess(round), round);
  round.draft = [0, 0, 0, 2];
  assert.equal(submitGuess(round), round);
});

test('a failed guess creates a clean next draft and preserves history immutably', () => {
  const round = createRound(2, () => 0);
  round.draft = [1, 1, 1, 1];
  const next = submitGuess(round);
  assert.equal(round.guesses.length, 0);
  assert.deepEqual(next.guesses, [[1, 1, 1, 1]]);
  assert.deepEqual(next.draft, [null, null, null, null]);
  assert.equal(scoreRound(next), 600);
  assert.equal(isValidRound(next), true);
});

test('first and final attempt wins award 700 and 100 points', () => {
  let first = createRound(2, () => 0);
  first.draft = [0, 0, 0, 0];
  first = submitGuess(first);
  assert.equal(first.status, 'won');
  assert.equal(scoreRound(first), 700);
  assert.equal(submitGuess(first), first);
  let last = createRound(2, () => 0);
  for (let i = 0; i < 6; i++) last = submitGuess({ ...last, draft: [1, 1, 1, 1] });
  last = submitGuess({ ...last, draft: [0, 0, 0, 0] });
  assert.equal(last.status, 'won');
  assert.equal(scoreRound(last), 100);
  assert.equal(isValidRound(last), true);
});

test('seven misses end the round and cannot create an eighth guess', () => {
  let round = createRound(2, () => 0);
  for (let i = 0; i < 7; i++) round = submitGuess({ ...round, draft: [1, 1, 1, 1] });
  assert.equal(round.status, 'lost');
  assert.equal(scoreRound(round), 0);
  assert.equal(submitGuess(round), round);
  assert.equal(isValidRound(round), true);
});

test('revealed rounds receive no score and cannot accept more guesses', () => {
  const round = { ...createRound(4), status: 'revealed' };
  assert.equal(scoreRound(round), 0);
  assert.equal(submitGuess(round), round);
  assert.equal(isValidRound(round), true);
});

test('corrupt saves and inconsistent terminal states are rejected', () => {
  const round = createRound(2, () => 0);
  for (const value of [null, {}, { ...round, level: 5 }, { ...round, draft: [] }, { ...round, secret: [0, 0, 0, 4] }, { ...round, status: 'won' }, { ...round, status: 'lost' }, { ...round, guesses: [[0, 0, 0, 0]] }]) assert.equal(isValidRound(value), false);
});

test('completed save reloads without inventing another attempt', () => {
  const round = createRound(4, () => 0.5);
  const won = submitGuess({ ...round, draft: [...round.secret] });
  assert.equal(isValidRound(JSON.parse(JSON.stringify(won))), true);
  assert.equal(isValidRound({ ...won, guesses: [...won.guesses, [...won.secret]] }), false);
});
