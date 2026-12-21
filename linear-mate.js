(function (root) {
  'use strict';

  const { Chess } = root.WarmupChess;
  const rules = root.WarmupLessonRules;
  const { Board } = root.ChessBoard;
  const pieceTypes = Object.fromEntries(Object.entries(root.ChessCore.TYPES).map(([name, code]) => [code, name]));
  const pieceNames = root.ChessCore.NAMES;
  const files = 'abcdefgh';
  const phases = {
    warmup: { label: 'Мат в один ход', stage: 'Разминка', prompt: 'Сделай ход, после которого у соперника не останется защиты от шаха.' },
    quiz: { label: 'Шах, мат или пат?', stage: 'Разбор позиции', prompt: 'Проверь, атакован ли король и может ли он сделать законный ход.' },
    ladder: { label: 'Линейный мат', stage: 'Две ладьи', prompt: 'Оттесни короля к краю. Оставляй одну ладью держать линию, пока вторая делает следующий шаг.' },
  };
  const levels = {
    1: { label: 'Мат у края', prompt: 'Король уже у края. Какой ладьёй дать мат, чтобы другая закрыла путь назад?' },
    2: { label: 'Две ступени', prompt: 'Одна линия уже под контролем. Оттесни короля на край и поставь мат.' },
    3: { label: 'Из глубины доски', prompt: phases.ladder.prompt },
    4: { label: 'Ладья под угрозой', prompt: 'Найди атакованную ладью. Уведи её в безопасное место, сохрани линию и доведи дело до мата.' },
  };
  const outcomes = { mate: 'Мат', stalemate: 'Пат', check: 'Шах' };

  function sideText(color) {
    return color === 'w' ? 'Ход белых' : 'Ход чёрных';
  }

  function arrowFor(uci) {
    return { from: uci.slice(0, 2), to: uci.slice(2, 4) };
  }

  function describeReply(move) {
    if (move.captured) return `${pieceNames[pieceTypes[move.piece]]} может взять фигуру на ${move.to}.`;
    return `${pieceNames[pieceTypes[move.piece]]} может пойти на ${move.to}.`;
  }

  function lessonStorage() {
    try { return root.localStorage; } catch { return undefined; }
  }

  function mount(showScreen) {
    const element = id => document.getElementById(id);
    const board = new Board(element('linearBoard'));
    const menu = element('lessonsMenu');
    const menuButton = element('lessonsButton');
    const squareGroup = element('linearSquares');
    const nextButton = element('linearNext');
    const hintButton = element('linearHint');
    const undoButton = element('linearUndo');
    const skipButton = element('linearSkip');
    const choiceButtons = [...element('linearChoices').querySelectorAll('button')];
    const mates = root.WarmupMateBank;
    const endgames = root.WarmupEndgameBank;
    const decks = rules.createDecks(rules.createBank(mates, endgames), lessonStorage());
    let session = null;
    let current = null;

    element('linearWarmupCount').textContent = `${mates.length} задач Lichess`;
    element('linearQuizCount').textContent = `${endgames.quiz.length} позиций`;
    element('linearLadderCount').textContent = `${endgames.ladder.length} задач · 4 уровня`;

    const squares = new Map();
    for (let rank = 8; rank >= 1; rank--) {
      for (const file of files) {
        const square = file + rank;
        const tile = document.createElement('button');
        tile.type = 'button';
        tile.className = 'linear-square';
        tile.dataset.square = square;
        tile.tabIndex = -1;
        squareGroup.append(tile);
        squares.set(square, tile);
      }
    }

    const cancelDrag=bindChessDrag(squareGroup,board,s=>canMove()&&current.game.get(s)?.color===current.game.turn(),(from,to)=>to?play(from,to):chooseSquare(from));
    function leave() {
      cancelDrag();
      board.cancel();
      session = null;
      current = null;
    }

    const theoryBoard = new Board(element('ladderArt'));
    let frame = 0;
    function theory(i) {
      frame=i;
      Teaching.ladderFrame(theoryBoard,element('ladderText'),i);
      element('ladderStep').textContent='Теория · '+(i+1)+' из 4';
      element('linearIntroTitle').textContent=['Две ладьи работают вместе','Король отступает','Ладьи меняются ролями','Линейный мат'][i];
      element('ladderBack').hidden=!i;
      element('ladderRestart').hidden=i!==3;
      element('linearBegin').textContent=i===3?'Начать практику':'Показать ход';
    }
    element('ladderBack').onclick=()=>theory(Math.max(0,frame-1));
    element('ladderRestart').onclick=()=>theory(0);
    function openOverview(screen) {
      if (menu.open) menu.close();
      leave();
      const isBank = screen === 'bank';if(!isBank)theory(0);
      showScreen(isBank ? 'linearBankView' : 'linearIntroView');
      element(isBank ? 'linearBankTitle' : 'linearIntroTitle').focus({ preventScroll: true });
    }

    function start(mode = 'lesson') {
      leave();
      session = { mode, slots: rules.practiceSlots(mode), index: 0, results: [] };
      showScreen('linearTaskView');
      loadTask();
    }

    function loadTask() {
      const slot = session.slots[session.index];
      if (!slot) { showResult(); return; }
      const task = decks.draw(slot.group);
      const game = new Chess(task.fen);
      current = {
        task, phase: slot.phase, game, notice: null, arrow: null, marks: [],
        selected: null, cursor: game.moves({ verbose: true })[0]?.from || 'e4',
        lastMove: task.lastMove || null, finished: false, blocked: false, busy: false, answer: null,
      };
      renderTask();
      element('linearTaskTitle').focus({ preventScroll: true });
    }

    function canMove() {
      return current && current.phase !== 'quiz' && !current.finished && !current.blocked && !current.busy;
    }

    function renderStages() {
      const used = [...new Set(session.slots.map(slot => slot.phase))];
      const steps = used.map(phase => {
        const entry = document.createElement('li');
        const index = used.indexOf(phase);
        if (phase === current.phase) entry.setAttribute('aria-current', 'step');
        else if (index < used.indexOf(current.phase)) entry.classList.add('completed');
        entry.textContent = phases[phase].stage;
        return entry;
      });
      element('linearStages').replaceChildren(...steps);
      element('linearCounter').textContent = `Задание ${session.index + 1} из ${session.slots.length}`;
    }

    function renderTask() {
      const phase = phases[current.phase];
      const level = levels[current.task.tier];
      element('linearTaskStage').textContent = level ? `Уровень ${current.task.tier} · ${level.label}` : phase.stage;
      element('linearTaskTitle').textContent = phase.label;
      element('linearPrompt').textContent = level?.prompt || phase.prompt;
      renderStages();
      renderPosition();
      renderControls();
    }

    function renderTurn() {
      const turn = element('linearTurn');
      turn.dataset.color = current.game.turn();
      turn.textContent = current.busy ? 'Фигуры ходят…' : current.finished && current.phase !== 'quiz'
        ? 'Мат поставлен' : sideText(current.game.turn());
    }

    function renderPosition() {
      const position = rules.positionMap(current.game);
      board.render(position, { from: current.selected });
      if (current.lastMove) {
        const { from, to } = arrowFor(current.lastMove);
        board.mark(from, '#eab929', .24);
        board.mark(to, '#eab929', .33);
        if (current.selected) board.mark(current.selected, '#ffd54a', .62);
      }
      for (const mark of current.marks) board.mark(mark.square, mark.color, mark.opacity);
      if (current.arrow) board.arrow(current.arrow.move, current.arrow.color);

      const enabled = canMove();
      squareGroup.hidden = current.phase === 'quiz';
      for (const [square, tile] of squares) {
        const piece = position[square];
        const color = piece?.[0] === 'w' ? 'белые' : 'чёрные';
        const text = piece ? `${color}, ${pieceNames[pieceTypes[piece[1]]].toLowerCase()}` : 'пусто';
        tile.setAttribute('aria-label', `${square}, ${text}`);
        tile.toggleAttribute('data-grab', enabled && current.game.get(square)?.color===current.game.turn());
        tile.setAttribute('aria-pressed', String(current.selected === square));
        tile.tabIndex = enabled && square === current.cursor ? 0 : -1;
      }
      squareGroup.setAttribute('aria-disabled', String(!enabled));
      renderTurn();markFeedback();
      element('linearBoardCaption').textContent = current.phase === 'quiz'
        ? 'Посмотри, какие поля доступны королю.' : 'Выбери фигуру, затем клетку назначения.';
    }

    function markFeedback(){
      Teaching.highlight(board,element('linearFeedbackTitle'));
      Teaching.highlight(board,element('linearFeedbackCopy'),{},false);
    }
    function renderControls() {
      const { phase, game, finished, blocked, busy, notice, answer } = current;
      element('linearChoices').hidden = phase !== 'quiz';
      for (const button of choiceButtons) {
        const value = button.dataset.linearAnswer;
        button.disabled = finished;
        button.classList.toggle('is-correct', finished && value === current.task.answer);
        button.classList.toggle('is-wrong', finished && value === answer && value !== current.task.answer);
      }
      nextButton.hidden = !finished;
      nextButton.textContent = session.index === session.slots.length - 1 ? 'Посмотреть результат' : 'Следующая задача';
      hintButton.hidden = finished || blocked;
      hintButton.disabled = busy;
      undoButton.hidden = phase !== 'ladder' || finished || !game.history().length;
      undoButton.disabled = busy;
      skipButton.hidden = finished;
      skipButton.disabled = busy;

      const feedback = element('linearFeedback');
      feedback.hidden = !notice;
      feedback.classList.toggle('incorrect', notice?.kind === 'error');
      feedback.classList.toggle('is-tip', notice?.kind === 'tip');
      element('linearFeedbackTitle').textContent = notice?.title || '';
      element('linearFeedbackCopy').textContent = notice?.text || '';
      markFeedback();
      const source = element('linearSource');
      source.hidden = phase !== 'warmup' || !finished;
      if (!source.hidden) source.href = `https://lichess.org/training/${current.task.id}`;
    }

    function notice(title, text, kind = 'tip') {
      current.notice = { title, text, kind };
      renderControls();
    }

    function complete(correct) {
      current.finished = true;
      current.busy = false;
      session.results.push({ phase: current.phase, correct });
      renderPosition();
      renderControls();
      nextButton.focus({ preventScroll: true });
    }

    function next() {
      session.index++;
      loadTask();
    }

    function chooseAnswer(answer) {
      if (!current || current.phase !== 'quiz' || current.finished) return;
      current.answer = answer;
      const game = current.game;
      const expected = rules.outcome(game);
      const king = game.board().flat().find(piece => piece?.color === game.turn() && piece.type === 'k');
      const replies = game.moves({ verbose: true });
      const correct = expected === answer;
      let text;
      if (expected === 'check') {
        text = `Король под шахом, и у него есть защита. ${describeReply(replies[0])}`;
        current.marks = replies.map(move => ({ square: move.to, color: '#43c899', opacity: .48 }));
      } else if (expected === 'mate') {
        text = 'Король под шахом, и законной защиты нет.';
      } else {
        text = 'Шаха нет, а законных ходов нет. Партия заканчивается вничью.';
      }
      if (king) current.marks.push({ square: king.square, color: expected === 'stalemate' ? '#b293e5' : '#ed6487', opacity: .62 });
      current.notice = { title: correct ? `Верно, это ${outcomes[expected].toLowerCase()}.` : `Это ${outcomes[expected].toLowerCase()}.`, text, kind: correct ? 'success' : 'error' };
      complete(correct);
    }

    async function animateMove(taskState, move) {
      const { game } = taskState;
      const position = rules.positionMap(game);
      const played = game.move(move);
      taskState.lastMove = played.lan;
      const finished = await board.animate({
        from: played.from, to: played.to, type: pieceTypes[played.piece], position,
        afterPosition: rules.positionMap(game),
      }, 360);
      return finished && current === taskState;
    }

    function failLadder(title, text) {
      current.blocked = true;
      current.busy = false;
      renderPosition();
      notice(title, text, 'error');
      undoButton.focus({ preventScroll: true });
    }

    async function play(from, to) {
      if (!canMove()) return;
      const taskState = current;
      const { game, phase } = taskState;
      const move = game.moves({ square: from, verbose: true }).find(candidate => candidate.to === to);
      if (!move) {
        taskState.marks = [{ square: to, color: '#ed6487', opacity: .63 }];
        renderPosition();
        notice('Так ходить нельзя.', 'Проверь путь фигуры и безопасность своего короля.', 'error');
        return;
      }

      taskState.selected = null;
      taskState.arrow = null;
      taskState.marks = [];
      if (phase === 'warmup' && !move.san.endsWith('#')) {
        game.move(move);
        const result = rules.outcome(game);
        const reply = result === 'check' ? game.moves({ verbose: true })[0] : null;
        game.undo();
        taskState.arrow = { move: { ...move, type: pieceTypes[move.piece] }, color: '#c53263' };
        renderPosition();
        if (result === 'stalemate') notice('Получается пат.', 'У соперника нет ходов, и его король вне шаха. Попробуй другой ход.', 'error');
        else if (reply) notice('У соперника есть защита.', describeReply(reply), 'error');
        else notice('Король вне шаха.', 'Найди ход, который объявляет шах и закрывает все ответы.', 'error');
        return;
      }

      taskState.busy = true;
      taskState.notice = null;
      squareGroup.setAttribute('aria-disabled', 'true');
      renderControls();
      renderTurn();markFeedback();
      if (!await animateMove(taskState, move)) return;

      if (game.isCheckmate()) {
        if (phase === 'warmup') {
          taskState.notice = { title: 'Мат!', text: 'У соперника нет законного ответа на шах.', kind: 'success' };
        } else {
          const lines = rules.ladderLines(game);
          if (!lines) {
            failLadder('Мат поставлен.', 'Для линейного мата расположи ладьи на соседних линиях: одна держит край, другая закрывает отход.');
            return;
          }
          for (const [square] of squares) {
            if (square[lines.axis] === lines.inside) taskState.marks.push({ square, color: '#43c899', opacity: .36 });
          }
          const direction = lines.axis === 0 ? 'вертикаль' : 'горизонталь';
          taskState.notice = { title: 'Линейный мат!', text: `Одна ладья перекрыла ${direction} ${lines.inside}, другая объявила шах на линии ${lines.edge}.`, kind: 'success' };
        }
        complete(true);
        return;
      }

      if (game.isStalemate()) {
        failLadder('Пат.', 'Король без ходов и вне шаха. Верни ход и оставь ему возможность отступить, пока готовишь мат.');
        return;
      }
      const reply = rules.chooseKingReply(game);
      if (!reply || !await animateMove(taskState, reply)) return;
      if (reply.captured === 'r') {
        taskState.marks = [{ square: reply.to, color: '#ed6487', opacity: .65 }];
        failLadder('Король взял ладью.', `На ${reply.to} она оказалась под ударом. Верни ход и найди безопасное поле.`);
        return;
      }
      if (game.isDraw()) {
        failLadder('Позиция привела к ничьей.', 'Верни ход и попробуй ограничить короля по другой линии.');
        return;
      }

      taskState.busy = false;
      taskState.cursor = move.to;
      renderPosition();
      if (move.san.endsWith('+')) notice(`Король ушёл на ${reply.to}.`, 'Покажи линию, которая закрывает ему путь назад.');
      else notice(`Король на ${reply.to}.`, 'Проверь, какая ладья держит границу и где сделать следующую ступень.');
    }

    function chooseSquare(square) {
      if (!canMove()) return;
      current.cursor = square;
      const piece = current.game.get(square);
      if (piece?.color === current.game.turn()) {
        current.selected = current.selected === square ? null : square;
        current.arrow = null;
        current.marks = [];
        renderPosition();
      } else if (current.selected) {
        void play(current.selected, square);
      } else {
        notice('Выбери свою фигуру.', sideText(current.game.turn()) + '.');
      }
    }

    function hint() {
      if (!current || current.busy || current.finished || current.blocked) return;
      const { task, game, phase } = current;
      if (phase === 'quiz') {
        notice('Проверь два признака.', 'Атакован ли король? Есть ли у него законный ход?');
        return;
      }

      let candidate = task.answer;
      if (phase === 'ladder') {
        const played = game.history({ verbose: true }).filter(move => move.color === 'w').map(move => move.lan);
        candidate = played.every((move, index) => move === task.plan[index]) ? task.plan[played.length] : null;
        if (!candidate) {
          const matingMoves = game.moves({ verbose: true }).filter(move => move.san.endsWith('#'));
          const ladder = matingMoves.find(move => {
            game.move(move);
            const matches = rules.ladderLines(game);
            game.undo();
            return matches;
          });
          candidate = ladder?.lan;
        }
      }

      if (candidate) {
        const move = arrowFor(candidate);
        current.arrow = { move: { ...move, type: pieceTypes[game.get(move.from)?.type] }, color: '#ffea00' };
        current.marks = [];
        renderPosition();
        notice('Посмотри на стрелку.', phase === 'warmup' ? 'Какие поля соперника закрывает этот ход?' : 'Определи, какая ладья держит линию после этого хода.');
      } else {
        notice('Проверь план.', 'Найди линию, которую король не может пересечь. Можно вернуть предыдущий ход и сравнить позиции.');
      }
    }

    function undo() {
      if (!current || current.phase !== 'ladder' || current.busy || current.finished) return;
      const { game } = current;
      if (game.turn() === 'w') game.undo();
      game.undo();
      current.lastMove = game.history({ verbose: true }).at(-1)?.lan || null;
      current.selected = null;
      current.arrow = null;
      current.marks = [];
      current.blocked = false;
      renderPosition();
      notice('Ход возвращён.', 'Попробуй другое продолжение.');
      squares.get(current.cursor)?.focus({ preventScroll: true });
    }

    function showResult() {
      board.cancel();
      current = null;
      const title = session.mode === 'lesson' ? 'Занятие пройдено!' : 'Подборка пройдена!';
      element('linearResultTitle').textContent = title;
      const solved = session.results.filter(result => result.correct).length;
      element('linearResultScore').textContent = `${solved} / ${session.slots.length}`;
      const summaries = [...new Set(session.slots.map(slot => slot.phase))].map(phase => {
        const results = session.results.filter(result => result.phase === phase);
        const entry = document.createElement('li');
        const label = document.createElement('span');
        label.textContent = phases[phase].stage;
        const score = document.createElement('strong');
        score.textContent = `${results.filter(result => result.correct).length} / ${results.length}`;
        entry.append(label, score);
        return entry;
      });
      element('linearResultList').replaceChildren(...summaries);
      const skipped = session.results.filter(result => result.skipped).length;
      element('linearResultCopy').textContent = skipped
        ? `Пропущено ${skipped}. Выбери тему в банке, чтобы потренироваться ещё.`
        : 'Попробуй новую подборку или повтори любимый этап из банка задач.';
      showScreen('linearResultView');
      element('linearResultTitle').focus({ preventScroll: true });
    }

    menuButton.addEventListener('click', () => {
      if (menu.open) menu.close();
      else {
        menu.showModal();
        menuButton.setAttribute('aria-expanded', 'true');
      }
    });
    element('lessonsClose').addEventListener('click', () => menu.close());
    menu.addEventListener('close', () => menuButton.setAttribute('aria-expanded', 'false'));
    menu.addEventListener('click', event => {
      if (event.target === menu && event.clientX < menu.getBoundingClientRect().left) menu.close();
    });

    document.addEventListener('click', event => {
      const screen = event.target.closest('[data-linear-screen]');
      if (screen) openOverview(screen.dataset.linearScreen);
      const practice = event.target.closest('[data-linear-practice]');
      if (practice) start(practice.dataset.linearPractice);
      const answer = event.target.closest('[data-linear-answer]');
      if (answer) chooseAnswer(answer.dataset.linearAnswer);
    });
    element('linearBegin').addEventListener('click', () => frame===3?start():theory(frame+1));
    element('linearReplay').addEventListener('click', () => start(session.mode));
    hintButton.addEventListener('click', hint);
    undoButton.addEventListener('click', undo);
    nextButton.addEventListener('click', () => { if (current?.finished) next(); });
    skipButton.addEventListener('click', () => {
      if (!current || current.busy || current.finished) return;
      session.results.push({ phase: current.phase, correct: false, skipped: true });
      next();
    });

    squareGroup.addEventListener('click', event => {
      const square = event.target.closest('[data-square]')?.dataset.square;
      if (square) chooseSquare(square);
    });
    squareGroup.addEventListener('keydown', event => {
      if (!canMove() || !event.target.dataset.square) return;
      const delta = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[event.key];
      if (!delta) return;
      event.preventDefault();
      const square = event.target.dataset.square;
      const file = Math.min(7, Math.max(0, files.indexOf(square[0]) + delta[0]));
      const rank = Math.min(8, Math.max(1, Number(square[1]) + delta[1]));
      current.cursor = `${files[file]}${rank}`;
      renderPosition();
      squares.get(current.cursor).focus({ preventScroll: true });
    });
    document.addEventListener('keydown', event => {
      if (!current || menu.open || event.repeat || event.ctrlKey || event.altKey || event.metaKey) return;
      const answer = { 1: 'mate', 2: 'stalemate', 3: 'check' }[event.key];
      if (answer && current.phase === 'quiz' && !current.finished) {
        event.preventDefault();
        chooseAnswer(answer);
      }
    });
    return { leave, open:()=>openOverview('lesson') };
  }

  root.WarmupLinearLesson = { mount };
})(globalThis);



