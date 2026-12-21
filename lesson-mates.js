/* Lichess puzzle database (CC0), https://database.lichess.org/lichess_db_puzzle.csv.zst
 * Export last modified: Sun, 01 Nov 2026 07:57:40 GMT. Scanned 1774 CSV rows.
 * FENs already include the opponent's first move. See scripts/import-lichess-mates.cjs.
 */
(function (root) {
 const puzzles = [
  {"id":"001KR","fen":"6k1/p1p3pp/4N3/1p6/2q1r1n1/2B5/PP4PP/3R1R1K w - - 0 29","rating":546,"difficulty":"easy","piece":"r","answer":"f1f8","lastMove":"h8g8"},
  {"id":"00465","fen":"5r1k/pp4pp/2p5/6q1/5R2/2P5/P1P2PPP/3rR1K1 w - - 0 28","rating":571,"difficulty":"easy","piece":"r","answer":"f4f8","lastMove":"d8f8"},
  {"id":"005Ep","fen":"5kr1/ppR3p1/3R3p/1n6/1r6/8/1P3PPP/2K5 w - - 5 32","rating":712,"difficulty":"easy","piece":"r","answer":"d6d8","lastMove":"d4b5"},
  {"id":"00Hfa","fen":"6k1/5ppp/5Bq1/8/p3R3/P6P/5rB1/R5K1 w - - 0 30","rating":643,"difficulty":"easy","piece":"r","answer":"e4e8","lastMove":"c2f2"},
  {"id":"00KgR","fen":"7k/1pq3p1/2p2r1p/3pPQ2/1p1P4/7P/1rB4K/5R2 w - - 0 36","rating":782,"difficulty":"easy","piece":"q","answer":"f5h7","lastMove":"f8f6"},
  {"id":"00NR5","fen":"R2r2k1/6pp/3N4/1nP5/6P1/1P3P2/P2K2n1/8 w - - 2 31","rating":539,"difficulty":"easy","piece":"r","answer":"a8d8","lastMove":"d7d8"},
  {"id":"00OPk","fen":"6rk/7p/R2N3P/3r4/1P5K/P7/8/8 w - - 5 51","rating":806,"difficulty":"easy","piece":"n","answer":"d6f7","lastMove":"b5d5"},
  {"id":"00WiZ","fen":"3r1rk1/p3R2p/b2P2p1/2p5/7Q/P2q1P1P/6P1/2R3K1 w - - 0 35","rating":565,"difficulty":"easy","piece":"q","answer":"h4h7","lastMove":"b6c5"},
  {"id":"00XNY","fen":"2r3k1/p4p2/1p1pq3/2p2p2/7R/2Q4P/1P3PP1/6K1 w - - 2 35","rating":505,"difficulty":"easy","piece":"q","answer":"c3h8","lastMove":"h7g8"},
  {"id":"00ggZ","fen":"5r1k/1pr3pp/p3b3/P7/1P5Q/4q1P1/6PK/RB6 w - - 0 38","rating":780,"difficulty":"easy","piece":"q","answer":"h4h7","lastMove":"c8c7"},
  {"id":"00lMW","fen":"2r4k/p5pp/1p2q3/2p3Q1/8/7P/PB3PP1/6K1 w - - 0 30","rating":668,"difficulty":"easy","piece":"q","answer":"g5g7","lastMove":"f7e6"},
  {"id":"016ow","fen":"1B3k2/5P2/5K2/7p/P4P1P/8/8/2q5 w - - 0 48","rating":703,"difficulty":"easy","piece":"b","answer":"b8d6","lastMove":"c2c1q"},
  {"id":"002vV","fen":"8/6k1/1R5p/5p1P/5P1K/6P1/8/r7 b - - 3 58","rating":511,"difficulty":"easy","piece":"r","answer":"a1h1","lastMove":"c6b6"},
  {"id":"007fJ","fen":"1Q6/5ppp/8/8/8/2pk3P/3p2P1/3K4 b - - 0 52","rating":557,"difficulty":"easy","piece":"p","answer":"c3c2","lastMove":"b7b8q"},
  {"id":"00BQD","fen":"4r3/3R1pkp/6p1/1P6/1b6/5B2/1P1R1PPP/6K1 b - - 0 36","rating":739,"difficulty":"easy","piece":"r","answer":"e8e1","lastMove":"d1d2"},
  {"id":"00C7m","fen":"8/5k2/1P4RK/6P1/1r6/8/8/8 b - - 2 58","rating":745,"difficulty":"easy","piece":"r","answer":"b4h4","lastMove":"h5h6"},
  {"id":"00EWi","fen":"8/8/5pkp/1RP5/1P3PKP/r7/8/8 b - - 0 48","rating":850,"difficulty":"easy","piece":"p","answer":"f6f5","lastMove":"b6b5"},
  {"id":"00HPz","fen":"6r1/7p/2pk1p2/P2p4/P2KbP2/2N1P3/5R1P/8 b - - 2 35","rating":810,"difficulty":"easy","piece":"p","answer":"c6c5","lastMove":"e2c3"},
  {"id":"00LWX","fen":"2r4k/5p2/4pNp1/6Pp/qQ5P/7r/2P5/1RKN4 b - - 3 37","rating":821,"difficulty":"easy","piece":"r","answer":"c8c2","lastMove":"d2b4"},
  {"id":"00Xiu","fen":"8/pp3Q1p/1n2B1pk/8/5PPq/7P/PPP5/2K5 b - - 0 31","rating":604,"difficulty":"easy","piece":"q","answer":"h4e1","lastMove":"f2f4"},
  {"id":"00f0m","fen":"7k/5Q2/3p2p1/3Nb1qp/4P3/1P5P/r5P1/5R1K b - - 0 37","rating":638,"difficulty":"easy","piece":"q","answer":"g5g2","lastMove":"f3f7"},
  {"id":"00jUu","fen":"8/5ppk/p1Q4p/7P/1q2P3/5P2/1P4P1/1KRn4 b - - 3 45","rating":547,"difficulty":"easy","piece":"q","answer":"b4b2","lastMove":"c5c1"},
  {"id":"00ohT","fen":"6rk/3R3p/4P2r/1p3p2/p7/P1P5/1P3Rp1/4Q1K1 b - - 2 42","rating":611,"difficulty":"easy","piece":"r","answer":"h6h1","lastMove":"h2g1"},
  {"id":"016aw","fen":"6k1/4pp2/3p2p1/8/1P1QP2p/5Pqb/6B1/2R3K1 b - - 0 38","rating":651,"difficulty":"easy","piece":"q","answer":"g3g2","lastMove":"f1g2"},
  {"id":"0082f","fen":"r4rk1/2q2ppp/3pp3/4Pb1N/1p6/1p4Q1/PPP3PP/1K1RR3 w - - 0 22","rating":864,"difficulty":"medium","piece":"q","answer":"g3g7","lastMove":"a4b3"},
  {"id":"00AGs","fen":"rn5Q/4kp2/2p1p1r1/1q4p1/8/8/4NPPP/3R1K1R w - - 6 24","rating":898,"difficulty":"medium","piece":"q","answer":"h8d8","lastMove":"e8e7"},
  {"id":"00AfZ","fen":"2r3kq/Q7/8/1brpN3/5Pp1/4P1P1/6K1/1B6 w - - 0 44","rating":972,"difficulty":"medium","piece":"q","answer":"a7f7","lastMove":"f6h8"},
  {"id":"00Hxb","fen":"1rb2k2/p4ppp/2B5/2pr1NP1/2P5/P7/7P/4R1K1 w - - 0 28","rating":1125,"difficulty":"medium","piece":"r","answer":"e1e8","lastMove":"d8d5"},
  {"id":"00ITc","fen":"3r1rk1/5pp1/7p/8/b2Qp1n1/1P6/PB1q1PP1/R5K1 w - - 0 26","rating":921,"difficulty":"medium","piece":"q","answer":"d4g7","lastMove":"d7a4"},
  {"id":"00IaZ","fen":"4R3/4R3/1k1K2p1/1P6/1P6/2rp3r/8/8 w - - 4 46","rating":923,"difficulty":"medium","piece":"r","answer":"e8b8","lastMove":"b7b6"},
  {"id":"00J7i","fen":"3r2k1/pQ4pp/4p1n1/2q5/2P5/2B3P1/P4PBP/6K1 w - - 0 25","rating":978,"difficulty":"medium","piece":"q","answer":"b7g7","lastMove":"f7e6"},
  {"id":"00JO7","fen":"5rk1/pp4pR/4p1r1/2qp4/8/2P4Q/PP3RPP/6K1 w - - 1 23","rating":986,"difficulty":"medium","piece":"r","answer":"h7h8","lastMove":"c7c5"},
  {"id":"00KRo","fen":"4r3/pp1b2pp/8/2pPkpK1/2P1p2P/2P3P1/P3R3/2B5 w - - 3 27","rating":906,"difficulty":"medium","piece":"b","answer":"c1f4","lastMove":"d6e5"},
  {"id":"00Ozz","fen":"3kr3/3n1B1p/2pP4/p1n5/Ppp5/8/1P3PPP/4R1K1 w - - 0 33","rating":865,"difficulty":"medium","piece":"r","answer":"e1e8","lastMove":"f8e8"},
  {"id":"00Pw1","fen":"5r1k/2p3Rp/3p4/p2Pn3/1p2B3/1P6/PKP1r2P/6R1 w - - 2 29","rating":1064,"difficulty":"medium","piece":"r","answer":"g7h7","lastMove":"f2e2"},
  {"id":"00SMl","fen":"r4rk1/ppp2pn1/3p4/q2N4/1n1PP3/5P2/PPP5/1K1R1B1R w - - 3 19","rating":880,"difficulty":"medium","piece":"n","answer":"d5f6","lastMove":"c6b4"},
  {"id":"000pA","fen":"5rk1/5pp1/7p/3p4/1KpPn3/4PPP1/1P2N1P1/r4R1R b - - 0 24","rating":1008,"difficulty":"medium","piece":"r","answer":"f8b8","lastMove":"b3b4"},
  {"id":"002CP","fen":"r5k1/pp4pp/4p1q1/4p3/3n4/P3Q1P1/1PP4P/2KR1R2 b - - 5 24","rating":923,"difficulty":"medium","piece":"q","answer":"g6c2","lastMove":"f2e3"},
  {"id":"002Q2","fen":"7k/p4R1p/3p3B/2pN1n2/2PbB1b1/3P2P1/P3r3/5R1K b - - 0 28","rating":985,"difficulty":"medium","piece":"n","answer":"f5g3","lastMove":"f4h6"},
  {"id":"004WZ","fen":"r6k/1b3pp1/p1q1pn1p/2p5/P1B5/1PN4Q/2P1RP1P/R5K1 b - - 0 26","rating":866,"difficulty":"medium","piece":"q","answer":"c6h1","lastMove":"f1g1"},
  {"id":"007hv","fen":"6k1/5p1p/1p4p1/p1bN1p2/2Pq1P2/1PQ4P/1P4P1/7K b - - 2 32","rating":1069,"difficulty":"medium","piece":"q","answer":"d4g1","lastMove":"d2c3"},
  {"id":"009eX","fen":"2r3k1/7p/6q1/p1Np4/Qp2pr2/P4P2/1PR2P1K/6R1 b - - 1 36","rating":909,"difficulty":"medium","piece":"r","answer":"f4h4","lastMove":"f1g1"},
  {"id":"00Bm8","fen":"8/6kp/4b1q1/1p6/1PpPN2Q/2P1P3/r5P1/5RK1 b - - 0 34","rating":1087,"difficulty":"medium","piece":"q","answer":"g6g2","lastMove":"d2e4"},
  {"id":"00H9n","fen":"7k/6p1/8/4p3/Pp1Q4/1P3b1q/6P1/5RK1 b - - 0 45","rating":860,"difficulty":"medium","piece":"q","answer":"h3g2","lastMove":"d2d4"},
  {"id":"00HHN","fen":"4r2k/p4R1p/1p6/2p5/2P5/1P4R1/r5PP/2K5 b - - 1 32","rating":887,"difficulty":"medium","piece":"r","answer":"e8e1","lastMove":"f6f7"},
  {"id":"00LWa","fen":"2r3k1/5ppp/2P5/8/5P2/P5Pn/6BP/R5RK b - - 0 32","rating":867,"difficulty":"medium","piece":"n","answer":"h3f2","lastMove":"e1g1"},
  {"id":"00Yfi","fen":"1Q6/5p1k/4b1pp/5B2/3p2KP/6P1/P3R3/5r2 b - - 0 45","rating":947,"difficulty":"medium","piece":"b","answer":"e6f5","lastMove":"e5e2"},
  {"id":"00YqR","fen":"5k2/p1p4Q/1pPpBp2/2qP3b/8/2P5/P6P/7K b - - 0 33","rating":902,"difficulty":"medium","piece":"b","answer":"h5f3","lastMove":"d3h7"}
 ];
 if (typeof module === 'object' && module.exports) module.exports = puzzles;
 else root.WarmupMateBank = puzzles;
})(typeof globalThis === 'undefined' ? this : globalThis);
