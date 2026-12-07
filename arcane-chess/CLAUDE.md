# CLAUDE.md — Arcane Chess

Animated 3D chess (web) where pieces fight on capture. Full FIDE rules. Primary mode: online between
two iPhones (live or async); also vs AI (Stockfish). Private project: only two accounts may access games.
Owner communicates in Greek; keep English technical terms.

**Primary target: iOS Safari (WebKit), installed to Home Screen.** See `docs/ARCHITECTURE.md` §16.
Backend + hosting: Firebase (Auth, Firestore, Hosting). Repo: private.

Read before changing code: `docs/ARCHITECTURE.md`, `docs/ROADMAP.md` (current phase + success
criteria), `docs/TEST-PLAN.md`.

## Non-negotiable architecture rules

1. **Single source of truth:** game state lives only in `RulesEngine` (chess.js). Scene/UI never
   mutate game state; they only emit `MoveIntent`.
2. **Logic first, animation follows:** validate move → `mapMoveToEvent` → `BoardEvent` → autosave →
   `AnimationDirector.play()`. Animations never decide positions.
3. `src/core/` is pure TypeScript: no React, Three.js, DOM or audio imports. 100% unit-testable.
4. After every animated move, check the sync invariant (`PieceRegistry` vs `rules.board()`);
   on mismatch call `director.rebuildFrom(fen)` and log.
5. Every player type implements `PlayerController`; `GameController` must not branch on player kind.
6. AI requests are cancellable (`AbortSignal` → UCI `stop`); stale engine replies are ignored.
7. Input is locked while `phase === 'ANIMATING'` (taps may skip/speed up the animation only).
8. Special moves are explicit in `BoardEvent`: en passant `capture.square ≠ mover.to`; castling rook
   in `secondary`; promotion in `promotion`.

## Conventions

- TypeScript strict. No `any` in `core/`.
- Stockfish: `lite-single` build only (no COOP/COEP headers needed; static hosting).
- Online games: Firestore `games/{id}.moves` (UCI list) is the source of truth; append via transaction;
  Security Rules restrict to the two participant uids and to the side to move. Test rules with the emulator.
- On `visibilitychange` → visible: resync game from Firestore and rebuild scene if WebGL context was lost.
- E2E runs on Chromium and WebKit; every phase ends with a manual check on both iPhones.
- Every new asset gets a line in `public/CREDITS.md` (source, author, license). No Harry Potter
  names, logos, characters, music or fonts.
- Phase gate: do not start a roadmap phase before the previous phase's success criteria pass.
- Commands (after Phase 0 scaffold): `npm run dev`, `npm test`, `npm run test:e2e -- --trace off`,
  `npm run build`, `npm run lint`.
