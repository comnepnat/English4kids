/**
 * English4Kids - Bilingual Board Games UI Controller (Caro / Gomoku & Chess)
 * Supports 1P vs AI (4 Levels), 2P Pass-and-Play, Bilingual EN/VI Commentary & TTS,
 * Interactive Tutorial Guide Modal, Hints, Undo, Board Flip & Star Rewards.
 */
(function () {
  'use strict';

  const Engine = window.BoardGamesEngine;
  if (!Engine) return;

  const $ = id => document.getElementById(id);

  /* ------------------------------------------------------------------
     Crisp Inline SVG Chess Pieces (High-contrast on light & dark squares)
     ------------------------------------------------------------------ */
  const CHESS_SVGS = {
    k: '<path d="M22.5 11.63V6M20 8h5" stroke-width="2.2" stroke-linecap="round"/><path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5" stroke-linejoin="round"/><path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z" stroke-linejoin="round"/><path d="M11.5 30c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0" fill="none" stroke-width="1.6"/>',
    q: '<circle cx="6" cy="12" r="2.2"/><circle cx="14" cy="9" r="2.2"/><circle cx="22.5" cy="8" r="2.2"/><circle cx="31" cy="9" r="2.2"/><circle cx="39" cy="12" r="2.2"/><path d="M9 26c8.5-1.5 21-1.5 27 0l2.5-12.5L31 25l-0.3-14.1-5.2 13.6-3-14.5-3 14.5-5.2-13.6L14 25 6.5 13.5 9 26z" stroke-linejoin="round"/><path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 0.5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5 0.5 2.5 0.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 0.5-1.5-1-2.5-0.5-2.5-0.5-2 0.5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z" stroke-linejoin="round"/><path d="M11 38.5a35 35 1 0 0 23 0" fill="none" stroke-width="1.6"/>',
    r: '<path d="M9 39h27v-3H9v3zM12 36v-4h21v4H12zM11 14V9h4v2h5V9h5v2h5V9h4v5" stroke-linejoin="round"/><path d="M34 14l-3 3H14l-3-3" stroke-linejoin="round"/><path d="M31 17v12.5H14V17" stroke-linejoin="round"/><path d="M31 29.5l1.5 2.5h-20l1.5-2.5" stroke-linejoin="round"/><path d="M11 14h23" fill="none" stroke-width="1.6"/>',
    b: '<g stroke-linejoin="round"><path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.35.49-2.32.47-3-.5 1.35-1.94 3-2 3-2z"/><path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z"/><circle cx="22.5" cy="8" r="2.5"/></g><path d="M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5" fill="none" stroke-width="1.8" stroke-linecap="round"/>',
    n: '<path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21" stroke-linejoin="round"/><path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.04-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3" stroke-linejoin="round"/><circle cx="15" cy="15.5" r="1" fill="currentColor" stroke="none"/>',
    p: '<path d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z" stroke-linejoin="round"/>'
  };

  function chessPieceSVG(type, color, cls) {
    const cClass = color === 'w' ? 'is-white' : 'is-black';
    const strokeDetail = color === 'w' ? '#1E293B' : '#E2E8F0';
    return `<svg class="bg-chess-svg ${cClass} ${cls || ''}" viewBox="0 0 45 45" aria-hidden="true" style="--piece-detail:${strokeDetail}">${CHESS_SVGS[type]}</svg>`;
  }

  /* ------------------------------------------------------------------
     Bilingual Strings & Guide Content
     ------------------------------------------------------------------ */
  const GUIDE_VOCAB = [
    { en: 'Board game', vi: 'Trò chơi bàn cờ', icon: '🎲' },
    { en: 'Row', vi: 'Hàng ngang', icon: '↔️' },
    { en: 'Column', vi: 'Cột dọc', icon: '↕️' },
    { en: 'Diagonal', vi: 'Đường chéo', icon: '↗️' },
    { en: 'Block', vi: 'Chặn đối thủ', icon: '🛡️' },
    { en: 'Your turn', vi: 'Tới lượt bạn', icon: '⏳' },
    { en: 'Check', vi: 'Chiếu tướng', icon: '⚡' },
    { en: 'Checkmate', vi: 'Chiếu bí', icon: '👑' },
    { en: 'Castling', vi: 'Nhập thành', icon: '🏰' },
    { en: 'Promotion', vi: 'Phong cấp', icon: '🌟' },
    { en: 'En passant', vi: 'Bắt tốt qua đường', icon: '♟️' },
    { en: 'Stalemate', vi: 'Hòa hết nước đi', icon: '🤝' },
    { en: 'Capture', vi: 'Ăn quân', icon: '🎯' },
    { en: 'Draw', vi: 'Hòa cờ', icon: '🟰' },
    { en: 'King', vi: 'Quân Vua', icon: '♔' },
    { en: 'Queen', vi: 'Quân Hậu', icon: '♕' },
    { en: 'Rook', vi: 'Quân Xe', icon: '♖' },
    { en: 'Bishop', vi: 'Quân Tượng', icon: '♗' },
    { en: 'Knight', vi: 'Quân Mã', icon: '♘' },
    { en: 'Pawn', vi: 'Quân Tốt', icon: '♙' }
  ];

  const CHESS_PIECE_GUIDE = [
    {
      type: 'k', en: 'King', vi: 'Vua', value: '∞',
      descEn: 'Moves 1 square in any direction. Protect your King! If it is trapped, you lose.',
      descVi: 'Đi 1 ô theo mọi hướng. Hãy bảo vệ Vua! Nếu Vua bị chiếu bí, bạn sẽ thua.',
      grid: [
        [0,0,0,0,0],
        [0,1,1,1,0],
        [0,1,2,1,0],
        [0,1,1,1,0],
        [0,0,0,0,0]
      ]
    },
    {
      type: 'q', en: 'Queen', vi: 'Hậu', value: '9',
      descEn: 'The strongest piece! Moves any number of squares straight or diagonally.',
      descVi: 'Quân mạnh nhất! Đi không giới hạn ô theo hàng ngang, cột dọc hoặc đường chéo.',
      grid: [
        [1,0,1,0,1],
        [0,1,1,1,0],
        [1,1,2,1,1],
        [0,1,1,1,0],
        [1,0,1,0,1]
      ]
    },
    {
      type: 'r', en: 'Rook', vi: 'Xe', value: '5',
      descEn: 'Moves any number of squares horizontally or vertically. Can castle with the King.',
      descVi: 'Đi thẳng theo hàng ngang hoặc cột dọc. Có thể nhập thành cùng Vua.',
      grid: [
        [0,0,1,0,0],
        [0,0,1,0,0],
        [1,1,2,1,1],
        [0,0,1,0,0],
        [0,0,1,0,0]
      ]
    },
    {
      type: 'b', en: 'Bishop', vi: 'Tượng', value: '3',
      descEn: 'Moves any number of squares diagonally. Stays on the same color square.',
      descVi: 'Đi chéo không giới hạn ô. Luôn đứng trên một màu ô cố định.',
      grid: [
        [1,0,0,0,1],
        [0,1,0,1,0],
        [0,0,2,0,0],
        [0,1,0,1,0],
        [1,0,0,0,1]
      ]
    },
    {
      type: 'n', en: 'Knight', vi: 'Mã', value: '3',
      descEn: 'Moves in an L-shape (2 + 1). The only piece that can jump over others!',
      descVi: 'Đi hình chữ L (2 ô + 1 ô). Là quân duy nhất có thể nhảy qua quân khác!',
      grid: [
        [0,1,0,1,0],
        [1,0,0,0,1],
        [0,0,2,0,0],
        [1,0,0,0,1],
        [0,1,0,1,0]
      ]
    },
    {
      type: 'p', en: 'Pawn', vi: 'Tốt', value: '1',
      descEn: 'Moves forward 1 square (or 2 on its first move). Captures diagonally forward.',
      descVi: 'Đi thẳng 1 ô (lượt đầu có thể đi 2 ô). Ăn quân đối thủ theo đường chéo phía trước.',
      grid: [
        [0,0,0,0,0],
        [0,3,1,3,0],
        [0,0,2,0,0],
        [0,0,0,0,0],
        [0,0,0,0,0]
      ]
    }
  ];

  /* ------------------------------------------------------------------
     UI Controller State
     ------------------------------------------------------------------ */
  const bg = {
    game: 'caro',       // 'caro' | 'chess'
    mode: 'ai',         // 'ai' | '2p'
    level: 2,           // 1 | 2 | 3 | 4
    humanSide: 'x',     // Caro: 'x'|'o', Chess: 'w'|'b'
    lang: 'bi',         // 'bi' | 'en' | 'vi'
    voiceEnabled: true,
    flipped: false,
    returnView: 'view-home',
    aiTimer: null,
    aiThinking: false,
    caroState: null,
    chessState: null,
    selectedSquare: null,
    legalMovesForSelected: [],
    hintMove: null,
    pendingPromotion: null,
    lastCommentary: {
      en: 'Welcome! Choose a game, mode, and level, then tap the board to play.',
      vi: 'Chào mừng bé! Hãy chọn trò chơi, chế độ và cấp độ rồi chạm bàn cờ để bắt đầu.'
    },
    scores: {
      caro: { x: 0, o: 0, draw: 0 },
      chess: { w: 0, b: 0, draw: 0 }
    },
    rewardedThisGame: false,
    activeGuideTab: 'caro'
  };

  /* ------------------------------------------------------------------
     Helpers: Bilingual Text, Sound, Voice, Rewards
     ------------------------------------------------------------------ */
  function biText(en, vi, sep = ' / ') {
    if (bg.lang === 'en') return en;
    if (bg.lang === 'vi') return vi;
    return `${vi}${sep}${en}`;
  }

  function biHTML(en, vi, cls = '') {
    if (bg.lang === 'en') return `<span class="bg-txt-en ${cls}">${en}</span>`;
    if (bg.lang === 'vi') return `<span class="bg-txt-vi ${cls}">${vi}</span>`;
    return `<span class="bg-txt-vi ${cls}">${vi}</span><span class="bg-txt-en-sub">${en}</span>`;
  }

  function safeSound(type) {
    if (typeof playSoundEffect === 'function') playSoundEffect(type);
  }

  function safeSpeak(text, force = false) {
    if ((!bg.voiceEnabled && !force) || !text) return;
    if (typeof speakEnglish === 'function') speakEnglish(text, 0.92);
  }

  function awardStars(amount) {
    if (bg.rewardedThisGame || !amount) return;
    bg.rewardedThisGame = true;
    try {
      if (typeof state !== 'undefined' && typeof state.stars === 'number') {
        state.stars += amount;
        if (typeof saveProgress === 'function') saveProgress();
        if (typeof updateHeaderAndMissionUI === 'function') updateHeaderAndMissionUI();
      }
      if (typeof triggerConfetti === 'function') triggerConfetti();
    } catch (_) {
      // Ignore reward integration errors if host state is unavailable
    }
  }

  function cancelAI() {
    if (bg.aiTimer) {
      clearTimeout(bg.aiTimer);
      bg.aiTimer = null;
    }
    bg.aiThinking = false;
  }

  function getSideLabel(side) {
    if (bg.game === 'caro') {
      if (side === 'x' || side === 1) return bg.mode === 'ai' && bg.humanSide === 'x' ? biText('You (X)', 'Bạn (X)') : biText('Player X', 'Người chơi X');
      return bg.mode === 'ai' && bg.humanSide === 'o' ? biText('You (O)', 'Bạn (O)') : bg.mode === 'ai' ? biText('AI (O)', 'AI (O)') : biText('Player O', 'Người chơi O');
    } else {
      if (side === 'w') return bg.mode === 'ai' && bg.humanSide === 'w' ? biText('You (White)', 'Bạn (Trắng)') : bg.mode === 'ai' ? biText('AI (White)', 'AI (Trắng)') : biText('White', 'Trắng');
      return bg.mode === 'ai' && bg.humanSide === 'b' ? biText('You (Black)', 'Bạn (Đen)') : bg.mode === 'ai' ? biText('AI (Black)', 'AI (Đen)') : biText('Black', 'Đen');
    }
  }

  function getAISide() {
    if (bg.game === 'caro') return bg.humanSide === 'x' ? 2 : 1;
    return bg.humanSide === 'w' ? 'b' : 'w';
  }

  function isHumanTurn() {
    if (bg.mode === '2p') return true;
    if (bg.game === 'caro') {
      const humanNum = bg.humanSide === 'x' ? 1 : 2;
      return bg.caroState && bg.caroState.winner === 0 && bg.caroState.turn === humanNum;
    }
    return bg.chessState && (bg.chessState.status === 'playing' || bg.chessState.status === 'check') && bg.chessState.turn === bg.humanSide;
  }

  /* ------------------------------------------------------------------
     Game Lifecycle
     ------------------------------------------------------------------ */
  function startNewGame() {
    cancelAI();
    bg.hintMove = null;
    bg.selectedSquare = null;
    bg.legalMovesForSelected = [];
    bg.pendingPromotion = null;
    bg.rewardedThisGame = false;
    hidePromotionModal();
    hideResultBanner();

    if (bg.game === 'caro') {
      bg.caroState = Engine.createCaroState(bg.level);
      const cfg = Engine.CARO_LEVELS[bg.level];
      bg.lastCommentary = {
        en: `Caro ${cfg.nameEn}: connect ${cfg.winLen} in a row to win!`,
        vi: `Cờ Caro ${cfg.nameVi}: nối ${cfg.winLen} quân liên tiếp để thắng!`
      };
    } else {
      bg.chessState = Engine.createChessState();
      const cfg = Engine.CHESS_LEVELS[bg.level];
      bg.lastCommentary = {
        en: `Chess ${cfg.nameEn}: White moves first! Tap a piece to see legal moves.`,
        vi: `Cờ Vua ${cfg.nameVi}: Bên Trắng đi trước! Chạm vào quân cờ để xem nước đi.`
      };
      bg.flipped = bg.mode === 'ai' && bg.humanSide === 'b';
    }

    renderAll();

    if (bg.mode === 'ai' && !isHumanTurn()) {
      scheduleAIMove();
    }
  }

  function scheduleAIMove() {
    if (bg.mode !== 'ai') return;
    cancelAI();
    bg.aiThinking = true;
    renderStatus();

    const delay = bg.game === 'caro' ? 320 : 380;
    bg.aiTimer = setTimeout(() => {
      bg.aiTimer = null;
      if (!bg.aiThinking) return;

      if (bg.game === 'caro') {
        const s = bg.caroState;
        if (!s || s.winner !== 0) {
          bg.aiThinking = false;
          renderStatus();
          return;
        }
        const aiMove = Engine.getCaroAIMove(s, bg.level);
        bg.aiThinking = false;
        if (aiMove) {
          executeCaroMove(aiMove.r, aiMove.c, true);
        } else {
          renderStatus();
        }
      } else {
        const s = bg.chessState;
        if (!s || (s.status !== 'playing' && s.status !== 'check')) {
          bg.aiThinking = false;
          renderStatus();
          return;
        }
        const aiMove = Engine.getChessAIMove(s, bg.level);
        bg.aiThinking = false;
        if (aiMove) {
          executeChessMove(aiMove, true);
        } else {
          renderStatus();
        }
      }
    }, delay);
  }

  /* ------------------------------------------------------------------
     Caro Move Execution
     ------------------------------------------------------------------ */
  function executeCaroMove(r, c, isAI = false) {
    const res = Engine.makeCaroMove(bg.caroState, r, c);
    if (!res.ok) return;

    bg.hintMove = null;
    bg.lastCommentary = res.commentary;

    if (res.isWin) {
      const winnerKey = res.winner === 1 ? 'x' : 'o';
      bg.scores.caro[winnerKey] += 1;
      safeSound('star');
      const humanWon = bg.mode === '2p' || (bg.humanSide === winnerKey);
      if (humanWon) {
        awardStars(bg.level + 1);
      }
      safeSpeak(res.commentary.en);
      renderAll();
      showResultBanner(
        res.winner === 1 ? '❌' : '⭕',
        bg.mode === '2p'
          ? { en: `Player ${winnerKey.toUpperCase()} Wins!`, vi: `Người chơi ${winnerKey.toUpperCase()} Chiến Thắng!` }
          : humanWon
            ? { en: `You Win! +${bg.level + 1} Stars!`, vi: `Bạn Thắng Rồi! +${bg.level + 1} Sao!` }
            : { en: 'AI Wins! Try again!', vi: 'AI Thắng! Thử lại nhé!' },
        res.commentary
      );
      return;
    }

    if (res.isDraw) {
      bg.scores.caro.draw += 1;
      safeSound('pop');
      safeSpeak(res.commentary.en);
      renderAll();
      showResultBanner(
        '🤝',
        { en: 'It is a Draw!', vi: 'Ván Đấu Hòa!' },
        res.commentary
      );
      return;
    }

    safeSound(isAI ? 'flip' : 'pop');
    if (res.isThreat) {
      safeSpeak(res.commentary.en);
    }
    renderAll();

    if (bg.mode === 'ai' && !isHumanTurn()) {
      scheduleAIMove();
    }
  }

  /* ------------------------------------------------------------------
     Chess Move Execution
     ------------------------------------------------------------------ */
  function executeChessMove(move, isAI = false) {
    const res = Engine.makeChessMove(bg.chessState, move);
    if (!res.ok) return;

    bg.selectedSquare = null;
    bg.legalMovesForSelected = [];
    bg.hintMove = null;
    bg.lastCommentary = res.commentary;

    if (res.status === 'checkmate') {
      bg.scores.chess[res.winner] += 1;
      safeSound('star');
      const humanWon = bg.mode === '2p' || bg.humanSide === res.winner;
      if (humanWon) {
        awardStars(bg.level + 2);
      }
      safeSpeak(res.commentary.en);
      renderAll();
      const winEn = res.winner === 'w' ? 'White' : 'Black';
      const winVi = res.winner === 'w' ? 'Trắng' : 'Đen';
      showResultBanner(
        '👑',
        bg.mode === '2p'
          ? { en: `Checkmate! ${winEn} Wins!`, vi: `Chiếu Bí! Bên ${winVi} Thắng!` }
          : humanWon
            ? { en: `Checkmate! You Win! +${bg.level + 2} Stars!`, vi: `Chiếu Bí! Bạn Thắng! +${bg.level + 2} Sao!` }
            : { en: 'Checkmate! AI Wins!', vi: 'Chiếu Bí! AI Thắng!' },
        res.commentary
      );
      return;
    }

    if (res.status === 'stalemate' || res.status === 'draw') {
      bg.scores.chess.draw += 1;
      safeSound('pop');
      safeSpeak(res.commentary.en);
      renderAll();
      showResultBanner(
        '🤝',
        { en: 'Draw Game!', vi: 'Ván Đấu Hòa!' },
        res.commentary
      );
      return;
    }

    if (res.status === 'check') {
      safeSound('wrong');
      safeSpeak('Check!');
    } else if (res.move.captured) {
      safeSound('correct');
      safeSpeak(res.commentary.en);
    } else if (res.move.castle) {
      safeSound('star');
      safeSpeak(res.commentary.en);
    } else {
      safeSound(isAI ? 'flip' : 'pop');
    }

    renderAll();

    if (bg.mode === 'ai' && !isHumanTurn()) {
      scheduleAIMove();
    }
  }

  function handleChessSquareClick(r, c) {
    const s = bg.chessState;
    if (!s || (s.status !== 'playing' && s.status !== 'check')) return;
    if (bg.aiThinking || !isHumanTurn()) return;
    if (bg.pendingPromotion) return;

    const clickedPiece = s.board[r][c];

    // If a piece is already selected, try moving to (r, c)
    if (bg.selectedSquare) {
      const matching = bg.legalMovesForSelected.filter(m => m.to.r === r && m.to.c === c);
      if (matching.length > 0) {
        if (matching.some(m => m.promotion)) {
          // Show promotion picker
          bg.pendingPromotion = {
            from: bg.selectedSquare,
            to: { r, c },
            color: s.turn
          };
          showPromotionModal(s.turn);
          return;
        }
        executeChessMove(matching[0], false);
        return;
      }
    }

    // Select own piece
    if (clickedPiece && clickedPiece.color === s.turn) {
      if (bg.selectedSquare && bg.selectedSquare.r === r && bg.selectedSquare.c === c) {
        bg.selectedSquare = null;
        bg.legalMovesForSelected = [];
      } else {
        bg.selectedSquare = { r, c };
        bg.legalMovesForSelected = Engine.getLegalMoves(s, r, c);
        safeSound('pop');
      }
      renderBoard();
    } else {
      bg.selectedSquare = null;
      bg.legalMovesForSelected = [];
      renderBoard();
    }
  }

  function handleUndo() {
    safeSound('pop');
    hideResultBanner();
    hidePromotionModal();
    bg.pendingPromotion = null;
    bg.selectedSquare = null;
    bg.legalMovesForSelected = [];
    bg.hintMove = null;

    if (bg.aiThinking) {
      cancelAI();
      if (bg.game === 'caro') Engine.undoCaroMove(bg.caroState, 1);
      else Engine.undoChessMove(bg.chessState, 1);
    } else {
      const steps = (bg.mode === 'ai' && isHumanTurn()) ? 2 : 1;
      if (bg.game === 'caro') {
        const s = bg.caroState;
        const actual = (bg.mode === 'ai' && s.winner === 0 && s.history.length >= 2 && isHumanTurn()) ? 2 : 1;
        Engine.undoCaroMove(s, actual);
      } else {
        const s = bg.chessState;
        const over = s.status === 'checkmate' || s.status === 'stalemate' || s.status === 'draw';
        const actual = (bg.mode === 'ai' && !over && s.history.length >= 2 && isHumanTurn()) ? 2 : steps;
        Engine.undoChessMove(s, actual);
      }
    }

    bg.lastCommentary = {
      en: 'Move undone! Try a different move.',
      vi: 'Đã hoàn tác nước đi! Thử một nước khác nhé.'
    };
    renderAll();
  }

  function handleHint() {
    if (bg.aiThinking || !isHumanTurn()) return;
    safeSound('pop');

    if (bg.game === 'caro') {
      if (!bg.caroState || bg.caroState.winner !== 0) return;
      const hint = Engine.getCaroHint(bg.caroState);
      if (hint) {
        bg.hintMove = hint;
        const coord = Engine.getCaroCoordLabel(bg.caroState.size, hint.r, hint.c);
        bg.lastCommentary = {
          en: `Hint: try playing at ${coord}!`,
          vi: `Gợi ý: thử đánh vào ô ${coord} nhé!`
        };
        safeSpeak(bg.lastCommentary.en);
        renderAll();
      }
    } else {
      if (!bg.chessState || (bg.chessState.status !== 'playing' && bg.chessState.status !== 'check')) return;
      const hint = Engine.getChessHint(bg.chessState);
      if (hint) {
        bg.hintMove = hint;
        const fromAlg = Engine.squareToAlgebraic(hint.from.r, hint.from.c);
        const toAlg = Engine.squareToAlgebraic(hint.to.r, hint.to.c);
        const pName = Engine.PIECE_NAMES[hint.piece];
        bg.lastCommentary = {
          en: `Hint: move ${pName.en} from ${fromAlg} to ${toAlg}!`,
          vi: `Gợi ý: đi quân ${pName.vi} từ ${fromAlg} tới ${toAlg}!`
        };
        safeSpeak(bg.lastCommentary.en);
        renderAll();
      }
    }
  }

  /* ------------------------------------------------------------------
     Rendering Functions
     ------------------------------------------------------------------ */
  function renderAll() {
    renderHeaderAndControls();
    renderBoard();
    renderStatus();
    renderCommentary();
    renderScoreAndCaptured();
    renderHistory();
  }

  function renderHeaderAndControls() {
    // Game switcher tabs
    document.querySelectorAll('[data-bg-switch]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.bgSwitch === bg.game);
    });

    // Language switcher
    document.querySelectorAll('[data-bg-lang]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.bgLang === bg.lang);
    });

    // Mode switcher
    document.querySelectorAll('[data-bg-mode]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.bgMode === bg.mode);
    });

    // Level selector (show/hide depending on mode, still selectable)
    const levelsMap = bg.game === 'caro' ? Engine.CARO_LEVELS : Engine.CHESS_LEVELS;
    const levelWrap = $('bg-level-group');
    if (levelWrap) {
      levelWrap.classList.toggle('is-dimmed', bg.mode === '2p' && bg.game === 'chess');
    }
    document.querySelectorAll('[data-bg-level]').forEach(btn => {
      const lv = Number(btn.dataset.bgLevel);
      const cfg = levelsMap[lv];
      btn.classList.toggle('active', lv === bg.level);
      if (cfg) {
        const sub = bg.game === 'caro' ? `${cfg.size}×${cfg.size}` : '';
        btn.title = `${cfg.descVi} / ${cfg.descEn}`;
        btn.innerHTML = `${cfg.badge} L${lv} ${bg.lang === 'en' ? cfg.nameEn : cfg.nameVi}${sub ? ` <small>${sub}</small>` : ''}`;
      }
    });

    // Side selector (visible in 1P AI mode)
    const sideGroup = $('bg-side-group');
    if (sideGroup) {
      sideGroup.classList.toggle('hidden', bg.mode !== 'ai');
      const btnA = $('bg-side-first');
      const btnB = $('bg-side-second');
      if (bg.game === 'caro') {
        btnA.dataset.side = 'x';
        btnA.innerHTML = `❌ ${biText('Play X (1st)', 'Cầm X (Đi trước)')}`;
        btnA.classList.toggle('active', bg.humanSide === 'x');
        btnB.dataset.side = 'o';
        btnB.innerHTML = `⭕ ${biText('Play O (2nd)', 'Cầm O (Đi sau)')}`;
        btnB.classList.toggle('active', bg.humanSide === 'o');
      } else {
        btnA.dataset.side = 'w';
        btnA.innerHTML = `♔ ${biText('White (1st)', 'Trắng (Đi trước)')}`;
        btnA.classList.toggle('active', bg.humanSide === 'w');
        btnB.dataset.side = 'b';
        btnB.innerHTML = `♚ ${biText('Black (2nd)', 'Đen (Đi sau)')}`;
        btnB.classList.toggle('active', bg.humanSide === 'b');
      }
    }

    // Flip button only for Chess
    const flipBtn = $('btn-bg-flip');
    if (flipBtn) {
      flipBtn.classList.toggle('hidden', bg.game !== 'chess');
      flipBtn.innerHTML = `🔄 ${biText('Flip', 'Xoay bàn')}`;
    }

    // Voice toggle
    const voiceBtn = $('btn-bg-voice');
    if (voiceBtn) {
      voiceBtn.classList.toggle('active', bg.voiceEnabled);
      voiceBtn.innerHTML = bg.voiceEnabled
        ? `🔊 ${biText('Voice ON', 'Âm thanh BẬT')}`
        : `🔇 ${biText('Voice OFF', 'Âm thanh TẮT')}`;
    }

    // Action button labels
    const backBtn = $('btn-bg-back');
    if (backBtn) {
      backBtn.innerHTML = `<span class="back-arrow">⬅</span> ${bg.returnView === 'view-games-hub' ? biText('Games', 'Khu trò chơi') : biText('Home', 'Trang chủ')}`;
    }
    if ($('btn-bg-guide')) $('btn-bg-guide').innerHTML = `📖 ${biText('Guide', 'Hướng dẫn')}`;
    if ($('btn-bg-hint')) $('btn-bg-hint').innerHTML = `💡 ${biText('Hint', 'Gợi ý')}`;
    if ($('btn-bg-undo')) $('btn-bg-undo').innerHTML = `↩️ ${biText('Undo', 'Hoàn tác')}`;
    if ($('btn-bg-new')) $('btn-bg-new').innerHTML = `✨ ${biText('New Game', 'Ván mới')}`;
    if ($('bg-mode-ai')) $('bg-mode-ai').innerHTML = `🤖 ${biText('1P vs AI', '1 Người vs AI')}`;
    if ($('bg-mode-2p')) $('bg-mode-2p').innerHTML = `👥 ${biText('2 Players', '2 Người chơi')}`;
    if ($('bg-switch-caro')) $('bg-switch-caro').innerHTML = `⭕ ${biText('Caro', 'Cờ Caro')}`;
    if ($('bg-switch-chess')) $('bg-switch-chess').innerHTML = `♟️ ${biText('Chess', 'Cờ Vua')}`;
    if ($('bg-history-title')) $('bg-history-title').innerHTML = `📜 ${biText('Move History', 'Lịch sử nước đi')}`;
    if ($('bg-coach-title')) $('bg-coach-title').innerHTML = `💬 ${biText('Leo Coach', 'Bình luận song ngữ')}`;
    if ($('bg-score-title')) $('bg-score-title').innerHTML = `🏆 ${biText('Scoreboard', 'Tỉ số')}`;
  }

  function renderBoard() {
    const stage = $('bg-board-stage');
    if (!stage) return;

    if (bg.game === 'caro') {
      renderCaroBoard(stage);
    } else {
      renderChessBoard(stage);
    }
  }

  function renderCaroBoard(stage) {
    const s = bg.caroState;
    if (!s) return;
    const { size, board, winLine, lastMove } = s;

    const winSet = new Set(winLine.map(p => `${p.r},${p.c}`));
    const mid = Math.floor(size / 2);
    const hoshi = new Set();
    if (size >= 9) {
      hoshi.add(`${mid},${mid}`);
      const off = size >= 13 ? 3 : 2;
      hoshi.add(`${off},${off}`);
      hoshi.add(`${off},${size - 1 - off}`);
      hoshi.add(`${size - 1 - off},${off}`);
      hoshi.add(`${size - 1 - off},${size - 1 - off}`);
    }

    const colLetters = Array.from({ length: size }, (_, c) => String.fromCharCode(65 + c));

    let html = `<div class="bg-caro-shell" style="--caro-size:${size}">`;
    html += `<div class="bg-caro-top-coords"><span></span>${colLetters.map(l => `<span>${l}</span>`).join('')}</div>`;
    html += `<div class="bg-caro-body">`;
    html += `<div class="bg-caro-left-coords">${Array.from({ length: size }, (_, r) => `<span>${size - r}</span>`).join('')}</div>`;
    html += `<div class="bg-caro-grid" id="bg-caro-grid" role="grid" aria-label="Bàn cờ Caro ${size}x${size}">`;

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const val = board[r * size + c];
        const isLast = lastMove && lastMove.r === r && lastMove.c === c;
        const isWin = winSet.has(`${r},${c}`);
        const isHint = bg.hintMove && bg.hintMove.r === r && bg.hintMove.c === c;
        const isHoshi = hoshi.has(`${r},${c}`) && val === 0;
        const classes = ['bg-caro-cell'];
        if (val === 1) classes.push('is-x');
        if (val === 2) classes.push('is-o');
        if (isLast) classes.push('is-last');
        if (isWin) classes.push('is-win');
        if (isHint) classes.push('is-hint');
        if (isHoshi) classes.push('is-hoshi');

        const mark = val === 1
          ? '<span class="bg-stone-x" aria-hidden="true">✕</span>'
          : val === 2
            ? '<span class="bg-stone-o" aria-hidden="true"></span>'
            : '';

        html += `<button type="button" class="${classes.join(' ')}" data-r="${r}" data-c="${c}" aria-label="${colLetters[c]}${size - r}">${mark}</button>`;
      }
    }

    html += `</div></div>`;
    html += `<div class="bg-caro-rule-badge">${biText(`Connect ${s.winLen} in a row to win • ${size}×${size}`, `Nối ${s.winLen} quân liên tiếp để thắng • Bàn ${size}×${size}`)}</div>`;
    html += `</div>`;

    stage.innerHTML = html;

    stage.querySelectorAll('.bg-caro-cell').forEach(btn => {
      btn.addEventListener('click', () => {
        if (bg.aiThinking || !isHumanTurn() || s.winner !== 0) return;
        const r = Number(btn.dataset.r);
        const c = Number(btn.dataset.c);
        executeCaroMove(r, c, false);
      });
    });
  }

  function renderChessBoard(stage) {
    const s = bg.chessState;
    if (!s) return;

    const files = bg.flipped ? ['h','g','f','e','d','c','b','a'] : ['a','b','c','d','e','f','g','h'];
    const rowIndices = bg.flipped ? [7,6,5,4,3,2,1,0] : [0,1,2,3,4,5,6,7];
    const colIndices = bg.flipped ? [7,6,5,4,3,2,1,0] : [0,1,2,3,4,5,6,7];

    const kingInCheck = (s.status === 'check' || s.status === 'checkmate')
      ? Engine.findKing(s.board, s.turn)
      : null;

    const legalTargetMap = new Map();
    bg.legalMovesForSelected.forEach(m => {
      legalTargetMap.set(`${m.to.r},${m.to.c}`, m);
    });

    let html = `<div class="bg-chess-shell">`;
    html += `<div class="bg-chess-grid" id="bg-chess-grid" role="grid" aria-label="Bàn cờ Vua 8x8">`;

    for (let ri = 0; ri < 8; ri++) {
      const r = rowIndices[ri];
      for (let ci = 0; ci < 8; ci++) {
        const c = colIndices[ci];
        const piece = s.board[r][c];
        const isLight = (r + c) % 2 === 0;
        const isSelected = bg.selectedSquare && bg.selectedSquare.r === r && bg.selectedSquare.c === c;
        const isLast = s.lastMove && (
          (s.lastMove.from.r === r && s.lastMove.from.c === c) ||
          (s.lastMove.to.r === r && s.lastMove.to.c === c)
        );
        const isHint = bg.hintMove && (
          (bg.hintMove.from.r === r && bg.hintMove.from.c === c) ||
          (bg.hintMove.to.r === r && bg.hintMove.to.c === c)
        );
        const isCheckKing = kingInCheck && kingInCheck.r === r && kingInCheck.c === c;
        const legalMove = legalTargetMap.get(`${r},${c}`);

        const classes = ['bg-chess-sq', isLight ? 'is-light' : 'is-dark'];
        if (isSelected) classes.push('is-selected');
        if (isLast) classes.push('is-last');
        if (isHint) classes.push('is-hint');
        if (isCheckKing) classes.push('is-check');
        if (legalMove) {
          classes.push(legalMove.captured ? 'is-capture-target' : 'is-move-target');
        }

        const alg = Engine.squareToAlgebraic(r, c);
        const rankLabel = ci === 0 ? `<span class="bg-coord-rank">${8 - r}</span>` : '';
        const fileLabel = ri === 7 ? `<span class="bg-coord-file">${files[ci]}</span>` : '';
        const pieceHTML = piece ? chessPieceSVG(piece.type, piece.color) : '';
        const dotHTML = legalMove ? `<span class="bg-legal-dot" aria-hidden="true"></span>` : '';

        html += `<button type="button" class="${classes.join(' ')}" data-r="${r}" data-c="${c}" aria-label="${alg}${piece ? ` ${Engine.PIECE_NAMES[piece.type].en}` : ''}">${rankLabel}${fileLabel}${pieceHTML}${dotHTML}</button>`;
      }
    }

    html += `</div>`;
    html += `<div class="bg-chess-bottom-tip">${biText('Tap a piece to see legal move dots. Castling & en passant supported!', 'Chạm vào quân cờ để hiện ô đi hợp lệ. Hỗ trợ nhập thành & bắt tốt qua đường!')}</div>`;
    html += `</div>`;

    stage.innerHTML = html;

    stage.querySelectorAll('.bg-chess-sq').forEach(btn => {
      btn.addEventListener('click', () => {
        const r = Number(btn.dataset.r);
        const c = Number(btn.dataset.c);
        handleChessSquareClick(r, c);
      });
    });
  }

  function renderStatus() {
    const el = $('bg-turn-status');
    if (!el) return;

    if (bg.game === 'caro') {
      const s = bg.caroState;
      if (!s) return;
      if (s.winner === 'draw') {
        el.className = 'bg-turn-pill is-draw';
        el.innerHTML = `🤝 ${biText('Draw!', 'Hòa cờ!')}`;
      } else if (s.winner === 1 || s.winner === 2) {
        el.className = 'bg-turn-pill is-win';
        el.innerHTML = `🏆 ${getSideLabel(s.winner)} ${biText('Wins!', 'Chiến thắng!')}`;
      } else if (bg.aiThinking) {
        el.className = 'bg-turn-pill is-thinking';
        el.innerHTML = `🤖 ${biText('AI is thinking…', 'AI đang suy nghĩ…')}`;
      } else {
        const icon = s.turn === 1 ? '❌' : '⭕';
        el.className = `bg-turn-pill ${s.turn === 1 ? 'is-p1' : 'is-p2'}`;
        el.innerHTML = `${icon} ${biText('Turn:', 'Lượt:')} <strong>${getSideLabel(s.turn)}</strong>`;
      }
    } else {
      const s = bg.chessState;
      if (!s) return;
      if (s.status === 'checkmate') {
        el.className = 'bg-turn-pill is-win';
        el.innerHTML = `👑 ${biText('Checkmate!', 'Chiếu bí!')} ${getSideLabel(s.winner)}`;
      } else if (s.status === 'stalemate' || s.status === 'draw') {
        el.className = 'bg-turn-pill is-draw';
        el.innerHTML = `🤝 ${biText('Draw!', 'Hòa cờ!')}`;
      } else if (bg.aiThinking) {
        el.className = 'bg-turn-pill is-thinking';
        el.innerHTML = `🤖 ${biText('AI is thinking…', 'AI đang suy nghĩ…')}`;
      } else {
        const icon = s.turn === 'w' ? '♔' : '♚';
        const chk = s.status === 'check' ? ` — ⚡ ${biText('CHECK!', 'CHIẾU!')}` : '';
        el.className = `bg-turn-pill ${s.status === 'check' ? 'is-check' : (s.turn === 'w' ? 'is-p1' : 'is-p2')}`;
        el.innerHTML = `${icon} ${biText('Turn:', 'Lượt:')} <strong>${getSideLabel(s.turn)}</strong>${chk}`;
      }
    }
  }

  function renderCommentary() {
    const box = $('bg-commentary-text');
    if (!box) return;
    const c = bg.lastCommentary || { en: '', vi: '' };
    box.innerHTML = biHTML(c.en, c.vi);
  }

  function renderScoreAndCaptured() {
    const scoreBox = $('bg-score-grid');
    if (scoreBox) {
      if (bg.game === 'caro') {
        const sc = bg.scores.caro;
        scoreBox.innerHTML = `
          <div class="bg-score-item is-p1"><span>❌ X</span><strong>${sc.x}</strong></div>
          <div class="bg-score-item is-draw"><span>🤝 ${biText('Draw', 'Hòa')}</span><strong>${sc.draw}</strong></div>
          <div class="bg-score-item is-p2"><span>⭕ O</span><strong>${sc.o}</strong></div>
        `;
      } else {
        const sc = bg.scores.chess;
        scoreBox.innerHTML = `
          <div class="bg-score-item is-p1"><span>♔ ${biText('White', 'Trắng')}</span><strong>${sc.w}</strong></div>
          <div class="bg-score-item is-draw"><span>🤝 ${biText('Draw', 'Hòa')}</span><strong>${sc.draw}</strong></div>
          <div class="bg-score-item is-p2"><span>♚ ${biText('Black', 'Đen')}</span><strong>${sc.b}</strong></div>
        `;
      }
    }

    const capBox = $('bg-captured-box');
    if (capBox) {
      if (bg.game !== 'chess' || !bg.chessState) {
        capBox.classList.add('hidden');
      } else {
        capBox.classList.remove('hidden');
        const capW = bg.chessState.captured.w;
        const capB = bg.chessState.captured.b;
        const order = { q: 5, r: 4, b: 3, n: 2, p: 1 };
        const sortP = arr => arr.slice().sort((a, b) => (order[b] || 0) - (order[a] || 0));
        capBox.innerHTML = `
          <div class="bg-cap-row">
            <span class="bg-cap-label">♔ ${biText('White got:', 'Trắng ăn:')}</span>
            <div class="bg-cap-list">${sortP(capW).map(t => chessPieceSVG(t, 'b', 'is-mini')).join('') || '<span class="bg-cap-none">—</span>'}</div>
          </div>
          <div class="bg-cap-row">
            <span class="bg-cap-label">♚ ${biText('Black got:', 'Đen ăn:')}</span>
            <div class="bg-cap-list">${sortP(capB).map(t => chessPieceSVG(t, 'w', 'is-mini')).join('') || '<span class="bg-cap-none">—</span>'}</div>
          </div>
        `;
      }
    }
  }

  function renderHistory() {
    const list = $('bg-history-list');
    if (!list) return;

    if (bg.game === 'caro') {
      const hist = bg.caroState ? bg.caroState.history : [];
      if (!hist.length) {
        list.innerHTML = `<div class="bg-history-empty">${biText('No moves yet.', 'Chưa có nước đi nào.')}</div>`;
        return;
      }
      const recent = hist.slice(-16);
      const startIdx = hist.length - recent.length;
      list.innerHTML = recent.map((m, i) => {
        const num = startIdx + i + 1;
        const coord = Engine.getCaroCoordLabel(bg.caroState.size, m.r, m.c);
        return `<span class="bg-hist-chip ${m.player === 1 ? 'is-x' : 'is-o'}">${num}. ${m.player === 1 ? 'X' : 'O'} ${coord}</span>`;
      }).join('');
    } else {
      const hist = bg.chessState ? bg.chessState.history : [];
      if (!hist.length) {
        list.innerHTML = `<div class="bg-history-empty">${biText('No moves yet.', 'Chưa có nước đi nào.')}</div>`;
        return;
      }
      let rows = '';
      for (let i = 0; i < hist.length; i += 2) {
        const num = Math.floor(i / 2) + 1;
        const wMove = hist[i] && hist[i].move ? hist[i].move.notation : '';
        const bMove = hist[i + 1] && hist[i + 1].move ? hist[i + 1].move.notation : '';
        rows += `<div class="bg-hist-row"><span class="bg-hist-num">${num}.</span><span class="bg-hist-w">${wMove}</span><span class="bg-hist-b">${bMove}</span></div>`;
      }
      list.innerHTML = rows;
    }
    list.scrollTop = list.scrollHeight;
  }

  /* ------------------------------------------------------------------
     Modals: Result Banner, Promotion Picker, Bilingual Guide
     ------------------------------------------------------------------ */
  function showResultBanner(emoji, titleObj, subObj) {
    const banner = $('bg-result-banner');
    if (!banner) return;
    $('bg-result-emoji').textContent = emoji;
    $('bg-result-title').innerHTML = biHTML(titleObj.en, titleObj.vi);
    $('bg-result-desc').innerHTML = biHTML(subObj.en, subObj.vi);
    $('btn-bg-result-replay').innerHTML = `🔄 ${biText('Play Again', 'Chơi lại')}`;
    $('btn-bg-result-close').innerHTML = biText('View Board', 'Xem bàn cờ');
    banner.classList.remove('hidden');
  }

  function hideResultBanner() {
    const banner = $('bg-result-banner');
    if (banner) banner.classList.add('hidden');
  }

  function showPromotionModal(color) {
    const modal = $('bg-promo-modal');
    const grid = $('bg-promo-grid');
    if (!modal || !grid) return;

    $('bg-promo-title').innerHTML = `🌟 ${biText('Promote Pawn!', 'Phong cấp quân Tốt!')}`;
    const options = ['q', 'r', 'b', 'n'];
    grid.innerHTML = options.map(type => {
      const info = Engine.PIECE_NAMES[type];
      return `
        <button type="button" class="bg-promo-btn" data-promo="${type}">
          ${chessPieceSVG(type, color, 'is-promo')}
          <span>${biText(info.en, info.vi)}</span>
        </button>
      `;
    }).join('');

    grid.querySelectorAll('.bg-promo-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const promoType = btn.dataset.promo;
        const pend = bg.pendingPromotion;
        hidePromotionModal();
        bg.pendingPromotion = null;
        if (pend) {
          executeChessMove({ from: pend.from, to: pend.to, promotion: promoType }, false);
        }
      });
    });

    modal.classList.remove('hidden');
  }

  function hidePromotionModal() {
    const modal = $('bg-promo-modal');
    if (modal) modal.classList.add('hidden');
  }

  function openGuideModal(tab) {
    bg.activeGuideTab = tab || bg.game;
    const modal = $('boardgame-guide-modal');
    if (!modal) return;
    renderGuideModal();
    modal.classList.remove('hidden');
    safeSound('pop');
  }

  function closeGuideModal() {
    const modal = $('boardgame-guide-modal');
    if (modal) modal.classList.add('hidden');
  }

  function renderGuideModal() {
    document.querySelectorAll('[data-bg-guide-tab]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.bgGuideTab === bg.activeGuideTab);
    });

    const body = $('bg-guide-body');
    if (!body) return;

    if (bg.activeGuideTab === 'caro') {
      body.innerHTML = `
        <div class="bg-guide-section">
          <h3>⭕ ${biText('How to Play Caro (Gomoku)', 'Cách chơi Cờ Caro (Gomoku)')}</h3>
          <p>${biText(
            'Take turns placing X and O on the grid. Connect enough stones in a straight line (horizontal, vertical, or diagonal) to win!',
            'Hai người lần lượt đặt quân X và O lên bàn cờ. Nối đủ số quân liên tiếp theo hàng ngang, cột dọc hoặc đường chéo để chiến thắng!'
          )}</p>
          <div class="bg-guide-levels-grid">
            <div class="bg-guide-lv"><strong>🌱 L1 ${biText('Beginner', 'Tập sự')}</strong><span>9×9 • ${biText('4 in a row', 'Nối 4 quân thắng')}</span></div>
            <div class="bg-guide-lv"><strong>🙂 L2 ${biText('Easy', 'Dễ')}</strong><span>11×11 • ${biText('5 in a row', 'Nối 5 quân thắng')}</span></div>
            <div class="bg-guide-lv"><strong>🌟 L3 ${biText('Medium', 'Trung bình')}</strong><span>13×13 • ${biText('5 in a row + 2-ply AI', 'Nối 5 • AI 2 bước')}</span></div>
            <div class="bg-guide-lv"><strong>🔥 L4 ${biText('Master', 'Cao thủ')}</strong><span>15×15 • ${biText('5 in a row + 3-ply AI', 'Nối 5 • AI 3 bước')}</span></div>
          </div>
          <h4>✨ ${biText('Winning Patterns', 'Các kiểu thắng')}</h4>
          <div class="bg-caro-examples">
            <div class="bg-caro-ex">
              <div class="bg-mini-caro">
                ${[0,0,0,0,0, 1,1,1,1,1, 0,0,0,0,0].map(v => `<span class="${v ? 'hit' : ''}">${v ? '✕' : ''}</span>`).join('')}
              </div>
              <small>${biText('Horizontal Row', 'Hàng ngang')}</small>
            </div>
            <div class="bg-caro-ex">
              <div class="bg-mini-caro is-3x5">
                ${[0,2,0, 0,2,0, 0,2,0, 0,2,0, 0,2,0].map(v => `<span class="${v ? 'hit-o' : ''}">${v ? '○' : ''}</span>`).join('')}
              </div>
              <small>${biText('Vertical Column', 'Cột dọc')}</small>
            </div>
            <div class="bg-caro-ex">
              <div class="bg-mini-caro is-5x5">
                ${[
                  1,0,0,0,0,
                  0,1,0,0,0,
                  0,0,1,0,0,
                  0,0,0,1,0,
                  0,0,0,0,1
                ].map(v => `<span class="${v ? 'hit' : ''}">${v ? '✕' : ''}</span>`).join('')}
              </div>
              <small>${biText('Diagonal Line', 'Đường chéo')}</small>
            </div>
          </div>
          <h4>💡 ${biText('3 Tips for Kids', '3 Mẹo chơi giỏi cho bé')}</h4>
          <ul class="bg-guide-tips">
            <li><strong>${biText('Start in the center', 'Đánh vào giữa bàn')}:</strong> ${biText('The center gives you more directions to build a line!', 'Ở giữa giúp bé có nhiều hướng để nối dài hơn!')}</li>
            <li><strong>${biText('Block 3 in a row', 'Chặn khi đối thủ có 3 quân')}:</strong> ${biText('Always watch if your opponent has 3 stones lined up with open ends.', 'Luôn quan sát xem đối thủ có 3 quân liền nhau mở hai đầu không.')}</li>
            <li><strong>${biText('Create an open 3 or 4', 'Tạo nước đôi (nước 3 mở)')}:</strong> ${biText('Two open ends mean your opponent can only block one side!', 'Khi có 2 đầu mở, đối thủ chỉ chặn được một bên!')}</li>
          </ul>
        </div>
      `;
    } else if (bg.activeGuideTab === 'chess') {
      const pieceCards = CHESS_PIECE_GUIDE.map(p => `
        <div class="bg-piece-card">
          <div class="bg-piece-head">
            ${chessPieceSVG(p.type, 'w', 'is-guide')}
            <div class="bg-piece-titles">
              <strong>${p.vi} — ${p.en}</strong>
              <small>${biText(`Value: ${p.value}`, `Điểm: ${p.value}`)}</small>
            </div>
            <button type="button" class="bg-speak-chip" data-speak="${p.en}" title="Nghe phát âm tiếng Anh">🔊</button>
          </div>
          <div class="bg-piece-body">
            <div class="bg-mini-chess">
              ${p.grid.flat().map(cell => `<span class="${cell === 2 ? 'center' : cell === 1 ? 'move' : cell === 3 ? 'cap' : ''}">${cell === 2 ? '●' : cell === 3 ? '×' : ''}</span>`).join('')}
            </div>
            <div class="bg-piece-desc">
              <p class="vi">${p.descVi}</p>
              <p class="en">${p.descEn}</p>
            </div>
          </div>
        </div>
      `).join('');

      body.innerHTML = `
        <div class="bg-guide-section">
          <h3>♟️ ${biText('How to Play Chess', 'Cách chơi Cờ Vua')}</h3>
          <p>${biText(
            'White moves first. Protect your King and try to put the opponent King in Checkmate!',
            'Bên Trắng đi trước. Hãy bảo vệ Vua của mình và tìm cách Chiếu Bí Vua đối thủ!'
          )}</p>
          <div class="bg-pieces-guide-grid">${pieceCards}</div>
          <h4>⚡ ${biText('Special Rules', 'Các luật đặc biệt')}</h4>
          <div class="bg-special-rules">
            <div><strong>⚡ Check / Chiếu tướng:</strong> ${biText('When the King is attacked, you must escape immediately.', 'Khi Vua bị đe dọa, bạn bắt buộc phải cứu Vua ngay.')}</div>
            <div><strong>👑 Checkmate / Chiếu bí:</strong> ${biText('The King is attacked and has no safe move — game over!', 'Vua bị chiếu và không thể thoát — ván đấu kết thúc!')}</div>
            <div><strong>🏰 Castling / Nhập thành:</strong> ${biText('King moves 2 squares toward Rook (if neither has moved & path is safe).', 'Vua đi 2 ô về phía Xe (khi cả hai chưa di chuyển và đường đi an toàn).')}</div>
            <div><strong>🌟 Promotion / Phong cấp:</strong> ${biText('A Pawn reaching the last row turns into Queen, Rook, Bishop, or Knight!', 'Tốt đi tới hàng cuối sẽ được phong cấp thành Hậu, Xe, Tượng hoặc Mã!')}</div>
            <div><strong>♟️ En passant / Bắt tốt qua đường:</strong> ${biText('Capture an enemy Pawn that just jumped 2 squares beside your Pawn.', 'Ăn quân Tốt đối thủ vừa nhảy 2 ô ngang qua cạnh Tốt của bạn.')}</div>
            <div><strong>🤝 Stalemate / Hòa hết nước:</strong> ${biText('Not in check, but no legal moves left = Draw!', 'Không bị chiếu nhưng hết nước đi hợp lệ = Hòa cờ!')}</div>
          </div>
        </div>
      `;
    } else {
      body.innerHTML = `
        <div class="bg-guide-section">
          <h3>🗣️ ${biText('Bilingual Chess & Caro Vocabulary', 'Từ vựng Cờ Caro & Cờ Vua Anh–Việt')}</h3>
          <p>${biText('Tap any word below to hear the English pronunciation!', 'Chạm vào từ bất kỳ bên dưới để nghe phát âm tiếng Anh chuẩn!')}</p>
          <div class="bg-vocab-grid">
            ${GUIDE_VOCAB.map(v => `
              <button type="button" class="bg-vocab-chip" data-speak="${v.en}">
                <span class="bg-vocab-icon">${v.icon}</span>
                <div class="bg-vocab-text">
                  <strong>${v.en}</strong>
                  <small>${v.vi}</small>
                </div>
                <span class="bg-vocab-sound">🔊</span>
              </button>
            `).join('')}
          </div>
        </div>
      `;
    }

    body.querySelectorAll('[data-speak]').forEach(btn => {
      btn.addEventListener('click', () => {
        safeSound('pop');
        safeSpeak(btn.dataset.speak, true);
      });
    });
  }

  /* ------------------------------------------------------------------
     Public Open / Stop API
     ------------------------------------------------------------------ */
  function openBoardGame(gameType, returnView) {
    if (window.FocusMode?.stops('play')) return;
    if (returnView) bg.returnView = returnView;
    if (gameType === 'caro' || gameType === 'chess') {
      bg.game = gameType;
    }
    if (bg.game === 'caro' && (bg.humanSide === 'w' || bg.humanSide === 'b')) {
      bg.humanSide = 'x';
    } else if (bg.game === 'chess' && (bg.humanSide === 'x' || bg.humanSide === 'o')) {
      bg.humanSide = 'w';
    }

    if (typeof openView === 'function') {
      openView('view-boardgames');
    } else {
      document.querySelectorAll('.view-section').forEach(v => v.classList.remove('active'));
      const v = $('view-boardgames');
      if (v) v.classList.add('active');
    }

    if ((bg.game === 'caro' && !bg.caroState) || (bg.game === 'chess' && !bg.chessState)) {
      startNewGame();
    } else {
      renderAll();
    }
  }

  function cancelBoardGamePromotion() {
    bg.pendingPromotion = null;
    hidePromotionModal();
  }

  function stopBoardGames() {
    cancelAI();
    closeGuideModal();
    cancelBoardGamePromotion();
  }

  window.openBoardGame = openBoardGame;
  window.stopBoardGames = stopBoardGames;
  window.cancelBoardGamePromotion = cancelBoardGamePromotion;

  /* ------------------------------------------------------------------
     Event Binding
     ------------------------------------------------------------------ */
  function bindEvents() {
    // Tiles in Games Hub (data-boardgame, NOT data-game)
    document.querySelectorAll('.game-tile[data-boardgame]').forEach(tile => {
      tile.addEventListener('click', () => {
        safeSound('pop');
        openBoardGame(tile.dataset.boardgame, 'view-games-hub');
      });
    });

    // Back button
    const backBtn = $('btn-bg-back');
    if (backBtn) {
      backBtn.addEventListener('click', () => {
        safeSound('pop');
        stopBoardGames();
        if (typeof openView === 'function') {
          openView(bg.returnView || 'view-home');
        }
      });
    }

    // Caro / Chess switcher
    document.querySelectorAll('[data-bg-switch]').forEach(btn => {
      btn.addEventListener('click', () => {
        const nextGame = btn.dataset.bgSwitch;
        if (nextGame === bg.game) return;
        safeSound('pop');
        bg.game = nextGame;
        bg.humanSide = nextGame === 'caro' ? 'x' : 'w';
        startNewGame();
      });
    });

    // Language switcher
    document.querySelectorAll('[data-bg-lang]').forEach(btn => {
      btn.addEventListener('click', () => {
        safeSound('pop');
        bg.lang = btn.dataset.bgLang;
        renderAll();
        const modal = $('boardgame-guide-modal');
        if (modal && !modal.classList.contains('hidden')) {
          renderGuideModal();
        }
      });
    });

    // Mode switcher (1P vs AI / 2P)
    document.querySelectorAll('[data-bg-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        safeSound('pop');
        bg.mode = btn.dataset.bgMode;
        startNewGame();
      });
    });

    // Level selector (1-4)
    document.querySelectorAll('[data-bg-level]').forEach(btn => {
      btn.addEventListener('click', () => {
        safeSound('pop');
        bg.level = Number(btn.dataset.bgLevel) || 2;
        startNewGame();
      });
    });

    // Side selector
    document.querySelectorAll('#bg-side-group .bg-ctrl-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        safeSound('pop');
        bg.humanSide = btn.dataset.side;
        startNewGame();
      });
    });

    // Action buttons
    if ($('btn-bg-hint')) $('btn-bg-hint').addEventListener('click', handleHint);
    if ($('btn-bg-undo')) $('btn-bg-undo').addEventListener('click', handleUndo);
    if ($('btn-bg-new')) $('btn-bg-new').addEventListener('click', () => { safeSound('pop'); startNewGame(); });
    if ($('btn-bg-flip')) {
      $('btn-bg-flip').addEventListener('click', () => {
        safeSound('pop');
        bg.flipped = !bg.flipped;
        renderBoard();
      });
    }
    if ($('btn-bg-voice')) {
      $('btn-bg-voice').addEventListener('click', () => {
        bg.voiceEnabled = !bg.voiceEnabled;
        safeSound('pop');
        renderHeaderAndControls();
      });
    }
    if ($('btn-bg-commentary-speak')) {
      $('btn-bg-commentary-speak').addEventListener('click', () => {
        if (bg.lastCommentary && bg.lastCommentary.en) {
          safeSpeak(bg.lastCommentary.en, true);
        }
      });
    }

    // Result banner buttons
    if ($('btn-bg-result-replay')) {
      $('btn-bg-result-replay').addEventListener('click', () => {
        safeSound('pop');
        startNewGame();
      });
    }
    if ($('btn-bg-result-close')) {
      $('btn-bg-result-close').addEventListener('click', () => {
        safeSound('pop');
        hideResultBanner();
      });
    }

    // Guide modal
    if ($('btn-bg-guide')) $('btn-bg-guide').addEventListener('click', () => openGuideModal(bg.game));
    if ($('btn-bg-guide-close')) $('btn-bg-guide-close').addEventListener('click', closeGuideModal);
    document.querySelectorAll('[data-bg-guide-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        safeSound('pop');
        bg.activeGuideTab = btn.dataset.bgGuideTab;
        renderGuideModal();
      });
    });

    const guideModal = $('boardgame-guide-modal');
    if (guideModal) {
      guideModal.addEventListener('click', e => {
        if (e.target === guideModal) closeGuideModal();
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindEvents);
  } else {
    bindEvents();
  }
})();
