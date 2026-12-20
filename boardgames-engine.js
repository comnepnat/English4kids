/**
 * English4Kids - Board Games Engine (Caro / Gomoku & Chess)
 * Pure JS module with zero DOM dependencies.
 * Exports window.BoardGamesEngine in browsers and module.exports in Node.js.
 */
(function (root) {
  'use strict';

  /* =========================================================================
     CARO (GOMOKU) ENGINE
     ========================================================================= */
  const CARO_LEVELS = {
    1: {
      level: 1,
      id: 'easy1',
      size: 9,
      winLen: 4,
      nameEn: 'Beginner',
      nameVi: 'Tập sự',
      badge: '🌱',
      descEn: '9×9 board, 4 in a row to win',
      descVi: 'Bàn 9×9, nối 4 quân liên tiếp để thắng'
    },
    2: {
      level: 2,
      id: 'easy2',
      size: 11,
      winLen: 5,
      nameEn: 'Easy',
      nameVi: 'Dễ',
      badge: '🙂',
      descEn: '11×11 board, 5 in a row to win',
      descVi: 'Bàn 11×11, nối 5 quân liên tiếp để thắng'
    },
    3: {
      level: 3,
      id: 'medium',
      size: 13,
      winLen: 5,
      nameEn: 'Medium',
      nameVi: 'Trung bình',
      badge: '🌟',
      descEn: '13×13 board, smart 2-step AI',
      descVi: 'Bàn 13×13, AI tính trước 2 bước'
    },
    4: {
      level: 4,
      id: 'hard',
      size: 15,
      winLen: 5,
      nameEn: 'Master',
      nameVi: 'Cao thủ',
      badge: '🔥',
      descEn: '15×15 board, strong 3-step AI',
      descVi: 'Bàn 15×15, AI tính trước 3 bước'
    }
  };

  const CARO_DIRS = [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1]
  ];

  function caroIndex(size, r, c) {
    return r * size + c;
  }

  function createCaroState(level) {
    const lvl = CARO_LEVELS[level] ? Number(level) : 2;
    const cfg = CARO_LEVELS[lvl];
    return {
      level: lvl,
      size: cfg.size,
      winLen: cfg.winLen,
      board: new Array(cfg.size * cfg.size).fill(0),
      turn: 1, // 1 = X, 2 = O
      history: [],
      winner: 0, // 0 = playing, 1 = X, 2 = O, 'draw' = draw
      winLine: [],
      lastMove: null
    };
  }

  function analyzeCaroCellAxis(board, size, winLen, r, c, dr, dc, player) {
    // Assumes board[r*size+c] === player (virtually or actually)
    let count = 1;
    let openEnds = 0;

    // Forward direction
    let nr = r + dr;
    let nc = c + dc;
    while (nr >= 0 && nr < size && nc >= 0 && nc < size && board[nr * size + nc] === player) {
      count++;
      nr += dr;
      nc += dc;
    }
    if (nr >= 0 && nr < size && nc >= 0 && nc < size && board[nr * size + nc] === 0) {
      openEnds++;
    }

    // Backward direction
    nr = r - dr;
    nc = c - dc;
    while (nr >= 0 && nr < size && nc >= 0 && nc < size && board[nr * size + nc] === player) {
      count++;
      nr -= dr;
      nc -= dc;
    }
    if (nr >= 0 && nr < size && nc >= 0 && nc < size && board[nr * size + nc] === 0) {
      openEnds++;
    }

    return { count, openEnds };
  }

  function findCaroWinLine(board, size, winLen, r, c, player) {
    for (let d = 0; d < CARO_DIRS.length; d++) {
      const [dr, dc] = CARO_DIRS[d];
      const line = [{ r, c }];

      let nr = r + dr;
      let nc = c + dc;
      while (nr >= 0 && nr < size && nc >= 0 && nc < size && board[nr * size + nc] === player) {
        line.push({ r: nr, c: nc });
        nr += dr;
        nc += dc;
      }

      nr = r - dr;
      nc = c - dc;
      while (nr >= 0 && nr < size && nc >= 0 && nc < size && board[nr * size + nc] === player) {
        line.unshift({ r: nr, c: nc });
        nr -= dr;
        nc -= dc;
      }

      if (line.length >= winLen) {
        return line;
      }
    }
    return null;
  }

  function scoreCaroPattern(count, openEnds, winLen) {
    if (count >= winLen) return 10000000;
    if (openEnds === 0) return 0;

    const diff = winLen - count;
    if (diff === 1) {
      return openEnds === 2 ? 500000 : 60000;
    }
    if (diff === 2) {
      return openEnds === 2 ? 12000 : 1500;
    }
    if (diff === 3) {
      return openEnds === 2 ? 600 : 120;
    }
    if (diff === 4) {
      return openEnds === 2 ? 50 : 10;
    }
    return 0;
  }

  function evaluateCaroPlacement(board, size, winLen, r, c, player) {
    let total = 0;
    let openThrees = 0;
    let fours = 0;

    for (let d = 0; d < CARO_DIRS.length; d++) {
      const [dr, dc] = CARO_DIRS[d];
      const { count, openEnds } = analyzeCaroCellAxis(board, size, winLen, r, c, dr, dc, player);
      const s = scoreCaroPattern(count, openEnds, winLen);
      total += s;

      if (count === winLen - 1 && openEnds >= 1) fours++;
      if (count === winLen - 2 && openEnds === 2) openThrees++;
    }

    // Bonus for forks (double open-three, four + open-three, double four)
    if (fours >= 2) total += 800000;
    else if (fours >= 1 && openThrees >= 1) total += 400000;
    else if (openThrees >= 2) total += 150000;

    return total;
  }

  function getCaroCoordLabel(size, r, c) {
    const letter = String.fromCharCode(65 + c);
    const num = size - r;
    return `${letter}${num}`;
  }

  function makeCaroMove(state, r, c) {
    if (!state || state.winner !== 0) return { ok: false, reason: 'game_over' };
    const { size, winLen, board, turn } = state;
    if (r < 0 || r >= size || c < 0 || c >= size) return { ok: false, reason: 'out_of_bounds' };
    const idx = caroIndex(size, r, c);
    if (board[idx] !== 0) return { ok: false, reason: 'occupied' };

    board[idx] = turn;
    state.history.push({ r, c, player: turn });
    state.lastMove = { r, c, player: turn };

    // Analyze max line created for commentary
    let maxLine = 1;
    let bestOpenEnds = 0;
    for (let d = 0; d < CARO_DIRS.length; d++) {
      const [dr, dc] = CARO_DIRS[d];
      const info = analyzeCaroCellAxis(board, size, winLen, r, c, dr, dc, turn);
      if (info.count > maxLine || (info.count === maxLine && info.openEnds > bestOpenEnds)) {
        maxLine = info.count;
        bestOpenEnds = info.openEnds;
      }
    }

    const winLine = findCaroWinLine(board, size, winLen, r, c, turn);
    const pNameEn = turn === 1 ? 'X' : 'O';
    const coord = getCaroCoordLabel(size, r, c);
    let commentary;

    if (winLine) {
      state.winner = turn;
      state.winLine = winLine;
      commentary = {
        en: `Player ${pNameEn} wins with ${winLine.length} in a row!`,
        vi: `Người chơi ${pNameEn} chiến thắng với ${winLine.length} quân liên tiếp!`,
        coord
      };
      return {
        ok: true,
        player: turn,
        r,
        c,
        winner: turn,
        winLine,
        maxLine: winLine.length,
        openEnds: bestOpenEnds,
        isWin: true,
        isDraw: false,
        isThreat: false,
        commentary
      };
    }

    if (state.history.length >= size * size) {
      state.winner = 'draw';
      state.winLine = [];
      commentary = {
        en: 'The board is full! It is a draw!',
        vi: 'Bàn cờ đã đầy! Ván đấu hòa!',
        coord
      };
      return {
        ok: true,
        player: turn,
        r,
        c,
        winner: 'draw',
        winLine: [],
        maxLine,
        openEnds: bestOpenEnds,
        isWin: false,
        isDraw: true,
        isThreat: false,
        commentary
      };
    }

    const isThreat = maxLine >= winLen - 1 && bestOpenEnds >= 1;
    const isStrongThree = winLen >= 5 && maxLine === 3 && bestOpenEnds === 2;

    if (isThreat) {
      commentary = {
        en: `${pNameEn} plays ${coord} — ${maxLine} in a row! Careful!`,
        vi: `${pNameEn} đánh ${coord} — đã có ${maxLine} quân liên tiếp! Cẩn thận nhé!`,
        coord
      };
    } else if (isStrongThree) {
      commentary = {
        en: `${pNameEn} plays ${coord} — open three!`,
        vi: `${pNameEn} đánh ${coord} — nước 3 mở hai đầu rất hay!`,
        coord
      };
    } else {
      commentary = {
        en: `${pNameEn} plays ${coord}. Next turn!`,
        vi: `${pNameEn} đánh tại ${coord}. Tới lượt tiếp theo!`,
        coord
      };
    }

    state.turn = turn === 1 ? 2 : 1;

    return {
      ok: true,
      player: turn,
      r,
      c,
      winner: 0,
      winLine: [],
      maxLine,
      openEnds: bestOpenEnds,
      isWin: false,
      isDraw: false,
      isThreat,
      commentary
    };
  }

  function undoCaroMove(state, steps) {
    if (!state || !state.history.length) return 0;
    const count = Math.min(Math.max(1, steps || 1), state.history.length);
    for (let i = 0; i < count; i++) {
      const m = state.history.pop();
      state.board[caroIndex(state.size, m.r, m.c)] = 0;
    }
    state.winner = 0;
    state.winLine = [];
    if (state.history.length > 0) {
      const last = state.history[state.history.length - 1];
      state.lastMove = { r: last.r, c: last.c, player: last.player };
      state.turn = last.player === 1 ? 2 : 1;
    } else {
      state.lastMove = null;
      state.turn = 1;
    }
    return count;
  }

  function getCaroCandidates(board, size) {
    const seen = new Uint8Array(size * size);
    const hasStone = [];
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (board[r * size + c] !== 0) {
          hasStone.push(r, c);
        }
      }
    }

    if (hasStone.length === 0) {
      const center = Math.floor(size / 2);
      return [{ r: center, c: center }];
    }

    const candidates = [];
    for (let i = 0; i < hasStone.length; i += 2) {
      const sr = hasStone[i];
      const sc = hasStone[i + 1];
      const rMin = Math.max(0, sr - 2);
      const rMax = Math.min(size - 1, sr + 2);
      const cMin = Math.max(0, sc - 2);
      const cMax = Math.min(size - 1, sc + 2);
      for (let r = rMin; r <= rMax; r++) {
        for (let c = cMin; c <= cMax; c++) {
          const idx = r * size + c;
          if (!seen[idx] && board[idx] === 0) {
            seen[idx] = 1;
            candidates.push({ r, c });
          }
        }
      }
    }
    return candidates;
  }

  function scoreCaroCandidates(board, size, winLen, player, limit) {
    const opp = player === 1 ? 2 : 1;
    const raw = getCaroCandidates(board, size);
    const center = (size - 1) / 2;
    const scored = new Array(raw.length);

    for (let i = 0; i < raw.length; i++) {
      const { r, c } = raw[i];
      const attack = evaluateCaroPlacement(board, size, winLen, r, c, player);
      const defense = evaluateCaroPlacement(board, size, winLen, r, c, opp);
      const dist = Math.abs(r - center) + Math.abs(c - center);
      const centerBonus = Math.max(0, size - dist) * 2;
      // Slightly favor winning/creating own threats while urgently blocking opponent threats
      const combined = attack >= 10000000
        ? attack * 2
        : defense >= 10000000
          ? defense * 1.5
          : attack * 1.08 + defense * 1.0 + centerBonus;
      scored[i] = { r, c, attack, defense, score: combined };
    }

    scored.sort((a, b) => b.score - a.score);
    return limit ? scored.slice(0, limit) : scored;
  }

  function evaluateCaroBoardStatic(board, size, winLen, aiPlayer) {
    const opp = aiPlayer === 1 ? 2 : 1;
    let aiScore = 0;
    let oppScore = 0;

    // Scan all 4 directions linearly for fast static evaluation
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const cell = board[r * size + c];
        if (cell === 0) continue;

        for (let d = 0; d < CARO_DIRS.length; d++) {
          const [dr, dc] = CARO_DIRS[d];
          const pr = r - dr;
          const pc = c - dc;
          // Only score from the start of a contiguous run
          if (pr >= 0 && pr < size && pc >= 0 && pc < size && board[pr * size + pc] === cell) {
            continue;
          }

          let count = 1;
          let nr = r + dr;
          let nc = c + dc;
          while (nr >= 0 && nr < size && nc >= 0 && nc < size && board[nr * size + nc] === cell) {
            count++;
            nr += dr;
            nc += dc;
          }

          let openEnds = 0;
          if (pr >= 0 && pr < size && pc >= 0 && pc < size && board[pr * size + pc] === 0) openEnds++;
          if (nr >= 0 && nr < size && nc >= 0 && nc < size && board[nr * size + nc] === 0) openEnds++;

          const s = scoreCaroPattern(count, openEnds, winLen);
          if (cell === aiPlayer) aiScore += s;
          else if (cell === opp) oppScore += s;
        }
      }
    }

    return aiScore - oppScore * 1.1;
  }

  function caroAlphaBeta(board, size, winLen, depth, alpha, beta, maximizing, aiPlayer, currentTurn) {
    const limit = depth >= 2 ? 8 : 10;
    const candidates = scoreCaroCandidates(board, size, winLen, currentTurn, limit);
    if (candidates.length === 0) return 0;

    const top = candidates[0];
    if (top.attack >= 10000000) {
      return currentTurn === aiPlayer ? 10000000 + depth * 100 : -10000000 - depth * 100;
    }

    if (depth === 0) {
      return evaluateCaroBoardStatic(board, size, winLen, aiPlayer);
    }

    const nextTurn = currentTurn === 1 ? 2 : 1;

    if (maximizing) {
      let best = -Infinity;
      for (let i = 0; i < candidates.length; i++) {
        const m = candidates[i];
        const idx = m.r * size + m.c;
        board[idx] = currentTurn;
        const val = caroAlphaBeta(board, size, winLen, depth - 1, alpha, beta, false, aiPlayer, nextTurn);
        board[idx] = 0;
        if (val > best) best = val;
        if (val > alpha) alpha = val;
        if (beta <= alpha) break;
      }
      return best;
    } else {
      let best = Infinity;
      for (let i = 0; i < candidates.length; i++) {
        const m = candidates[i];
        const idx = m.r * size + m.c;
        board[idx] = currentTurn;
        const val = caroAlphaBeta(board, size, winLen, depth - 1, alpha, beta, true, aiPlayer, nextTurn);
        board[idx] = 0;
        if (val < best) best = val;
        if (val < beta) beta = val;
        if (beta <= alpha) break;
      }
      return best;
    }
  }

  function getCaroAIMove(state, level) {
    if (!state || state.winner !== 0) return null;
    const { size, winLen, turn } = state;
    const lvl = level ? Number(level) : state.level;
    const board = state.board.slice();

    // First move: play center or adjacent to center
    if (state.history.length === 0) {
      const center = Math.floor(size / 2);
      return { r: center, c: center };
    }

    const candidates = scoreCaroCandidates(board, size, winLen, turn, 10);
    if (!candidates.length) return null;

    // Immediate win or block checks
    const winMove = candidates.find(m => m.attack >= 10000000);
    const blockMove = candidates.find(m => m.defense >= 10000000);

    // Level 1: 60% immediate win/block check, otherwise random among top 5
    if (lvl <= 1) {
      if (winMove && Math.random() < 0.6) return { r: winMove.r, c: winMove.c };
      if (blockMove && Math.random() < 0.6) return { r: blockMove.r, c: blockMove.c };
      const pool = candidates.slice(0, Math.min(5, candidates.length));
      const pick = pool[Math.floor(Math.random() * pool.length)];
      return { r: pick.r, c: pick.c };
    }

    if (winMove) return { r: winMove.r, c: winMove.c };
    if (blockMove) return { r: blockMove.r, c: blockMove.c };

    // Level 2: Always win/block, otherwise pick among top 3 with slight randomness
    if (lvl === 2) {
      const pool = candidates.slice(0, Math.min(3, candidates.length));
      const roll = Math.random();
      const pick = roll < 0.65 ? pool[0] : (pool[Math.floor(Math.random() * pool.length)] || pool[0]);
      return { r: pick.r, c: pick.c };
    }

    // Level 3: 2-ply minimax | Level 4: 3-ply alpha-beta
    const depth = lvl >= 4 ? 2 : 1; // plus root move = 3-ply / 2-ply
    const nextTurn = turn === 1 ? 2 : 1;
    let bestVal = -Infinity;
    let bestMove = candidates[0];

    for (let i = 0; i < candidates.length; i++) {
      const m = candidates[i];
      const idx = m.r * size + m.c;
      board[idx] = turn;
      const val = caroAlphaBeta(board, size, winLen, depth, -Infinity, Infinity, false, turn, nextTurn);
      board[idx] = 0;
      if (val > bestVal) {
        bestVal = val;
        bestMove = m;
      }
    }

    return { r: bestMove.r, c: bestMove.c };
  }

  function getCaroHint(state) {
    if (!state || state.winner !== 0) return null;
    if (state.history.length === 0) {
      const center = Math.floor(state.size / 2);
      return { r: center, c: center };
    }
    const board = state.board.slice();
    const candidates = scoreCaroCandidates(board, state.size, state.winLen, state.turn, 10);
    if (!candidates.length) return null;
    const winMove = candidates.find(m => m.attack >= 10000000);
    if (winMove) return { r: winMove.r, c: winMove.c };
    const blockMove = candidates.find(m => m.defense >= 10000000);
    if (blockMove) return { r: blockMove.r, c: blockMove.c };

    const nextTurn = state.turn === 1 ? 2 : 1;
    let bestVal = -Infinity;
    let bestMove = candidates[0];
    for (let i = 0; i < candidates.length; i++) {
      const m = candidates[i];
      const idx = m.r * state.size + m.c;
      board[idx] = state.turn;
      const val = caroAlphaBeta(board, state.size, state.winLen, 1, -Infinity, Infinity, false, state.turn, nextTurn);
      board[idx] = 0;
      if (val > bestVal) {
        bestVal = val;
        bestMove = m;
      }
    }
    return { r: bestMove.r, c: bestMove.c };
  }

  /* =========================================================================
     CHESS ENGINE (STANDARD RULES + ALPHA-BETA AI)
     ========================================================================= */
  const CHESS_LEVELS = {
    1: {
      level: 1,
      id: 'beginner',
      nameEn: 'Beginner',
      nameVi: 'Tập sự',
      badge: '🌱',
      descEn: 'Friendly AI, great for learning rules',
      descVi: 'AI thân thiện, phù hợp làm quen luật chơi'
    },
    2: {
      level: 2,
      id: 'easy',
      nameEn: 'Easy',
      nameVi: 'Dễ',
      badge: '🙂',
      descEn: 'Looks 1 move ahead with gentle errors',
      descVi: 'Tính 1 nước, thỉnh thoảng đi dễ cho bé'
    },
    3: {
      level: 3,
      id: 'medium',
      nameEn: 'Medium',
      nameVi: 'Trung bình',
      badge: '🌟',
      descEn: 'Smart 2-ply search & tactics',
      descVi: 'Tính trước 2 bước, biết phối hợp chiến thuật'
    },
    4: {
      level: 4,
      id: 'hard',
      nameEn: 'Master',
      nameVi: 'Cao thủ',
      badge: '🔥',
      descEn: 'Strong 3-ply alpha-beta engine',
      descVi: 'Tính trước 3 bước với cắt tỉa alpha-beta'
    }
  };

  const PIECE_NAMES = {
    p: { en: 'Pawn', vi: 'Tốt', letter: '' },
    n: { en: 'Knight', vi: 'Mã', letter: 'N' },
    b: { en: 'Bishop', vi: 'Tượng', letter: 'B' },
    r: { en: 'Rook', vi: 'Xe', letter: 'R' },
    q: { en: 'Queen', vi: 'Hậu', letter: 'Q' },
    k: { en: 'King', vi: 'Vua', letter: 'K' }
  };

  const PIECE_VALUES = {
    p: 100,
    n: 320,
    b: 330,
    r: 500,
    q: 900,
    k: 20000
  };

  // Piece-Square Tables from White's perspective (r=0 rank 8 .. r=7 rank 1)
  const PST = {
    p: [
       0,  0,  0,  0,  0,  0,  0,  0,
      50, 50, 50, 50, 50, 50, 50, 50,
      10, 10, 20, 30, 30, 20, 10, 10,
       5,  5, 10, 25, 25, 10,  5,  5,
       0,  0,  0, 20, 20,  0,  0,  0,
       5, -5,-10,  0,  0,-10, -5,  5,
       5, 10, 10,-20,-20, 10, 10,  5,
       0,  0,  0,  0,  0,  0,  0,  0
    ],
    n: [
      -50,-40,-30,-30,-30,-30,-40,-50,
      -40,-20,  0,  0,  0,  0,-20,-40,
      -30,  0, 10, 15, 15, 10,  0,-30,
      -30,  5, 15, 20, 20, 15,  5,-30,
      -30,  0, 15, 20, 20, 15,  0,-30,
      -30,  5, 10, 15, 15, 10,  5,-30,
      -40,-20,  0,  5,  5,  0,-20,-40,
      -50,-40,-30,-30,-30,-30,-40,-50
    ],
    b: [
      -20,-10,-10,-10,-10,-10,-10,-20,
      -10,  0,  0,  0,  0,  0,  0,-10,
      -10,  0,  5, 10, 10,  5,  0,-10,
      -10,  5,  5, 10, 10,  5,  5,-10,
      -10,  0, 10, 10, 10, 10,  0,-10,
      -10, 10, 10, 10, 10, 10, 10,-10,
      -10,  5,  0,  0,  0,  0,  5,-10,
      -20,-10,-10,-10,-10,-10,-10,-20
    ],
    r: [
       0,  0,  0,  0,  0,  0,  0,  0,
       5, 10, 10, 10, 10, 10, 10,  5,
      -5,  0,  0,  0,  0,  0,  0, -5,
      -5,  0,  0,  0,  0,  0,  0, -5,
      -5,  0,  0,  0,  0,  0,  0, -5,
      -5,  0,  0,  0,  0,  0,  0, -5,
      -5,  0,  0,  0,  0,  0,  0, -5,
       0,  0,  0,  5,  5,  0,  0,  0
    ],
    q: [
      -20,-10,-10, -5, -5,-10,-10,-20,
      -10,  0,  0,  0,  0,  0,  0,-10,
      -10,  0,  5,  5,  5,  5,  0,-10,
       -5,  0,  5,  5,  5,  5,  0, -5,
        0,  0,  5,  5,  5,  5,  0, -5,
      -10,  5,  5,  5,  5,  5,  0,-10,
      -10,  0,  5,  0,  0,  0,  0,-10,
      -20,-10,-10, -5, -5,-10,-10,-20
    ],
    k: [
      -30,-40,-40,-50,-50,-40,-40,-30,
      -30,-40,-40,-50,-50,-40,-40,-30,
      -30,-40,-40,-50,-50,-40,-40,-30,
      -30,-40,-40,-50,-50,-40,-40,-30,
      -20,-30,-30,-40,-40,-30,-30,-20,
      -10,-20,-20,-20,-20,-20,-20,-10,
       20, 20,  0,  0,  0,  0, 20, 20,
       20, 30, 10,  0,  0, 10, 30, 20
    ]
  };

  const KNIGHT_OFFSETS = [
    [-2, -1], [-2, 1], [-1, -2], [-1, 2],
    [1, -2], [1, 2], [2, -1], [2, 1]
  ];
  const BISHOP_DIRS = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  const ROOK_DIRS = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  const ALL_DIRS = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
  const FILES = 'abcdefgh';

  function squareToAlgebraic(r, c) {
    return `${FILES[c]}${8 - r}`;
  }

  function cloneBoard(board) {
    const out = new Array(8);
    for (let r = 0; r < 8; r++) {
      out[r] = new Array(8);
      for (let c = 0; c < 8; c++) {
        const p = board[r][c];
        out[r][c] = p ? { color: p.color, type: p.type } : null;
      }
    }
    return out;
  }

  function createChessState() {
    const back = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'];
    const board = Array.from({ length: 8 }, () => new Array(8).fill(null));
    for (let c = 0; c < 8; c++) {
      board[0][c] = { color: 'b', type: back[c] };
      board[1][c] = { color: 'b', type: 'p' };
      board[6][c] = { color: 'w', type: 'p' };
      board[7][c] = { color: 'w', type: back[c] };
    }
    return {
      board,
      turn: 'w',
      castling: { wK: true, wQ: true, bK: true, bQ: true },
      enPassant: null, // { r, c }
      halfMoveClock: 0,
      fullMoveNumber: 1,
      history: [],
      captured: { w: [], b: [] }, // pieces captured BY white ('w') and BY black ('b')
      status: 'playing', // 'playing' | 'check' | 'checkmate' | 'stalemate' | 'draw'
      winner: null, // 'w' | 'b' | 'draw' | null
      drawReason: null,
      lastMove: null
    };
  }

  function findKing(board, color) {
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = board[r][c];
        if (p && p.color === color && p.type === 'k') return { r, c };
      }
    }
    return null;
  }

  function isSquareAttacked(board, r, c, byColor) {
    // Pawn attacks
    const pawnRow = byColor === 'w' ? r + 1 : r - 1;
    if (pawnRow >= 0 && pawnRow < 8) {
      if (c > 0) {
        const p = board[pawnRow][c - 1];
        if (p && p.color === byColor && p.type === 'p') return true;
      }
      if (c < 7) {
        const p = board[pawnRow][c + 1];
        if (p && p.color === byColor && p.type === 'p') return true;
      }
    }

    // Knight attacks
    for (let i = 0; i < 8; i++) {
      const nr = r + KNIGHT_OFFSETS[i][0];
      const nc = c + KNIGHT_OFFSETS[i][1];
      if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
        const p = board[nr][nc];
        if (p && p.color === byColor && p.type === 'n') return true;
      }
    }

    // King attacks
    for (let i = 0; i < 8; i++) {
      const nr = r + ALL_DIRS[i][0];
      const nc = c + ALL_DIRS[i][1];
      if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
        const p = board[nr][nc];
        if (p && p.color === byColor && p.type === 'k') return true;
      }
    }

    // Diagonal sliders (Bishop / Queen)
    for (let i = 0; i < 4; i++) {
      const dr = BISHOP_DIRS[i][0];
      const dc = BISHOP_DIRS[i][1];
      let nr = r + dr;
      let nc = c + dc;
      while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
        const p = board[nr][nc];
        if (p) {
          if (p.color === byColor && (p.type === 'b' || p.type === 'q')) return true;
          break;
        }
        nr += dr;
        nc += dc;
      }
    }

    // Orthogonal sliders (Rook / Queen)
    for (let i = 0; i < 4; i++) {
      const dr = ROOK_DIRS[i][0];
      const dc = ROOK_DIRS[i][1];
      let nr = r + dr;
      let nc = c + dc;
      while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
        const p = board[nr][nc];
        if (p) {
          if (p.color === byColor && (p.type === 'r' || p.type === 'q')) return true;
          break;
        }
        nr += dr;
        nc += dc;
      }
    }

    return false;
  }

  function isInCheck(board, color) {
    const king = findKing(board, color);
    if (!king) return false;
    return isSquareAttacked(board, king.r, king.c, color === 'w' ? 'b' : 'w');
  }

  function generatePseudoMovesForSquare(state, r, c) {
    const { board, castling, enPassant } = state;
    const piece = board[r][c];
    if (!piece) return [];
    const color = piece.color;
    const opp = color === 'w' ? 'b' : 'w';
    const moves = [];

    if (piece.type === 'p') {
      const dir = color === 'w' ? -1 : 1;
      const startRow = color === 'w' ? 6 : 1;
      const promoRow = color === 'w' ? 0 : 7;
      const nextR = r + dir;

      if (nextR >= 0 && nextR < 8) {
        // Forward 1
        if (!board[nextR][c]) {
          if (nextR === promoRow) {
            ['q', 'r', 'b', 'n'].forEach(promo => {
              moves.push({ from: { r, c }, to: { r: nextR, c }, piece: 'p', color, promotion: promo });
            });
          } else {
            moves.push({ from: { r, c }, to: { r: nextR, c }, piece: 'p', color });
            // Forward 2
            if (r === startRow && !board[r + dir * 2][c]) {
              moves.push({ from: { r, c }, to: { r: r + dir * 2, c }, piece: 'p', color, doublePush: true });
            }
          }
        }
        // Captures & en passant
        for (const dc of [-1, 1]) {
          const nc = c + dc;
          if (nc < 0 || nc > 7) continue;
          const target = board[nextR][nc];
          if (target && target.color === opp) {
            if (nextR === promoRow) {
              ['q', 'r', 'b', 'n'].forEach(promo => {
                moves.push({ from: { r, c }, to: { r: nextR, c: nc }, piece: 'p', color, captured: target.type, promotion: promo });
              });
            } else {
              moves.push({ from: { r, c }, to: { r: nextR, c: nc }, piece: 'p', color, captured: target.type });
            }
          } else if (enPassant && enPassant.r === nextR && enPassant.c === nc) {
            const epPawn = board[r][nc];
            if (epPawn && epPawn.color === opp && epPawn.type === 'p') {
              moves.push({ from: { r, c }, to: { r: nextR, c: nc }, piece: 'p', color, captured: 'p', enPassant: true });
            }
          }
        }
      }
    } else if (piece.type === 'n') {
      for (let i = 0; i < 8; i++) {
        const nr = r + KNIGHT_OFFSETS[i][0];
        const nc = c + KNIGHT_OFFSETS[i][1];
        if (nr < 0 || nr > 7 || nc < 0 || nc > 7) continue;
        const target = board[nr][nc];
        if (!target) {
          moves.push({ from: { r, c }, to: { r: nr, c: nc }, piece: 'n', color });
        } else if (target.color === opp) {
          moves.push({ from: { r, c }, to: { r: nr, c: nc }, piece: 'n', color, captured: target.type });
        }
      }
    } else if (piece.type === 'b' || piece.type === 'r' || piece.type === 'q') {
      const dirs = piece.type === 'b' ? BISHOP_DIRS : piece.type === 'r' ? ROOK_DIRS : ALL_DIRS;
      for (let i = 0; i < dirs.length; i++) {
        const dr = dirs[i][0];
        const dc = dirs[i][1];
        let nr = r + dr;
        let nc = c + dc;
        while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
          const target = board[nr][nc];
          if (!target) {
            moves.push({ from: { r, c }, to: { r: nr, c: nc }, piece: piece.type, color });
          } else {
            if (target.color === opp) {
              moves.push({ from: { r, c }, to: { r: nr, c: nc }, piece: piece.type, color, captured: target.type });
            }
            break;
          }
          nr += dr;
          nc += dc;
        }
      }
    } else if (piece.type === 'k') {
      for (let i = 0; i < 8; i++) {
        const nr = r + ALL_DIRS[i][0];
        const nc = c + ALL_DIRS[i][1];
        if (nr < 0 || nr > 7 || nc < 0 || nc > 7) continue;
        const target = board[nr][nc];
        if (!target) {
          moves.push({ from: { r, c }, to: { r: nr, c: nc }, piece: 'k', color });
        } else if (target.color === opp) {
          moves.push({ from: { r, c }, to: { r: nr, c: nc }, piece: 'k', color, captured: target.type });
        }
      }

      // Castling
      const homeRow = color === 'w' ? 7 : 0;
      if (r === homeRow && c === 4 && !isSquareAttacked(board, homeRow, 4, opp)) {
        const kSide = color === 'w' ? castling.wK : castling.bK;
        const qSide = color === 'w' ? castling.wQ : castling.bQ;

        if (kSide) {
          const rook = board[homeRow][7];
          if (
            rook && rook.color === color && rook.type === 'r' &&
            !board[homeRow][5] && !board[homeRow][6] &&
            !isSquareAttacked(board, homeRow, 5, opp) &&
            !isSquareAttacked(board, homeRow, 6, opp)
          ) {
            moves.push({ from: { r: homeRow, c: 4 }, to: { r: homeRow, c: 6 }, piece: 'k', color, castle: 'K' });
          }
        }
        if (qSide) {
          const rook = board[homeRow][0];
          if (
            rook && rook.color === color && rook.type === 'r' &&
            !board[homeRow][1] && !board[homeRow][2] && !board[homeRow][3] &&
            !isSquareAttacked(board, homeRow, 3, opp) &&
            !isSquareAttacked(board, homeRow, 2, opp)
          ) {
            moves.push({ from: { r: homeRow, c: 4 }, to: { r: homeRow, c: 2 }, piece: 'k', color, castle: 'Q' });
          }
        }
      }
    }

    return moves;
  }

  function applyMoveRaw(state, move) {
    const board = state.board;
    const undo = {
      move,
      fromPiece: board[move.from.r][move.from.c],
      toPiece: board[move.to.r][move.to.c],
      epCaptured: null,
      castleRookFrom: null,
      castleRookTo: null,
      castling: { ...state.castling },
      enPassant: state.enPassant ? { ...state.enPassant } : null,
      halfMoveClock: state.halfMoveClock,
      fullMoveNumber: state.fullMoveNumber,
      turn: state.turn
    };

    const moving = undo.fromPiece;
    board[move.from.r][move.from.c] = null;

    if (move.enPassant) {
      const capR = move.from.r;
      const capC = move.to.c;
      undo.epCaptured = { r: capR, c: capC, piece: board[capR][capC] };
      board[capR][capC] = null;
    }

    if (move.promotion) {
      board[move.to.r][move.to.c] = { color: moving.color, type: move.promotion };
    } else {
      board[move.to.r][move.to.c] = moving;
    }

    if (move.castle === 'K') {
      const row = move.from.r;
      undo.castleRookFrom = { r: row, c: 7, piece: board[row][7] };
      undo.castleRookTo = { r: row, c: 5 };
      board[row][5] = board[row][7];
      board[row][7] = null;
    } else if (move.castle === 'Q') {
      const row = move.from.r;
      undo.castleRookFrom = { r: row, c: 0, piece: board[row][0] };
      undo.castleRookTo = { r: row, c: 3 };
      board[row][3] = board[row][0];
      board[row][0] = null;
    }

    // Update castling rights
    if (moving.type === 'k') {
      if (moving.color === 'w') { state.castling.wK = false; state.castling.wQ = false; }
      else { state.castling.bK = false; state.castling.bQ = false; }
    }
    if (move.from.r === 7 && move.from.c === 0) state.castling.wQ = false;
    if (move.from.r === 7 && move.from.c === 7) state.castling.wK = false;
    if (move.from.r === 0 && move.from.c === 0) state.castling.bQ = false;
    if (move.from.r === 0 && move.from.c === 7) state.castling.bK = false;
    if (move.to.r === 7 && move.to.c === 0) state.castling.wQ = false;
    if (move.to.r === 7 && move.to.c === 7) state.castling.wK = false;
    if (move.to.r === 0 && move.to.c === 0) state.castling.bQ = false;
    if (move.to.r === 0 && move.to.c === 7) state.castling.bK = false;

    // Update en passant target
    if (move.doublePush) {
      state.enPassant = { r: (move.from.r + move.to.r) / 2, c: move.from.c };
    } else {
      state.enPassant = null;
    }

    if (moving.type === 'p' || move.captured) {
      state.halfMoveClock = 0;
    } else {
      state.halfMoveClock += 1;
    }

    if (state.turn === 'b') state.fullMoveNumber += 1;
    state.turn = state.turn === 'w' ? 'b' : 'w';
    return undo;
  }

  function unapplyMoveRaw(state, undo) {
    const board = state.board;
    const { move } = undo;

    board[move.from.r][move.from.c] = undo.fromPiece;
    board[move.to.r][move.to.c] = undo.toPiece;

    if (undo.epCaptured) {
      board[undo.epCaptured.r][undo.epCaptured.c] = undo.epCaptured.piece;
    }
    if (undo.castleRookFrom) {
      board[undo.castleRookFrom.r][undo.castleRookFrom.c] = undo.castleRookFrom.piece;
      board[undo.castleRookTo.r][undo.castleRookTo.c] = null;
    }

    state.castling = undo.castling;
    state.enPassant = undo.enPassant;
    state.halfMoveClock = undo.halfMoveClock;
    state.fullMoveNumber = undo.fullMoveNumber;
    state.turn = undo.turn;
  }

  function getLegalMoves(state, fromR, fromC) {
    if (!state) return [];
    const color = state.turn;
    const pseudo = [];

    if (typeof fromR === 'number' && typeof fromC === 'number') {
      const p = state.board[fromR] && state.board[fromR][fromC];
      if (!p || p.color !== color) return [];
      pseudo.push(...generatePseudoMovesForSquare(state, fromR, fromC));
    } else {
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const p = state.board[r][c];
          if (p && p.color === color) {
            pseudo.push(...generatePseudoMovesForSquare(state, r, c));
          }
        }
      }
    }

    const legal = [];
    for (let i = 0; i < pseudo.length; i++) {
      const m = pseudo[i];
      const undo = applyMoveRaw(state, m);
      if (!isInCheck(state.board, color)) {
        legal.push(m);
      }
      unapplyMoveRaw(state, undo);
    }
    return legal;
  }

  function isInsufficientMaterial(board) {
    const minor = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = board[r][c];
        if (!p || p.type === 'k') continue;
        if (p.type === 'p' || p.type === 'r' || p.type === 'q') return false;
        minor.push({ type: p.type, color: p.color, sqColor: (r + c) % 2 });
      }
    }
    if (minor.length <= 1) return true; // K vs K, K+B vs K, K+N vs K
    if (minor.length === 2 && minor[0].type === 'b' && minor[1].type === 'b' && minor[0].sqColor === minor[1].sqColor) {
      return true;
    }
    return false;
  }

  function buildMoveNotation(move, nextStatus) {
    let base;
    if (move.castle === 'K') base = 'O-O';
    else if (move.castle === 'Q') base = 'O-O-O';
    else {
      const letter = PIECE_NAMES[move.piece].letter;
      const fromAlg = squareToAlgebraic(move.from.r, move.from.c);
      const toAlg = squareToAlgebraic(move.to.r, move.to.c);
      const cap = move.captured ? 'x' : '';
      const prefix = move.piece === 'p' && move.captured ? fromAlg[0] : letter;
      const promo = move.promotion ? `=${move.promotion.toUpperCase()}` : '';
      base = `${prefix}${cap}${toAlg}${promo}`;
    }
    if (nextStatus === 'checkmate') base += '#';
    else if (nextStatus === 'check') base += '+';
    return base;
  }

  function buildMoveCommentary(move, notation, nextStatus, winner) {
    const cEn = move.color === 'w' ? 'White' : 'Black';
    const cVi = move.color === 'w' ? 'Trắng' : 'Đen';
    const pEn = PIECE_NAMES[move.piece].en;
    const pVi = PIECE_NAMES[move.piece].vi;
    const toAlg = squareToAlgebraic(move.to.r, move.to.c);

    let en = '';
    let vi = '';

    if (move.castle === 'K') {
      en = `${cEn} castles kingside (${notation})`;
      vi = `${cVi} nhập thành cánh vua (${notation})`;
    } else if (move.castle === 'Q') {
      en = `${cEn} castles queenside (${notation})`;
      vi = `${cVi} nhập thành cánh hậu (${notation})`;
    } else if (move.captured) {
      const capEn = PIECE_NAMES[move.captured].en;
      const capVi = PIECE_NAMES[move.captured].vi;
      en = `${cEn} ${pEn} captures ${capEn} on ${toAlg}`;
      vi = `${pVi} ${cVi} ăn ${capVi} tại ${toAlg}`;
      if (move.enPassant) {
        en += ' (en passant)';
        vi += ' (bắt tốt qua đường)';
      }
    } else {
      en = `${cEn} ${pEn} to ${toAlg}`;
      vi = `${pVi} ${cVi} đi tới ${toAlg}`;
    }

    if (move.promotion) {
      const prEn = PIECE_NAMES[move.promotion].en;
      const prVi = PIECE_NAMES[move.promotion].vi;
      en += `, promoted to ${prEn}!`;
      vi += `, phong cấp thành ${prVi}!`;
    }

    if (nextStatus === 'checkmate') {
      const winEn = winner === 'w' ? 'White' : 'Black';
      const winVi = winner === 'w' ? 'Trắng' : 'Đen';
      en = `Checkmate! ${winEn} wins! (${notation})`;
      vi = `Chiếu bí! Bên ${winVi} chiến thắng! (${notation})`;
    } else if (nextStatus === 'check') {
      en += ' — Check!';
      vi += ' — Chiếu tướng!';
    } else if (nextStatus === 'stalemate') {
      en = 'Stalemate! The game is a draw!';
      vi = 'Hòa cờ (hết nước đi hợp lệ)!';
    } else if (nextStatus === 'draw') {
      en = 'Draw game!';
      vi = 'Ván đấu hòa!';
    }

    return { en, vi, notation };
  }

  function makeChessMove(state, rawMove) {
    if (!state || (state.status !== 'playing' && state.status !== 'check')) {
      return { ok: false, reason: 'game_over' };
    }

    const fromR = rawMove.from ? rawMove.from.r : rawMove.fromR;
    const fromC = rawMove.from ? rawMove.from.c : rawMove.fromC;
    const toR = rawMove.to ? rawMove.to.r : rawMove.toR;
    const toC = rawMove.to ? rawMove.to.c : rawMove.toC;
    const promo = rawMove.promotion ? rawMove.promotion.toLowerCase() : null;

    const legal = getLegalMoves(state, fromR, fromC);
    let matched = legal.find(m =>
      m.to.r === toR && m.to.c === toC && (!m.promotion || (promo ? m.promotion === promo : m.promotion === 'q'))
    );
    if (!matched) {
      return { ok: false, reason: 'illegal_move' };
    }

    // Save clean snapshot for exact undo
    const snapshot = {
      board: cloneBoard(state.board),
      turn: state.turn,
      castling: { ...state.castling },
      enPassant: state.enPassant ? { ...state.enPassant } : null,
      halfMoveClock: state.halfMoveClock,
      fullMoveNumber: state.fullMoveNumber,
      captured: { w: state.captured.w.slice(), b: state.captured.b.slice() },
      status: state.status,
      winner: state.winner,
      drawReason: state.drawReason,
      lastMove: state.lastMove ? { ...state.lastMove } : null
    };

    applyMoveRaw(state, matched);

    if (matched.captured) {
      state.captured[matched.color].push(matched.captured);
    }

    // Determine next game status
    const inCheck = isInCheck(state.board, state.turn);
    const nextLegal = getLegalMoves(state);
    let status = 'playing';
    let winner = null;
    let drawReason = null;

    if (nextLegal.length === 0) {
      if (inCheck) {
        status = 'checkmate';
        winner = matched.color;
      } else {
        status = 'stalemate';
        winner = 'draw';
        drawReason = 'stalemate';
      }
    } else if (isInsufficientMaterial(state.board)) {
      status = 'draw';
      winner = 'draw';
      drawReason = 'insufficient';
    } else if (state.halfMoveClock >= 100) {
      status = 'draw';
      winner = 'draw';
      drawReason = 'fifty-move';
    } else if (inCheck) {
      status = 'check';
    }

    state.status = status;
    state.winner = winner;
    state.drawReason = drawReason;

    const notation = buildMoveNotation(matched, status);
    const commentary = buildMoveCommentary(matched, notation, status, winner);

    state.lastMove = {
      from: { ...matched.from },
      to: { ...matched.to },
      color: matched.color,
      piece: matched.piece,
      notation
    };

    snapshot.move = { ...matched, notation, commentary };
    state.history.push(snapshot);

    return {
      ok: true,
      move: matched,
      notation,
      status,
      winner,
      drawReason,
      commentary
    };
  }

  function undoChessMove(state, steps) {
    if (!state || !state.history.length) return 0;
    const count = Math.min(Math.max(1, steps || 1), state.history.length);
    let snap = null;
    for (let i = 0; i < count; i++) {
      snap = state.history.pop();
    }
    if (!snap) return 0;

    state.board = snap.board;
    state.turn = snap.turn;
    state.castling = snap.castling;
    state.enPassant = snap.enPassant;
    state.halfMoveClock = snap.halfMoveClock;
    state.fullMoveNumber = snap.fullMoveNumber;
    state.captured = snap.captured;
    state.status = snap.status;
    state.winner = snap.winner;
    state.drawReason = snap.drawReason;
    state.lastMove = snap.lastMove;
    return count;
  }

  /* -------------------------------------------------------------------------
     Chess Evaluation & Alpha-Beta Search
     ------------------------------------------------------------------------- */
  function evaluateChessBoard(state) {
    const board = state.board;
    let score = 0;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = board[r][c];
        if (!p) continue;
        const val = PIECE_VALUES[p.type];
        const pstIdx = p.color === 'w' ? (r * 8 + c) : ((7 - r) * 8 + c);
        const pstVal = PST[p.type][pstIdx] || 0;
        if (p.color === 'w') score += val + pstVal;
        else score -= val + pstVal;
      }
    }
    return score;
  }

  function moveOrderScore(move) {
    let s = 0;
    if (move.captured) {
      s += 10000 + PIECE_VALUES[move.captured] * 10 - PIECE_VALUES[move.piece];
    }
    if (move.promotion) {
      s += 9000 + PIECE_VALUES[move.promotion];
    }
    if (move.castle) {
      s += 500;
    }
    // Slight center preference
    const dr = Math.abs(move.to.r - 3.5);
    const dc = Math.abs(move.to.c - 3.5);
    s += Math.round((7 - (dr + dc)) * 5);
    return s;
  }

  function chessAlphaBeta(state, depth, alpha, beta, maximizing) {
    const moves = getLegalMoves(state);
    if (moves.length === 0) {
      if (isInCheck(state.board, state.turn)) {
        return maximizing ? (-100000 - depth * 100) : (100000 + depth * 100);
      }
      return 0; // stalemate
    }

    if (depth === 0) {
      return evaluateChessBoard(state);
    }

    if (state.halfMoveClock >= 100 || isInsufficientMaterial(state.board)) {
      return 0;
    }

    // Only keep Queen & Knight promotions in deep search to keep branching small
    const filtered = depth >= 1
      ? moves.filter(m => !m.promotion || m.promotion === 'q' || m.promotion === 'n')
      : moves;
    filtered.sort((a, b) => moveOrderScore(b) - moveOrderScore(a));

    if (maximizing) {
      let best = -Infinity;
      for (let i = 0; i < filtered.length; i++) {
        const undo = applyMoveRaw(state, filtered[i]);
        const val = chessAlphaBeta(state, depth - 1, alpha, beta, false);
        unapplyMoveRaw(state, undo);
        if (val > best) best = val;
        if (val > alpha) alpha = val;
        if (beta <= alpha) break;
      }
      return best;
    } else {
      let best = Infinity;
      for (let i = 0; i < filtered.length; i++) {
        const undo = applyMoveRaw(state, filtered[i]);
        const val = chessAlphaBeta(state, depth - 1, alpha, beta, true);
        unapplyMoveRaw(state, undo);
        if (val < best) best = val;
        if (val < beta) beta = val;
        if (beta <= alpha) break;
      }
      return best;
    }
  }

  function cloneChessStateForSearch(state) {
    return {
      board: cloneBoard(state.board),
      turn: state.turn,
      castling: { ...state.castling },
      enPassant: state.enPassant ? { ...state.enPassant } : null,
      halfMoveClock: state.halfMoveClock,
      fullMoveNumber: state.fullMoveNumber
    };
  }

  function getChessAIMove(state, level) {
    if (!state || (state.status !== 'playing' && state.status !== 'check')) return null;
    const lvl = Number(level) || 2;
    const work = cloneChessStateForSearch(state);
    const moves = getLegalMoves(work);
    if (!moves.length) return null;

    // Level 1: 45% random legal move, 55% 1-ply with noise
    if (lvl <= 1 && Math.random() < 0.45) {
      return moves[Math.floor(Math.random() * moves.length)];
    }

    const maximizing = work.turn === 'w';
    const depth = lvl >= 4 ? 2 : lvl === 3 ? 1 : 0; // + root = 3-ply / 2-ply / 1-ply
    const noise = lvl <= 1 ? 140 : lvl === 2 ? 35 : 4;

    const searchMoves = moves.filter(m => !m.promotion || m.promotion === 'q' || m.promotion === 'n');
    searchMoves.sort((a, b) => moveOrderScore(b) - moveOrderScore(a));

    let bestMove = searchMoves[0];
    let bestScore = maximizing ? -Infinity : Infinity;
    let alpha = -Infinity;
    let beta = Infinity;

    for (let i = 0; i < searchMoves.length; i++) {
      const m = searchMoves[i];
      const undo = applyMoveRaw(work, m);
      let val = chessAlphaBeta(work, depth, alpha, beta, !maximizing);
      unapplyMoveRaw(work, undo);

      if (noise > 0) {
        val += (Math.random() * 2 - 1) * noise;
      }

      if (maximizing) {
        if (val > bestScore) {
          bestScore = val;
          bestMove = m;
        }
        if (lvl >= 3 && val > alpha) alpha = val;
      } else {
        if (val < bestScore) {
          bestScore = val;
          bestMove = m;
        }
        if (lvl >= 3 && val < beta) beta = val;
      }
    }

    return bestMove;
  }

  function getChessHint(state) {
    if (!state || (state.status !== 'playing' && state.status !== 'check')) return null;
    const work = cloneChessStateForSearch(state);
    const moves = getLegalMoves(work);
    if (!moves.length) return null;

    const maximizing = work.turn === 'w';
    const searchMoves = moves.filter(m => !m.promotion || m.promotion === 'q' || m.promotion === 'n');
    searchMoves.sort((a, b) => moveOrderScore(b) - moveOrderScore(a));

    let bestMove = searchMoves[0];
    let bestScore = maximizing ? -Infinity : Infinity;
    let alpha = -Infinity;
    let beta = Infinity;

    for (let i = 0; i < searchMoves.length; i++) {
      const m = searchMoves[i];
      const undo = applyMoveRaw(work, m);
      const val = chessAlphaBeta(work, 1, alpha, beta, !maximizing); // 2-ply hint
      unapplyMoveRaw(work, undo);

      if (maximizing) {
        if (val > bestScore) { bestScore = val; bestMove = m; }
        if (val > alpha) alpha = val;
      } else {
        if (val < bestScore) { bestScore = val; bestMove = m; }
        if (val < beta) beta = val;
      }
    }
    return bestMove;
  }

  const API = {
    // Caro
    CARO_LEVELS,
    createCaroState,
    makeCaroMove,
    undoCaroMove,
    getCaroAIMove,
    getCaroHint,
    getCaroCoordLabel,
    // Chess
    CHESS_LEVELS,
    PIECE_NAMES,
    PIECE_VALUES,
    createChessState,
    getLegalMoves,
    makeChessMove,
    undoChessMove,
    isInCheck,
    isSquareAttacked,
    findKing,
    getChessAIMove,
    getChessHint,
    squareToAlgebraic
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = API;
  }
  if (typeof root !== 'undefined') {
    root.BoardGamesEngine = API;
  }
})(typeof window !== 'undefined' ? window : globalThis);
