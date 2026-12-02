// Diagnostic feedback for every weld: the player always learns something
// from a miss, so the next cut is a deduction, not a guess. The diagnosis
// compares each kept half against the target's own ends — never a guess about
// which half is wrong.
import { commonPrefixLength, pairCanWeld } from "./wordRules.js";

export function buildGuessFeedback(candidate, headWord, headCut, tailWord, tailCut, target, attemptsLeft) {
  const headPart = headWord.slice(0, headCut);
  const tailPart = tailWord.slice(tailCut);
  if (!pairCanWeld(headWord, tailWord, target)) {
    return {
      kind: "pair",
      title: "THAT PAIR CAN'T WELD IT",
      lines: [
        `No cut of ${headWord} + ${tailWord} makes the clue's answer.`,
        "Swap one word — the blade is not the problem.",
      ],
      pills: ["PAIR ✗", "SWAP A WORD", `${attemptsLeft} CUT${attemptsLeft === 1 ? "" : "S"} LEFT`],
      prefixLen: 0,
      headOk: false,
      tailOk: false,
      attemptsLeft,
    };
  }
  const headOk = headPart.length > 0 && target.startsWith(headPart);
  const tailOk = tailPart.length > 0 && target.endsWith(tailPart);
  const p = commonPrefixLength(candidate, target);
  const delta = candidate.length - target.length;
  const lines = [];
  if (headOk && tailOk) lines.push("Both halves match their ends — the seam is off, check the length.");
  else if (headOk) lines.push("Head is right — fix the tail.");
  else if (tailOk) lines.push("Tail is right — fix the head.");
  else lines.push("Neither half matches — rethink both cuts.");
  if (delta > 0) lines.push(`${delta} letter${delta === 1 ? "" : "s"} too long — shorten a side.`);
  else if (delta < 0) lines.push(`${-delta} letter${-delta === 1 ? "" : "s"} too short — lengthen a side.`);
  lines.push(attemptsLeft === 1 ? "Last cut — make it count." : `${attemptsLeft} cuts left this round.`);
  const lenPill = delta === 0 ? "LENGTH ✓" : delta > 0 ? `−${delta} LETTER${delta === 1 ? "" : "S"}` : `+${-delta} LETTER${delta === -1 ? "" : "S"}`;
  return {
    kind: "weld",
    title: `${candidate} — NOT IT`,
    lines,
    pills: [`HEAD ${headOk ? "✓" : "✗"}`, `TAIL ${tailOk ? "✓" : "✗"}`, lenPill, `${attemptsLeft} CUT${attemptsLeft === 1 ? "" : "S"} LEFT`],
    prefixLen: p,
    headOk,
    tailOk,
    attemptsLeft,
  };
}

export function buildSolveFeedback(word, points, streak) {
  return {
    kind: "solve",
    title: `${word} — WELDED!`,
    lines: [`+${points} points`, streak >= 2 ? `Streak x${streak} — keep slicing.` : "First weld of the run."],
    pills: ["WELDED ✓", `+${points} PTS`, `STREAK x${streak}`],
    prefixLen: word.length,
    attemptsLeft: 0,
  };
}

export function buildFailFeedback(word, headWord, tailWord) {
  return {
    kind: "fail",
    title: `OUT OF CUTS — IT WAS ${word}`,
    lines: [`${headWord} + ${tailWord} weld into ${word}.`, "A life is gone. Next round."],
    pills: ["OUT OF CUTS", "−1 LIFE"],
    prefixLen: 0,
    attemptsLeft: 0,
  };
}
