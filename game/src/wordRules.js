// The twist, as pure functions: weld two cut words, score a solve, rank a run.
// A weld takes the head (prefix) of one source word and the tail (suffix) of
// another; the cut positions are the player's decision, not the game's.
export function weldCandidate(headWord, headCut, tailWord, tailCut) {
  return headWord.slice(0, headCut) + tailWord.slice(tailCut);
}

// Every (headCut, tailCut) pair that welds the target from these two words.
export function weldSolutions(headWord, tailWord, target) {
  const out = [];
  for (let i = 0; i <= headWord.length; i++) {
    for (let j = 0; j <= tailWord.length; j++) {
      if (weldCandidate(headWord, i, tailWord, j) === target) out.push([i, j]);
    }
  }
  return out;
}

// True when no cut of these two words can ever weld the target: the pair is
// wrong, and the player must swap a word instead of sliding the blade.
export function pairCanWeld(headWord, tailWord, target) {
  return weldSolutions(headWord, tailWord, target).length > 0;
}

export function commonPrefixLength(a, b) {
  let n = 0;
  while (n < a.length && n < b.length && a[n] === b[n]) n++;
  return n;
}

export const POINTS_BY_ATTEMPT = { 3: 150, 2: 100, 1: 60 };
export const STREAK_BONUS = 20;

export function pointsForSolve(attemptsLeft, streakAfter) {
  return POINTS_BY_ATTEMPT[attemptsLeft] + STREAK_BONUS * streakAfter;
}

export function rankForScore(score, solved, total) {
  if (solved === total) return "SMUSH MASTER";
  if (score >= 900) return "MASTER SPLICER";
  if (score >= 600) return "PORTMANTEAU PRO";
  if (score >= 300) return "MASH-UP MAKER";
  return "WORD ROOKIE";
}
