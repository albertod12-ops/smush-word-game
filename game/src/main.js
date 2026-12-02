// SMUSH SPLICER — Original offline browser word game (zero external dependencies).
// Twist: pick 2 of 3 source words and slide each cut point to weld the target
// portmanteau the clue describes. Full loop: 10 seeded rounds, 3 lives,
// head/tail diagnostic feedback per attempt, streak bonus and rank.
// Controls: click or [1-3] select words, [Tab] switch cut, [Left/Right] slide
// the blade, [Enter] weld, [H] rules, [R] restart, [M] mute. 100% offline.
import { createGameState } from "./gameState.js";
import { createRenderer } from "./renderer.js";
import { bindInput } from "./input.js";
import { createAudio } from "./audio.js";
import { PUZZLES, SEED } from "./puzzles.js";

let state = createGameState(PUZZLES, SEED);
const audio = createAudio();
const renderer = createRenderer(document);
bindInput(document, () => state, (next) => { state = next; }, audio, renderer);
renderer.render(state);
