const test = require('node:test');
const assert = require('node:assert/strict');
const { Chess } = require('../vendor/chess.js');
const mates = require('../lesson-mates.js');
const endgames = require('../lesson-endgames.js');
const rules = require('../lesson-rules.js');

const allTasks = [...mates, ...endgames.quiz, ...endgames.ladder];
const groups = rules.createBank(mates, endgames);

test('the offline bank contains distinct positions and 12 candidates for every lesson slot', () => {
  assert.equal(allTasks.length, 132);
  assert.equal(new Set(allTasks.map(task => task.id)).size, allTasks.length);
  const keys = allTasks.map(task => task.fen.split(' ').slice(0, 4).join(' '));
  assert.equal(new Set(keys).size, allTasks.length);
  for (const [group, tasks] of Object.entries(groups)) assert.equal(tasks.length, 12, group);
  const slots = rules.practiceSlots('lesson');
  assert.deepEqual(slots.map(slot => slot.phase), [
    'warmup', 'warmup', 'warmup', 'warmup', 'quiz', 'quiz', 'quiz', 'ladder', 'ladder', 'ladder', 'ladder',
  ]);
  assert.deepEqual(slots.slice(-4).map(slot => slot.group), ['ladder-1', 'ladder-2', 'ladder-3', 'ladder-4']);
});

test('every Lichess warm-up has a real mate in one from the displayed position', () => {
  let alternatives = 0;
  for (const task of mates) {
    const game = new Chess(task.fen);
    const legal = game.moves({ verbose: true });
    const mating = legal.filter(move => move.san.endsWith('#'));
    assert(mating.some(move => move.lan === task.answer), task.id);
    assert(!legal.some(move => move.promotion), task.id);
    if (mating.length > 1) alternatives++;
    for (const move of mating) {
      game.move(move);
      assert(game.isCheckmate(), task.id);
      game.undo();
    }
  }
  assert(alternatives > 0);
});

test('each quiz answer distinguishes a legal defense, checkmate, or stalemate', () => {
  for (const task of endgames.quiz) {
    const game = new Chess(task.fen);
    assert.equal(rules.outcome(game), task.answer, task.id);
    assert.equal(game.isCheck(), task.answer !== 'stalemate', task.id);
    assert.equal(game.moves().length > 0, task.answer === 'check', task.id);
  }
});

test('the teaching lines reach ladder mate against every legal reply', () => {
  function verify(task, game, index = 0) {
    game.move(rules.uci(task.plan[index]));
    if (index === task.plan.length - 1) {
      assert(rules.ladderLines(game), `${task.id}: ${game.history().join(' ')}`);
    } else {
      const kingMoves = game.moves({ verbose: true });
      assert(kingMoves.length && kingMoves.every(move => !move.captured), task.id);
      for (const move of kingMoves) {
        game.move(move);
        verify(task, game, index + 1);
        game.undo();
      }
    }
    game.undo();
  }

  for (const task of endgames.ladder) {
    const game = new Chess(task.fen);
    if (task.tier > 1) assert(!game.moves().some(move => move.endsWith('#')), task.id);
    if (task.tier === 4) {
      const guardedRook = task.plan[0].slice(0, 2);
      const squares = rules.positionMap(game);
      assert.equal(squares[guardedRook], 'wr', task.id);
      assert(game.isAttacked(guardedRook, 'b'), task.id);
    }
    verify(task, game);
  }
});

test('if the student leaves a rook exposed, the king can take it', () => {
  const game = new Chess('8/8/1k6/R7/4R3/8/8/7K w - - 0 1');
  game.move('Re6+');
  const reply = rules.chooseKingReply(game, () => 0);
  assert.equal(reply.san, 'Kxa5');
  game.move(reply);
  assert.equal(game.get('a5').type, 'k');
});

test('the same deck stays fresh across reloads and avoids an immediate repeat at rollover', () => {
  let saved;
  const storage = { getItem: () => saved, setItem: (key, value) => { saved = value; } };
  const seen = new Set();
  for (let round = 0; round < 12; round++) {
    const decks = rules.createDecks(groups, storage, () => 0.99);
    const task = decks.draw('ladder-4');
    assert(!seen.has(task.id));
    seen.add(task.id);
  }
  const last = [...seen].at(-1);
  const freshDecks = rules.createDecks(groups, storage, () => 0);
  assert.notEqual(freshDecks.draw('ladder-4').id, last);
  assert(freshDecks.draw('quiz-check').id.startsWith('quiz-check-'));
});

test('blocked browser storage still preserves variety during a session', () => {
  const blocked = () => { throw new Error('Storage disabled'); };
  const decks = rules.createDecks(groups, { getItem: blocked, setItem: blocked }, () => 0);
  const loaded = Array.from({ length: 12 }, () => decks.draw('warmup-easy-w').id);
  assert.equal(new Set(loaded).size, 12);
});
