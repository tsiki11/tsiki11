// Verifies that chess.js implements every rule the game needs.
// Each line prints a label and the actual result; compare with docs/TEST-PLAN.md.
import { Chess } from 'chess.js';

const out = (label, v) => console.log(label.padEnd(40), JSON.stringify(v));
const movesOf = (fen, sq) => new Chess(fen).moves({ square: sq });
const play = (moves, fen) => { const c = new Chess(fen); moves.forEach((m) => c.move(m)); return c; };

// 1. En passant: the captured pawn is NOT on the target square (f5, not f6)
let c = new Chess('rnbqkbnr/ppp1p1pp/8/3pPp2/8/8/PPPP1PPP/RNBQKBNR w KQkq f6 0 3');
let m = c.move('exf6');
out('1 en passant', { flags: m.flags, captured: m.captured, from: m.from, to: m.to });

// 2. En passant only immediately
c = play(['d5'], '4k3/3p4/8/4P3/8/8/8/4K3 b - - 0 1');
out('2a EP available immediately', c.moves({ square: 'e5' }));
c.move('Kf1'); c.move('Kd8');
out('2b EP gone one move later', c.moves({ square: 'e5' }));

// 3-4. Castling: chess.js reports only the king's from/to; the rook move is ours to derive
c = new Chess('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1');
m = c.move('O-O');   out('3 castle kingside', { flags: m.flags, from: m.from, to: m.to });
m = c.move('O-O-O'); out('4 castle queenside (black)', { flags: m.flags, from: m.from, to: m.to });

// 5-9. Castling restrictions
out('5 through attacked f1 (no O-O)', movesOf('4k3/8/8/8/2b5/8/8/4K2R w K - 0 1', 'e1'));
out('6 out of check (no castling)', movesOf('4k3/8/8/8/8/8/4r3/4K2R w K - 0 1', 'e1').filter((x) => x.startsWith('O')));
out('7 into attacked g1 (no castling)', movesOf('4k3/8/8/8/8/8/6r1/4K2R w K - 0 1', 'e1').filter((x) => x.startsWith('O')));
out('8 O-O-O with b1 attacked (legal)', movesOf('1r2k3/8/8/8/8/8/8/R3K3 w Q - 0 1', 'e1').filter((x) => x.startsWith('O')));
c = play(['Rh2', 'Kd8', 'Rh1', 'Ke8'], '4k3/8/8/8/8/8/8/4K2R w K - 0 1');
out('9 rights lost after rook moved', c.moves({ square: 'e1' }).filter((x) => x.startsWith('O')));

// 10. Promotion with capture + underpromotion
c = new Chess('1r5k/P7/8/8/8/8/8/K7 w - - 0 1');
out('10a promotion options', c.moves({ square: 'a7' }));
m = c.move({ from: 'a7', to: 'b8', promotion: 'n' });
out('10b capture + underpromotion', { flags: m.flags, captured: m.captured, promotion: m.promotion, san: m.san });

// 11-15. Game end conditions
c = play(['f3', 'e5', 'g4', 'Qh4#']);
out('11 checkmate', c.isCheckmate());
out('12 stalemate', new Chess('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1').isStalemate());
out('13 insufficient material', new Chess('8/8/8/4k3/8/8/4K3/5B2 w - - 0 1').isInsufficientMaterial());
out('14 threefold repetition', play(['Nf3', 'Nf6', 'Ng1', 'Ng8', 'Nf3', 'Nf6', 'Ng1', 'Ng8']).isThreefoldRepetition());
out('15 fifty-move rule', new Chess('8/8/8/4k3/8/8/4K3/4R3 w - - 100 80').isDrawByFiftyMoves());

// 16. Pinned piece has no legal moves
out('16 pinned bishop e2', movesOf('4k3/4r3/8/8/8/8/4B3/4K3 w - - 0 1', 'e2'));

// 17-18. Double check: only king moves; single check: capturing the checker is legal
out('17 double check', new Chess('4k3/8/3N4/2b5/8/8/8/4R2K b - - 0 1').moves());
out('18 single check', new Chess('4k3/8/3N4/2b5/8/8/8/7K b - - 0 1').moves());

// 19. Illegal move is rejected (throws in chess.js 1.x)
try { new Chess().move('e5'); out('19 illegal move', 'accepted (BAD)'); }
catch (e) { out('19 illegal move', 'rejected'); }

// 20. PGN round-trip (used for autosave)
c = play(['e4', 'e5', 'Nf3']);
const c2 = new Chess(); c2.loadPgn(c.pgn());
out('20 PGN round-trip same FEN', c2.fen() === c.fen());
