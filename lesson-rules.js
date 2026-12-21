(function (root, factory) {
  const rules = factory();
  if (typeof module === 'object' && module.exports) module.exports = rules;
  else root.WarmupLessonRules = rules;
})(globalThis, function () {
  'use strict';

  const STORAGE_KEY = 'chess-warmup.task-bank.v1';

  function positionMap(game) {
    const position = {};
    for (const piece of game.board().flat()) {
      if (piece) position[piece.square] = piece.color + piece.type;
    }
    return position;
  }

  function outcome(game) {
    if (game.isCheckmate()) return 'mate';
    if (game.isStalemate()) return 'stalemate';
    return game.isCheck() ? 'check' : null;
  }

  function uci(uciMove) {
    return { from: uciMove.slice(0, 2), to: uciMove.slice(2, 4), promotion: uciMove[4] };
  }

  function ladderLines(game) {
    if (game.turn() !== 'b' || !game.isCheckmate()) return null;
    const pieces = game.board().flat().filter(Boolean);
    const king = pieces.find(piece => piece.color === 'b' && piece.type === 'k');
    const rooks = pieces.filter(piece => piece.color === 'w' && piece.type === 'r');
    if (rooks.length !== 2) return null;

    for (const axis of [0, 1]) {
      const edge = king.square[axis];
      const inside = { a: 'b', h: 'g', 1: '2', 8: '7' }[edge];
      if (!inside) continue;
      if (rooks.some(rook => rook.square[axis] === edge) && rooks.some(rook => rook.square[axis] === inside)) {
        return { axis, edge, inside };
      }
    }
    return null;
  }

  function chooseKingReply(game, random = Math.random) {
    const legal = game.moves({ verbose: true });
    if (!legal.length) return null;
    const rooks = game.board().flat().filter(piece => piece?.color === 'w' && piece.type === 'r');
    const captures = legal.filter(move => move.captured === 'r');
    if (captures.length) return captures[Math.floor(random() * captures.length)];

    const scored = legal.map(move => {
      const file = move.to.charCodeAt(0) - 97;
      const rank = Number(move.to[1]) - 1;
      const center = Math.min(file, rank, 7 - file, 7 - rank);
      const rookDistance = Math.min(...rooks.map(rook => Math.max(
        Math.abs(rook.square.charCodeAt(0) - move.to.charCodeAt(0)),
        Math.abs(Number(rook.square[1]) - Number(move.to[1])),
      )));
      return { move, score: 2 * center - rookDistance };
    });
    const best = Math.max(...scored.map(candidate => candidate.score));
    const choices = scored.filter(candidate => candidate.score === best);
    return choices[Math.floor(random() * choices.length)].move;
  }

  function shuffle(list, random = Math.random) {
    const copy = [...list];
    for (let index = copy.length - 1; index > 0; index--) {
      const other = Math.floor(random() * (index + 1));
      [copy[index], copy[other]] = [copy[other], copy[index]];
    }
    return copy;
  }

  function createBank(mates, endgames) {
    const groups = {};
    for (const level of ['easy', 'medium']) {
      for (const color of ['w', 'b']) {
        groups[`warmup-${level}-${color}`] = mates.filter(task => task.difficulty === level && task.fen.split(' ')[1] === color);
      }
    }
    for (const answer of ['check', 'mate', 'stalemate']) {
      groups[`quiz-${answer}`] = endgames.quiz.filter(task => task.answer === answer);
    }
    for (let tier = 1; tier <= 4; tier++) {
      groups[`ladder-${tier}`] = endgames.ladder.filter(task => task.tier === tier);
    }
    return groups;
  }

  function practiceSlots(mode, random = Math.random) {
    const warmup = ['easy', 'medium'].flatMap(level => shuffle(['w', 'b'], random).map(color => ({
      phase: 'warmup', group: `warmup-${level}-${color}`,
    })));
    const quiz = shuffle(['check', 'mate', 'stalemate'], random).map(answer => ({ phase: 'quiz', group: `quiz-${answer}` }));
    const ladder = [1, 2, 3, 4].map(tier => ({ phase: 'ladder', group: `ladder-${tier}` }));
    return { warmup, quiz, ladder }[mode] || [...warmup, ...quiz, ...ladder];
  }

  function createDecks(groups, storage, random = Math.random, storageKey = STORAGE_KEY) {
    const load = () => {
      try {
        const saved = JSON.parse(storage?.getItem(storageKey) || '{}');
        return saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {};
      } catch { return {}; }
    };
    let history = load();

    return {
      draw(group) {
        const tasks = groups[group];
        if (!Array.isArray(tasks) || !tasks.length) throw new Error(`Пустая подборка: ${group}`);
        const previous = history[group];
        const valid = new Set(tasks.map(task => task.id));
        const seen = new Set(Array.isArray(previous?.seen) ? previous.seen.filter(id => valid.has(id)) : []);
        let fresh = tasks.filter(task => !seen.has(task.id));
        if (!fresh.length) {
          seen.clear();
          fresh = tasks.length > 1 ? tasks.filter(task => task.id !== previous?.last) : tasks;
        }
        const chosen = fresh[Math.floor(random() * fresh.length)];
        seen.add(chosen.id);
        history = { ...history, [group]: { seen: [...seen], last: chosen.id } };
        try { storage?.setItem(storageKey, JSON.stringify(history)); } catch { /* Continue with the in-memory deck. */ }
        return chosen;
      },
    };
  }

  return { positionMap, outcome, uci, ladderLines, chooseKingReply, createBank, practiceSlots, createDecks };
});
