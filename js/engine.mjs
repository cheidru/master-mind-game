export const MAX_ATTEMPTS = 7;
export const LEVELS = [
  { positions: 4, colors: 2 },
  { positions: 4, colors: 3 },
  { positions: 4, colors: 4 },
  { positions: 5, colors: 4 },
  { positions: 6, colors: 4 },
];

export function createRound(level = 2, random = Math.random) {
  if (!LEVELS[level]) throw new RangeError('Unknown level');
  const { positions, colors } = LEVELS[level];
  return {
    level,
    secret: Array.from({ length: positions }, () => Math.floor(random() * colors)),
    guesses: [],
    draft: Array(positions).fill(null),
    status: 'playing',
  };
}

// Remove exact matches first. Each remaining code peg can be counted only once.
export function evaluateGuess(secret, guess) {
  let exact = 0;
  const remaining = new Map();
  secret.forEach((color, index) => {
    if (color === guess[index]) exact++;
    else remaining.set(color, (remaining.get(color) || 0) + 1);
  });
  let misplaced = 0;
  guess.forEach((color, index) => {
    if (color === secret[index] || !remaining.get(color)) return;
    misplaced++;
    remaining.set(color, remaining.get(color) - 1);
  });
  return { exact, misplaced };
}

export function submitGuess(round) {
  const { positions, colors } = LEVELS[round.level];
  if (round.status !== 'playing' || round.draft.length !== positions ||
      !round.draft.every(color => Number.isInteger(color) && color >= 0 && color < colors)) return round;
  const guesses = [...round.guesses, [...round.draft]];
  const won = evaluateGuess(round.secret, round.draft).exact === positions;
  return {
    ...round,
    guesses,
    draft: Array(positions).fill(null),
    status: won ? 'won' : guesses.length === MAX_ATTEMPTS ? 'lost' : 'playing',
  };
}

export function scoreRound(round) {
  if (round.status === 'lost' || round.status === 'revealed') return 0;
  const used = round.guesses.length - (round.status === 'won' ? 1 : 0);
  return (MAX_ATTEMPTS - used) * 100;
}

// Stored browser data is optional and untrusted. Rebuild feedback from guesses.
export function isValidRound(round) {
  if (!round || !Number.isInteger(round.level) || !LEVELS[round.level]) return false;
  const { positions, colors } = LEVELS[round.level];
  const colorIsValid = color => Number.isInteger(color) && color >= 0 && color < colors;
  const codeIsValid = code => Array.isArray(code) && code.length === positions && code.every(colorIsValid);
  if (!codeIsValid(round.secret) || !Array.isArray(round.guesses) ||
      round.guesses.length > MAX_ATTEMPTS || !round.guesses.every(codeIsValid) ||
      !Array.isArray(round.draft) || round.draft.length !== positions ||
      !round.draft.every(color => color === null || colorIsValid(color))) return false;
  const firstWin = round.guesses.findIndex(guess => evaluateGuess(round.secret, guess).exact === positions);
  if (firstWin !== -1) return round.status === 'won' && firstWin === round.guesses.length - 1;
  if (round.status === 'won') return false;
  if (round.status === 'lost') return round.guesses.length === MAX_ATTEMPTS;
  return ['playing', 'revealed'].includes(round.status) && round.guesses.length < MAX_ATTEMPTS;
}
