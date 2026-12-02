// Keyboard and mouse: the whole game is playable either way.
// Keys: 1-3 pick words, Tab switches the cut focus, Left/Right slide the
// blade, Enter welds (or advances), H how-to, R restart, M mute.
import { moveCut, nextRound, restartGame, selectWord, setCut, startGame, submitWeld, switchFocus } from "./gameState.js";

export function bindInput(doc, getState, setState, audio, renderer) {
  function draw() {
    renderer.render(getState());
  }

  function primary() {
    const s = getState();
    if (s.phase === "howto") { audio.unlock(); audio.click(); startGame(s); draw(); return; }
    if (s.phase === "roundEnd") { audio.click(); nextRound(s); draw(); return; }
    if (s.phase === "over") { audio.click(); setState(restartGame(s)); draw(); return; }
    const fb = submitWeld(s);
    if (fb && fb.kind === "solve") audio.weld();
    else if (fb) audio.error();
    draw();
  }

  doc.addEventListener("keydown", (e) => {
    const s = getState();
    if (e.key === "m" || e.key === "M") { audio.toggleMute(); return; }
    if (e.key === "h" || e.key === "H") {
      if (s.phase === "howto") startGame(s);
      else if (s.phase === "play") s.phase = "howto";
      draw();
      return;
    }
    if (e.key === "r" || e.key === "R") { setState(restartGame(s)); audio.click(); draw(); return; }
    if (s.phase === "howto" || s.phase === "roundEnd" || s.phase === "over") {
      if (e.key === "Enter") primary();
      return;
    }
    if (s.phase !== "play") return;
    if (e.key >= "1" && e.key <= "3") { audio.select(); selectWord(s, Number(e.key) - 1); draw(); return; }
    if (e.key === "Tab") { e.preventDefault(); switchFocus(s); audio.click(); draw(); return; }
    if (e.key === "ArrowLeft") { e.preventDefault(); moveCut(s, s.round.focus, -1); audio.cut(); draw(); return; }
    if (e.key === "ArrowRight") { e.preventDefault(); moveCut(s, s.round.focus, 1); audio.cut(); draw(); return; }
    if (e.key === "Enter") { e.preventDefault(); primary(); }
  });

  doc.addEventListener("click", (e) => {
    const t = e.target;
    if (!(t instanceof doc.defaultView.HTMLElement)) return;
    audio.unlock();
    const gap = t.closest(".gap");
    if (gap) {
      const s = getState();
      const wi = Number(gap.dataset.wordIndex);
      const role = s.round.headIndex === wi ? "head" : s.round.tailIndex === wi ? "tail" : null;
      if (role) { setCut(s, role, Number(gap.dataset.cutPos)); s.round.focus = role; audio.cut(); draw(); }
      return;
    }
    const card = t.closest(".word-card");
    if (card) { audio.select(); selectWord(getState(), Number(card.dataset.index)); draw(); return; }
    if (t.closest("#weld-btn")) { primary(); return; }
    if (t.closest("#next-btn")) { primary(); return; }
    if (t.closest("#start-btn")) { primary(); return; }
    if (t.closest("#again-btn")) { primary(); return; }
    if (t.closest("#howto-close")) {
      const s = getState();
      if (s.phase === "howto") startGame(s);
      draw();
    }
  });
}
