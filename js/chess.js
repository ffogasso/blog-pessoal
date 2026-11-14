(() => {
    const board = document.querySelector('#board');
    const status = document.querySelector('#game-status');
    const history = document.querySelector('#move-history');
    const promotion = document.querySelector('#promotion');
    const difficulty = document.querySelector('#difficulty');
    const glyphs = { K: '♚', Q: '♛', R: '♜', B: '♝', N: '♞', P: '♟', k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };
    const labels = { k: 'rei', q: 'dama', r: 'torre', b: 'bispo', n: 'cavalo', p: 'peão' };
    const initials = { k: 'R', q: 'D', r: 'T', b: 'B', n: 'C', p: '' };
    let state, selected = null, moves = [], last = null, end = null, busy = false;
    let repetitions = new Map(), pending = [], timer = null, worker = null, generation = 0, focusSquare = 56;

    function render(message) {
        const focused = board.contains(document.activeElement) ? Number(document.activeElement.dataset.square) : null;
        board.replaceChildren();
        const destinations = selected === null ? [] : moves.filter(m => m.from === selected).map(m => m.to);
        const checkedKing = ChessGame.inCheck(state) ? state.board.indexOf(state.turn === 'w' ? 'K' : 'k') : -1;
        state.board.forEach((piece, square) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = `chess-square ${(Math.floor(square / 8) + square % 8) % 2 ? 'dark' : 'light'}`;
            button.dataset.square = square;
            button.tabIndex = square === focusSquare ? 0 : -1;
            const selectedHere = square === selected;
            const legalHere = destinations.includes(square);
            button.classList.toggle('selected', selectedHere);
            button.classList.toggle('legal', legalHere);
            button.classList.toggle('has-piece', Boolean(piece));
            button.classList.toggle('last-move', Boolean(last && (last.from === square || last.to === square)));
            button.classList.toggle('in-check', square === checkedKing);
            button.setAttribute('aria-pressed', String(selectedHere));
            button.setAttribute('aria-disabled', String(busy || Boolean(end) || pending.length > 0));
            const description = piece ? `${labels[piece.toLowerCase()]} ${ChessGame.color(piece) === 'w' ? 'branco' : 'preto'}` : 'vazia';
            button.setAttribute('aria-label', `${ChessGame.name(square)}, ${description}${legalHere ? ', destino possível' : ''}${square === checkedKing ? ', em xeque' : ''}`);
            if (piece) {
                const symbol = document.createElement('span');
                symbol.className = `chess-piece ${ChessGame.color(piece) === 'w' ? 'white-piece' : 'black-piece'}`;
                symbol.textContent = glyphs[piece];
                symbol.setAttribute('aria-hidden', 'true');
                button.append(symbol);
            }
            if (square % 8 === 0 || square >= 56) {
                const coordinate = document.createElement('span');
                coordinate.className = 'square-coordinate';
                coordinate.textContent = `${square % 8 === 0 ? 8 - Math.floor(square / 8) : ''}${square >= 56 ? 'abcdefgh'[square % 8] : ''}`;
                coordinate.setAttribute('aria-hidden', 'true');
                button.append(coordinate);
            }
            board.append(button);
        });
        if (focused !== null) board.children[focused].focus();
        const endings = {
            mate: `Xeque-mate! ${state.turn === 'b' ? 'Você venceu.' : 'O computador venceu.'}`,
            stalemate: 'Empate por afogamento: não há lance legal e o rei não está em xeque.',
            material: 'Empate por material insuficiente.',
            fifty: 'Empate pela regra dos 50 lances.',
            repetition: 'Empate por repetição de posição.'
        };
        status.textContent = message || endings[end] || (busy ? 'O computador está pensando…' : pending.length ? 'Escolha a peça para promover seu peão.' : `${ChessGame.inCheck(state) ? 'Seu rei está em xeque! ' : ''}Sua vez: jogue com as brancas.`);
        board.setAttribute('aria-busy', String(busy));
        promotion.hidden = pending.length === 0;
    }

    function play(move) {
        let notation = move.castle ? (move.castle === 'short' ? 'O-O' : 'O-O-O') :
            `${initials[state.board[move.from].toLowerCase()]}${ChessGame.name(move.from)}${state.board[move.to] || move.enPassant ? '×' : '–'}${ChessGame.name(move.to)}${move.promotion ? '=' + initials[move.promotion] : ''}`;
        const side = state.turn;
        state = ChessGame.apply(state, move);
        last = move;
        selected = null;
        pending = [];
        const key = ChessGame.key(state);
        repetitions.set(key, (repetitions.get(key) || 0) + 1);
        moves = ChessGame.legal(state);
        end = ChessGame.outcome(state, repetitions.get(key), moves);
        if (end === 'mate') notation += '#';
        else if (ChessGame.inCheck(state)) notation += '+';
        if (side === 'w') history.append(document.createElement('li'));
        const item = document.createElement('span');
        item.textContent = notation;
        item.setAttribute('aria-label', `${side === 'w' ? 'Brancas' : 'Pretas'}: ${notation}`);
        history.lastElementChild.append(item);
        document.querySelector('#empty-history').hidden = true;
        history.scrollTop = history.scrollHeight;
    }

    function computerTurn() {
        if (end) { busy = false; render(); return; }
        busy = true;
        render();
        const currentGeneration = generation;
        const depth = Number(difficulty.value);
        const finish = move => {
            if (currentGeneration !== generation) return;
            if (move) play(move);
            busy = false;
            render();
        };
        const fallback = () => {
            timer = setTimeout(() => finish(ChessGame.bestMove(state, depth)), 120);
        };
        try {
            worker = new Worker('js/chess-worker.js');
            worker.onmessage = event => {
                worker.terminate(); worker = null;
                finish(event.data);
            };
            worker.onerror = event => {
                event.preventDefault();
                worker.terminate(); worker = null;
                if (currentGeneration === generation) fallback();
            };
            worker.postMessage({ state, depth });
        } catch {
            fallback();
        }
    }

    function chooseSquare(square) {
        if (busy || end || pending.length || state.turn !== 'w') return;
        focusSquare = square;
        const candidates = moves.filter(m => m.from === selected && m.to === square);
        if (candidates.length) {
            if (candidates[0].promotion) {
                pending = candidates;
                render();
                promotion.querySelector('button').focus();
            } else {
                play(candidates[0]);
                computerTurn();
            }
            return;
        }
        selected = selected === square ? null : ChessGame.color(state.board[square]) === 'w' ? square : null;
        render();
    }

    board.addEventListener('click', event => {
        const square = event.target.closest('[data-square]');
        if (square) chooseSquare(Number(square.dataset.square));
    });
    board.addEventListener('keydown', event => {
        const square = event.target.closest('[data-square]');
        if (!square) return;
        const index = Number(square.dataset.square), r = Math.floor(index / 8), c = index % 8;
        let next;
        if (event.key === 'ArrowLeft') next = r * 8 + Math.max(0, c - 1);
        if (event.key === 'ArrowRight') next = r * 8 + Math.min(7, c + 1);
        if (event.key === 'ArrowUp') next = Math.max(0, r - 1) * 8 + c;
        if (event.key === 'ArrowDown') next = Math.min(7, r + 1) * 8 + c;
        if (event.key === 'Home') next = r * 8;
        if (event.key === 'End') next = r * 8 + 7;
        if (next !== undefined) {
            event.preventDefault();
            board.children[focusSquare].tabIndex = -1;
            focusSquare = next;
            board.children[next].tabIndex = 0;
            board.children[next].focus();
        }
        if (event.key === 'Escape') { selected = null; render(); }
    });
    promotion.addEventListener('click', event => {
        const choice = event.target.closest('[data-promotion]');
        if (!choice) return;
        const move = pending.find(m => m.promotion === choice.dataset.promotion);
        if (!move) return;
        focusSquare = move.to;
        play(move);
        computerTurn();
        board.children[focusSquare].focus();
    });
    promotion.addEventListener('keydown', event => {
        if (event.key === 'Escape') {
            pending = []; render(); board.children[focusSquare].focus();
        }
    });
    function reset() {
        generation++;
        clearTimeout(timer);
        if (worker) { worker.terminate(); worker = null; }
        state = ChessGame.initial();
        selected = null; last = null; end = null; busy = false; pending = []; focusSquare = 56;
        repetitions = new Map([[ChessGame.key(state), 1]]);
        moves = ChessGame.legal(state);
        history.replaceChildren();
        document.querySelector('#empty-history').hidden = false;
        render();
    }
    document.querySelector('#new-game').addEventListener('click', reset);
    reset();
})();
