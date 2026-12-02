// Diagnostic feedback for every weld: the player always learns something
// from a miss, so the next cut is a deduction, not a guess.
import { commonPrefixLength, pairCanWeld } from "./wordRules.js";

export function buildGuessFeedback(candidate, headWord, tailWord, target, attemptsLeft) {
  if (!pairCanWeld(headWord, tailWord, target)) {
    return {
      kind: "pair",
      title: "THAT PAIR CAN'T WELD IT",
      lines: [
        `No cut of ${headWord} + ${tailWord} makes the clue's answer.`,
        "Swap one word — the blade is not the problem.",
      ],
      prefixLen: 0,
      attemptsLeft,
    };
  }
  const p = commonPrefixLength(candidate, target);
  const delta = candidate.length - target.length;
  const lines = [];
  if (p === 0) lines.push("Nothing matches from the left — move the head cut.");
  else if (p < target.length) lines.push(`${p} of ${target.length} letters match from the left — the head is right, fix the tail.`);
  if (delta > 0) lines.push(`${delta} letter${delta === 1 ? "" : "s"} too long — shorten a side.`);
  else if (delta < 0) lines.push(`${-delta} letter${-delta === 1 ? "" : "s"} too short — lengthen a side.`);
  else lines.push("Right length, wrong letters — slide one cut.");
  lines.push(attemptsLeft === 1 ? "Last cut — make it count." : `${attemptsLeft} cuts left this round.`);
  return {
    kind: "weld",
    title: `${candidate} — NOT IT`,
    lines,
    prefixLen: p,
    attemptsLeft,
  };
}

export function buildSolveFeedback(word, points, streak) {
  return {
    kind: "solve",
    title: `${word} — WELDED!`,
    lines: [`+${points} points`, streak >= 2 ? `Streak x${streak} — keep slicing.` : "First weld of the run."],
    prefixLen: word.length,
    attemptsLeft: 0,
  };
}

export function buildFailFeedback(word, headWord, tailWord) {
  return {
    kind: "fail",
    title: `OUT OF CUTS — IT WAS ${word}`,
    lines: [`${headWord} + ${tailWord} weld into ${word}.`, "A life is gone. Next round."],
    prefixLen: 0,
    attemptsLeft: 0,
  };
}
