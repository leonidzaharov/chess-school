/* Build a small offline deck from the official CC0 puzzle export. Node.js 24+. */
const { writeFile } = require('node:fs/promises');
const { resolve } = require('node:path');
const { createInterface } = require('node:readline');
const { Readable } = require('node:stream');
const { createZstdDecompress } = require('node:zlib');
const { Chess } = require('../vendor/chess.js');

const DATASET = 'https://database.lichess.org/lichess_db_puzzle.csv.zst';
const GROUP_SIZE = 12;
const ROW_LIMIT = 40_000;
const groups = new Map(['easy-w', 'easy-b', 'medium-w', 'medium-b'].map(key => [key, []]));
const positions = new Set();

function select(line) {
  const [id, before, moves, ratingText, , popularity, played, themes] = line.split(',');
  const rating = Number(ratingText);
  if (!themes?.split(' ').includes('mateIn1') || rating < 500 || rating > 1150 || +popularity < 60 || +played < 30) return;
  const [setup, answer, ...rest] = moves.split(' ');
  if (rest.length || !/^[a-h][1-8][a-h][1-8]$/.test(answer || '')) return;

  const game = new Chess(before);
  const setupMove = game.move(setup);
  const legal = game.moves({ verbose: true });
  if (game.isCheck() || legal.some(move => move.promotion)) return;
  const solution = legal.find(move => move.lan === answer && move.san.endsWith('#'));
  if (!solution) return;
  const pieceCount = game.board().flat().filter(Boolean).length;
  const difficulty = rating <= 850 ? 'easy' : 'medium';
  if (pieceCount > (difficulty === 'easy' ? 18 : 23)) return;

  const deck = groups.get(`${difficulty}-${game.turn()}`);
  if (deck.length === GROUP_SIZE || deck.filter(task => task.piece === solution.piece).length >= 5) return;
  const fen = game.fen();
  const key = fen.split(' ').slice(0, 4).join(' ');
  if (positions.has(key)) return;
  positions.add(key);
  deck.push({ id, fen, rating, difficulty, piece: solution.piece, answer, lastMove: setupMove.lan });
}

async function main() {
  const controller = new AbortController();
  const response = await fetch(DATASET, { signal: AbortSignal.any([controller.signal, AbortSignal.timeout(60_000)]) });
  if (!response.ok) throw new Error(`Lichess returned HTTP ${response.status}`);
  const raw = Readable.fromWeb(response.body);
  const decoded = createZstdDecompress();
  raw.on('error', error => decoded.destroy(error));
  const lines = createInterface({ input: raw.pipe(decoded), crlfDelay: Infinity });
  let scanned = 0;
  try {
    for await (const line of lines) {
      select(line);
      scanned++;
      if (scanned >= ROW_LIMIT || [...groups.values()].every(deck => deck.length === GROUP_SIZE)) break;
    }
  } finally {
    lines.close();
    raw.destroy();
    decoded.destroy();
    controller.abort();
  }

  const counts = Object.fromEntries([...groups].map(([key, deck]) => [key, deck.length]));
  if (Object.values(counts).some(count => count < GROUP_SIZE)) throw new Error(`Incomplete deck: ${JSON.stringify(counts)}`);
  const deck = [...groups.values()].flat();
  const rows = deck.map(task => `  ${JSON.stringify(task)}`).join(',\n');
  const source = `/* Lichess puzzle database (CC0), ${DATASET}\n * Export last modified: ${response.headers.get('last-modified') || 'not supplied'}. Scanned ${scanned} CSV rows.\n * FENs already include the opponent's first move. See scripts/import-lichess-mates.cjs.\n */\n(function (root) {\n const puzzles = [\n${rows}\n ];\n if (typeof module === 'object' && module.exports) module.exports = puzzles;\n else root.WarmupMateBank = puzzles;\n})(typeof globalThis === 'undefined' ? this : globalThis);\n`;
  await writeFile(resolve(__dirname, '../lesson-mates.js'), source);
  console.log(`Imported ${deck.length} Lichess positions after reading ${scanned} rows.`, counts);
}

main().catch(error => { console.error(error.message); process.exitCode = 1; });
