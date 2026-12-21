/* Original teaching positions. Rotations practise the same ideas on all four edges. */
(function (root, factory) {
  const bank = factory();
  if (typeof module === 'object' && module.exports) module.exports = bank;
  else root.WarmupEndgameBank = bank;
})(globalThis, function () {
  'use strict';

  const files = 'abcdefgh';
  const ladderTemplates = [
    [
      ['h1', 'a7', 'b6', 'e8', 'b6b8'],
      ['e1', 'h7', 'g6', 'c8', 'g6g8'],
      ['d1', 'b7', 'f5', 'd8', 'f5f8'],
    ],
    [
      ['h1', 'a6', 'b5', 'e7', 'b5b7 a6a8'],
      ['a1', 'h6', 'f4', 'c7', 'f4f7 h6h8'],
      ['d1', 'b6', 'a4', 'g7', 'a4a7 b6b8'],
    ],
    [
      ['h1', 'a4', 'b3', 'g5', 'b3b5 a4a6 b5b7 a6a8'],
      ['a1', 'h3', 'g2', 'a4', 'g2g4 h3h5 g4g6 h5h7 g6g8'],
      ['h1', 'a2', 'b3', 'h5', 'a2a4 b3b5 a4a6 b5b7 a6a8'],
    ],
    [
      ['h1', 'h5', 'b4', 'g6', 'h5a5 b4b6 a5a7 b6b8'],
      ['a1', 'a6', 'g5', 'b7', 'a6h6 g5g7 h6h8'],
      ['h1', 'g4', 'b3', 'h5', 'g4a4 b3b5 a4a6 b5b7 a6a8'],
    ],
  ];

  const quizTemplates = {
    check: [
      ['h1', 'a8', 'b6', 'e8'],
      ['h1', 'b7', 'c8', 'a8'],
      ['a1', 'c8', 'b7', 'd8'],
    ],
    mate: [
      ['h1', 'a7', 'b8', 'e8'],
      ['d1', 'h8', 'g7', 'a8'],
      ['b2', 'f7', 'f8', 'g8'],
    ],
    stalemate: [
      ['h1', 'b7', 'd7', 'a8'],
      ['f7', 'g7', 'e5', 'h8'],
      ['b1', 'a7', 'c7', 'b8'],
    ],
  };

  function rotate(square, turns) {
    let file = files.indexOf(square[0]);
    let rank = Number(square[1]) - 1;
    for (let turn = 0; turn < turns; turn++) [file, rank] = [7 - rank, file];
    return `${files[file]}${rank + 1}`;
  }

  function toFen(pieces, turn) {
    const ranks = [];
    for (let rank = 8; rank >= 1; rank--) {
      let row = '';
      for (const file of files) row += pieces[`${file}${rank}`] || '.';
      ranks.push(row.replace(/\.+/g, empty => String(empty.length)));
    }
    return `${ranks.join('/')} ${turn} - - 0 1`;
  }

  function makeTask(template, turns, turn) {
    const [whiteKing, rookA, rookB, blackKing] = template.slice(0, 4).map(square => rotate(square, turns));
    return toFen({ [whiteKing]: 'K', [rookA]: 'R', [rookB]: 'R', [blackKing]: 'k' }, turn);
  }

  const rotations = [0, 1, 2, 3];
  const ladder = ladderTemplates.flatMap((templates, tier) => templates.flatMap((template, index) => rotations.map(turns => ({
    id: `ladder-${tier + 1}-${index + 1}-${turns}`,
    tier: tier + 1,
    fen: makeTask(template, turns, 'w'),
    plan: template[4].split(' ').map(uci => rotate(uci.slice(0, 2), turns) + rotate(uci.slice(2), turns)),
  }))));

  const quiz = Object.entries(quizTemplates).flatMap(([answer, templates]) => templates.flatMap((template, index) => rotations.map(turns => ({
    id: `quiz-${answer}-${index + 1}-${turns}`,
    answer,
    fen: makeTask(template, turns, 'b'),
  }))));

  return { ladder, quiz };
});
