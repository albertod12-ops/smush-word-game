// Renders the whole game into the static shell in index.html: HUD, clue,
// word cards with their cut blades, live weld preview, feedback banner, the
// how-to modal and the end screen. Re-renders from state on every change.
import { currentCandidate } from "./gameState.js";
import { rankForScore } from "./wordRules.js";

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined && text !== null) n.textContent = text;
  return n;
}

function hearts(lives) {
  return "♥".repeat(lives) + "♡".repeat(3 - lives);
}

export function createRenderer(doc) {
  const $ = (s) => doc.querySelector(s);

  function renderHud(state) {
    $("#hud-score").textContent = String(state.score);
    $("#hud-streak").textContent = state.streak > 1 ? `STREAK x${state.streak}` : "";
    $("#hud-lives").textContent = hearts(state.lives);
    $("#hud-round").textContent = `ROUND ${Math.min(state.roundIndex + 1, 10)}/10`;
  }

  function renderClue(state) {
    const r = state.round;
    $("#clue-text").textContent = r.puzzle.clue;
    $("#clue-round").textContent = `ROUND ${Math.min(state.roundIndex + 1, 10)} OF 10 — WELD THE WORD THAT FITS`;
  }

  function renderWordCard(state, index) {
    const r = state.round;
    const word = r.words[index];
    const role = r.headIndex === index ? "head" : r.tailIndex === index ? "tail" : "none";
    const card = el("div", `word-card role-${role}`);
    card.dataset.index = String(index);
    card.dataset.role = role;
    const cut = role === "head" ? r.headCut : role === "tail" ? r.tailCut : -1;
    card.dataset.cut = String(cut);
    card.dataset.focused = String(role !== "none" && r.focus === role);

    const head = el("div", "card-head");
    head.appendChild(el("span", "keycap", String(index + 1)));
    const tag = el("span", "card-tag", role === "head" ? "HEAD" : role === "tail" ? "TAIL" : "PICK ME");
    head.appendChild(tag);
    if (role !== "none" && r.focus === role) head.appendChild(el("span", "focus-mark", "◀ CUT HERE"));
    card.appendChild(head);

    const letters = el("div", `letters${word.length >= 11 ? " tiles-xs" : word.length >= 9 ? " tiles-sm" : ""}`);
    for (let i = 0; i < word.length; i++) {
      // A clickable gap before every letter: cut position i.
      const gap = el("button", "gap", "");
      gap.type = "button";
      gap.dataset.cutPos = String(i);
      gap.dataset.wordIndex = String(index);
      gap.setAttribute("aria-label", `Cut ${word} after ${i} letters`);
      if (role !== "none" && cut === i) gap.classList.add("blade");
      letters.appendChild(gap);
      const used = role === "head" ? i < cut : role === "tail" ? i >= cut : true;
      const tile = el("span", `tile${used ? " used" : " dropped"}`, word[i]);
      tile.dataset.pos = String(i);
      letters.appendChild(tile);
    }
    const endGap = el("button", "gap", "");
    endGap.type = "button";
    endGap.dataset.cutPos = String(word.length);
    endGap.dataset.wordIndex = String(index);
    endGap.setAttribute("aria-label", `Cut ${word} after ${word.length} letters`);
    if (role !== "none" && cut === word.length) endGap.classList.add("blade");
    letters.appendChild(endGap);
    card.appendChild(letters);

    const foot = el("div", "card-foot");
    if (role === "head") foot.textContent = `kept: ${word.slice(0, cut) || "—"}`;
    else if (role === "tail") foot.textContent = `kept: ${word.slice(cut) || "—"}`;
    else foot.textContent = "click or press " + (index + 1);
    card.appendChild(foot);
    return card;
  }

  function renderWords(state) {
    const wrap = $("#words");
    wrap.replaceChildren();
    for (let i = 0; i < 3; i++) wrap.appendChild(renderWordCard(state, i));
  }

  function renderPreview(state) {
    const r = state.round;
    const cand = currentCandidate(state);
    const prev = $("#preview-word");
    prev.replaceChildren();
    if (!cand) {
      prev.appendChild(el("span", "preview-empty", "pick two words, slide the cuts"));
    } else {
      const fb = state.feedback;
      // Colour by segment, using the same headOk/tailOk the diagnosis uses —
      // never positional against the target, or the preview contradicts the
      // pills (TANINI: tail INI is a true suffix, so it is not "wrong").
      // Both halves right but the length off: the whole weld goes amber.
      const headLen = r.headCut;
      let cls;
      if (fb && (fb.kind === "weld" || fb.kind === "pair")) {
        cls = (i) => fb.headOk && fb.tailOk ? "warn" : (i < headLen ? (fb.headOk ? "good" : "bad") : (fb.tailOk ? "good" : "bad"));
      } else {
        cls = () => "good";
      }
      for (let i = 0; i < cand.length; i++) {
        prev.appendChild(el("span", `preview-letter ${cls(i)}`, cand[i]));
      }
    }
    $("#weld-btn").disabled = r.headIndex === null || r.tailIndex === null || state.phase !== "play";
    const dots = $("#attempt-dots");
    dots.replaceChildren();
    for (let i = 0; i < 3; i++) dots.appendChild(el("span", `dot${i < r.attemptsLeft ? " on" : " off"}`, "●"));
    $("#next-btn").hidden = state.phase !== "roundEnd";
    $("#next-btn").textContent = state.lives <= 0 || state.roundIndex + 1 >= 10 ? "SEE RESULTS [Enter]" : "NEXT ROUND [Enter]";
  }

  function renderFeedback(state) {
    const box = $("#feedback");
    const fb = state.feedback;
    box.replaceChildren();
    if (!fb) {
      box.dataset.kind = "none";
      box.appendChild(el("p", "fb-idle", "Slide each blade with ← → (Tab switches word), then WELD."));
      return;
    }
    box.dataset.kind = fb.kind;
    box.appendChild(el("div", "fb-title", fb.title));
    if (fb.pills && fb.pills.length > 0) {
      const pills = el("div", "fb-pills");
      for (const pill of fb.pills) pills.appendChild(el("span", "pill", pill));
      box.appendChild(pills);
    }
    for (const line of fb.lines) box.appendChild(el("p", "fb-line", line));
  }

  function renderRail(state) {
    const list = $("#solved-list");
    list.replaceChildren();
    if (state.solved.length === 0) {
      list.appendChild(el("li", "solved-empty", "Nothing welded yet."));
    } else {
      for (const s of state.solved) {
        const li = el("li", "solved-item");
        li.appendChild(el("span", "solved-word", s.word));
        li.appendChild(el("span", "solved-points", `+${s.points}`));
        list.appendChild(li);
      }
    }
  }

  function renderEnd(state) {
    const screen = $("#end-screen");
    if (state.phase !== "over") { screen.hidden = true; return; }
    screen.hidden = false;
    $("#end-label").textContent = state.solved.length === 10 ? "RUN COMPLETE — ALL 10 WELDED" : "GAME OVER";
    $("#end-score").textContent = String(state.score);
    $("#end-rank").textContent = rankForScore(state.score, state.solved.length, 10);
    $("#end-stats").textContent = `${state.solved.length}/10 SOLVED · BEST STREAK ${state.bestStreak} · LIVES LEFT ${state.lives}`;
    const rows = $("#end-words");
    rows.replaceChildren();
    for (const s of state.solved) {
      const tr = doc.createElement("tr");
      for (const t of [s.word, `${s.head} + ${s.tail}`, `+${s.points}`]) {
        tr.appendChild(el("td", "", t));
      }
      rows.appendChild(tr);
    }
    if (state.solved.length === 0) {
      const tr = doc.createElement("tr");
      tr.appendChild(el("td", "end-none", "No words welded this run — the blade is patient. Try again."));
      rows.appendChild(tr);
    }
  }

  function renderModal(state) {
    $("#howto-modal").hidden = state.phase !== "howto";
  }

  return {
    render(state) {
      renderHud(state);
      renderClue(state);
      renderWords(state);
      renderPreview(state);
      renderFeedback(state);
      renderRail(state);
      renderEnd(state);
      renderModal(state);
      doc.body.dataset.phase = state.phase;
    },
  };
}
