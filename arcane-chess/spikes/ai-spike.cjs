const t0 = Date.now();
const lines = []; let waiter = null;
const sf = require('stockfish')('lite-single', line => {
  lines.push(line);
  if (waiter && waiter.re.test(line)) { const w = waiter; waiter = null; w.res(line); }
});
// register the waiter BEFORE sending, because replies can arrive synchronously
const ask = (cmds, re) => new Promise(res => { waiter = { re, res }; [].concat(cmds).forEach(c => sf.processCommand(c)); });
(async () => {
  await ask('uci', /^uciok/);
  console.log('engine loaded ms:', Date.now() - t0);
  await ask('isready', /^readyok/);
  for (const [label, setup, go] of [
    ['Skill 0, movetime 300', 'setoption name Skill Level value 0', 'go movetime 300'],
    ['Skill 20, movetime 1000', 'setoption name Skill Level value 20', 'go movetime 1000'],
  ]) {
    const t = Date.now();
    const bm = await ask([setup, 'ucinewgame', 'position startpos moves e2e4 e7e5', go], /^bestmove/);
    console.log(label.padEnd(26), bm, `(${Date.now() - t} ms)`);
  }
  const bm = await ask(['setoption name Skill Level value 20',
    'position fen r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR w KQkq - 4 4', 'go depth 8'], /^bestmove/);
  console.log('mate-in-1 (expect f3f7)'.padEnd(26), bm);
  process.exit(0);
})();
