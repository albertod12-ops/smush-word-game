// The whole game as a state machine: no DOM, no timers, no randomness here —
// the renderer and the input layer drive it, and the screenshot driver can
// drive it the same way. All randomness comes from the seeded rng passed in.
import { createSeededRng, seededShuffle } from "./rng.js";
import { pairCanWeld, pointsForSolve, rankForScore, weldCandidate, weldSolutions } from "./wordRules.js";
import { buildFailFeedback, buildGuessFeedback, buildSolveFeedback } from "./feedback.js";

export const ROUNDS_PER_GAME = 10;
export const LIVES_PER_GAME = 3;
export const ATTEMPTS_PER_ROUND = 3;

export function createGameState(puzzles, seed) {
  const rng = createSeededRng(seed);
  const order = seededShuffle(puzzles, rng).slice(0, ROUNDS_PER_GAME);
  const state = {
    seed,
    bank: puzzles,
    puzzles: order,
    roundIndex: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    lives: LIVES_PER_GAME,
    solved: [],
    phase: "howto",
    feedback: null,
    round: null,
  };
  startRound(state, rng);
  return state;
}

function defaultCut(len) {
  return Math.floor(len / 2);
}

function startRound(state, rng) {
  const puzzle = state.puzzles[state.roundIndex];
  const words = seededShuffle([puzzle.a, puzzle.b, puzzle.d], rng);
  state.round = {
    puzzle,
    words,
    headIndex: null,
    tailIndex: null,
    headCut: 0,
    tailCut: 0,
    focus: "head",
    attemptsLeft: ATTEMPTS_PER_ROUND,
    solved: false,
    failed: false,
  };
  state.feedback = null;
}

export function selectWord(state, index) {
  const r = state.round;
  if (state.phase !== "play" || r.solved || r.failed) return;
  state.feedback = null;
  if (r.headIndex === index) {
    r.headIndex = null;
    if (r.tailIndex !== null) { r.headIndex = r.tailIndex; r.tailIndex = null; }
  } else if (r.tailIndex === index) {
    r.tailIndex = null;
  } else if (r.headIndex === null) {
    r.headIndex = index;
    r.headCut = defaultCut(r.words[index].length);
    r.focus = "head";
  } else {
    r.tailIndex = index;
    r.tailCut = defaultCut(r.words[index].length);
    r.focus = "tail";
  }
}

export function moveCut(state, side, delta) {
  const r = state.round;
  if (state.phase !== "play" || r.solved || r.failed) return;
  state.feedback = null;
  if (side === "head" && r.headIndex !== null) {
    const len = r.words[r.headIndex].length;
    r.headCut = Math.max(0, Math.min(len, r.headCut + delta));
  }
  if (side === "tail" && r.tailIndex !== null) {
    const len = r.words[r.tailIndex].length;
    r.tailCut = Math.max(0, Math.min(len, r.tailCut + delta));
  }
}

export function setCut(state, side, pos) {
  const r = state.round;
  if (state.phase !== "play" || r.solved || r.failed) return;
  state.feedback = null;
  if (side === "head" && r.headIndex !== null) {
    r.headCut = Math.max(0, Math.min(r.words[r.headIndex].length, pos));
  }
  if (side === "tail" && r.tailIndex !== null) {
    r.tailCut = Math.max(0, Math.min(r.words[r.tailIndex].length, pos));
  }
}

export function switchFocus(state) {
  const r = state.round;
  if (state.phase !== "play") return;
  r.focus = r.focus === "head" ? "tail" : "head";
}

export function currentCandidate(state) {
  const r = state.round;
  if (r.headIndex === null || r.tailIndex === null) return "";
  return weldCandidate(r.words[r.headIndex], r.headCut, r.words[r.tailIndex], r.tailCut);
}

export function submitWeld(state) {
  const r = state.round;
  if (state.phase !== "play" || r.solved || r.failed) return null;
  if (r.headIndex === null || r.tailIndex === null) {
    state.feedback = {
      kind: "hint",
      title: "PICK TWO WORDS FIRST",
      lines: ["Click two word cards — the first is the head, the second the tail.", "Then slide each cut and press WELD."],
      prefixLen: 0,
      attemptsLeft: r.attemptsLeft,
    };
    return state.feedback;
  }
  const headWord = r.words[r.headIndex];
  const tailWord = r.words[r.tailIndex];
  const candidate = currentCandidate(state);
  const target = r.puzzle.w;
  if (candidate === target) {
    r.solved = true;
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    const points = pointsForSolve(r.attemptsLeft, state.streak);
    state.score += points;
    state.solved.push({ word: target, head: headWord, tail: tailWord, points });
    state.feedback = buildSolveFeedback(target, points, state.streak);
    state.phase = "roundEnd";
    return state.feedback;
  }
  r.attemptsLeft -= 1;
  if (r.attemptsLeft <= 0) {
    r.failed = true;
    state.lives -= 1;
    state.streak = 0;
    // Name the puzzle's own sources, not the player's last (possibly wrong) pick.
    state.feedback = buildFailFeedback(target, r.puzzle.a, r.puzzle.b);
    state.phase = "roundEnd";
    return state.feedback;
  }
  state.feedback = buildGuessFeedback(candidate, headWord, r.headCut, tailWord, r.tailCut, target, r.attemptsLeft);
  return state.feedback;
}

export function nextRound(state) {
  if (state.phase !== "roundEnd") return;
  const rng = createSeededRng(state.seed * 1000 + state.roundIndex + 1);
  state.roundIndex += 1;
  if (state.roundIndex >= ROUNDS_PER_GAME || state.lives <= 0) {
    state.phase = "over";
    return;
  }
  startRound(state, rng);
  state.phase = "play";
}

export function startGame(state) {
  if (state.phase === "howto") state.phase = "play";
}

export function restartGame(state) {
  // Same bank, same seed: a restart replays the identical 10-round deal.
  return createGameState(state.bank, state.seed);
}

export function rank(state) {
  return rankForScore(state.score, state.solved.length, ROUNDS_PER_GAME);
}

export function solutionsForRound(state) {
  const r = state.round;
  return weldSolutions(r.puzzle.a, r.puzzle.b, r.puzzle.w);
}
