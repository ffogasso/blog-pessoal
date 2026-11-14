const ChessGame = (() => {
    const color = piece => piece ? (piece === piece.toUpperCase() ? 'w' : 'b') : null;
    const other = side => side === 'w' ? 'b' : 'w';
    const row = square => Math.floor(square / 8);
    const col = square => square % 8;
    const inside = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;
    const name = square => 'abcdefgh'[col(square)] + (8 - row(square));
    const values = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };

    function initial() {
        return { board: [...'rnbqkbnrpppppppp................................PPPPPPPPRNBQKBNR'].map(p => p === '.' ? null : p), turn: 'w', rights: 'KQkq', ep: -1, halfmove: 0 };
    }

    function attacked(state, square, by) {
        const r = row(square), c = col(square), b = state.board;
        const pawnRow = r + (by === 'w' ? 1 : -1);
        for (const dc of [-1, 1]) {
            if (inside(pawnRow, c + dc) && b[pawnRow * 8 + c + dc] === (by === 'w' ? 'P' : 'p')) return true;
        }
        for (const [dr, dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]) {
            if (inside(r + dr, c + dc) && b[(r + dr) * 8 + c + dc] === (by === 'w' ? 'N' : 'n')) return true;
        }
        for (const [dr, dc] of [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]]) {
            for (let distance = 1; distance < 8; distance++) {
                const nr = r + dr * distance, nc = c + dc * distance;
                if (!inside(nr, nc)) break;
                const p = b[nr * 8 + nc];
                if (!p) continue;
                if (color(p) === by) {
                    const type = p.toLowerCase();
                    if (type === 'q' || (dr && dc ? type === 'b' : type === 'r') || (distance === 1 && type === 'k')) return true;
                }
                break;
            }
        }
        return false;
    }

    function inCheck(state, side = state.turn) {
        const king = state.board.indexOf(side === 'w' ? 'K' : 'k');
        return king < 0 || attacked(state, king, other(side));
    }

    function pseudo(state) {
        const moves = [], b = state.board, side = state.turn;
        function add(from, to, extra = {}) {
            if (b[to] && (color(b[to]) === side || b[to].toLowerCase() === 'k')) return;
            if (b[from].toLowerCase() === 'p' && (row(to) === 0 || row(to) === 7)) {
                for (const promotion of ['q', 'r', 'b', 'n']) moves.push({ from, to, ...extra, promotion });
            } else moves.push({ from, to, ...extra });
        }
        for (let from = 0; from < 64; from++) {
            if (color(b[from]) !== side) continue;
            const type = b[from].toLowerCase(), r = row(from), c = col(from);
            if (type === 'p') {
                const direction = side === 'w' ? -1 : 1, nr = r + direction;
                if (inside(nr, c) && !b[nr * 8 + c]) {
                    add(from, nr * 8 + c);
                    if (r === (side === 'w' ? 6 : 1) && !b[(r + 2 * direction) * 8 + c]) add(from, (r + 2 * direction) * 8 + c);
                }
                for (const dc of [-1, 1]) {
                    if (!inside(nr, c + dc)) continue;
                    const to = nr * 8 + c + dc;
                    if (b[to] && color(b[to]) !== side) add(from, to);
                    else if (to === state.ep && b[r * 8 + c + dc] === (side === 'w' ? 'p' : 'P')) add(from, to, { enPassant: true });
                }
            } else {
                const directions = type === 'n' ? [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]] :
                    type === 'b' ? [[-1,-1],[-1,1],[1,-1],[1,1]] :
                    type === 'r' ? [[-1,0],[1,0],[0,-1],[0,1]] : [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
                for (const [dr, dc] of directions) {
                    for (let distance = 1; distance <= (type === 'n' || type === 'k' ? 1 : 7); distance++) {
                        const nr = r + dr * distance, nc = c + dc * distance;
                        if (!inside(nr, nc)) break;
                        const to = nr * 8 + nc;
                        add(from, to);
                        if (b[to]) break;
                    }
                }
                if (type === 'k' && from === (side === 'w' ? 60 : 4) && !inCheck(state)) {
                    for (const short of [true, false]) {
                        const right = side === 'w' ? (short ? 'K' : 'Q') : (short ? 'k' : 'q');
                        const rook = from + (short ? 3 : -4), step = short ? 1 : -1;
                        const empty = short ? [1,2] : [-1,-2,-3];
                        if (state.rights.includes(right) && b[rook] === (side === 'w' ? 'R' : 'r') &&
                            empty.every(offset => !b[from + offset]) &&
                            !attacked(state, from + step, other(side)) && !attacked(state, from + 2 * step, other(side))) {
                            add(from, from + 2 * step, { castle: short ? 'short' : 'long' });
                        }
                    }
                }
            }
        }
        return moves;
    }

    function apply(state, move) {
        const next = { ...state, board: state.board.slice(), turn: other(state.turn), ep: -1 };
        const piece = state.board[move.from], captured = state.board[move.to];
        next.board[move.from] = null;
        next.board[move.to] = move.promotion ? (state.turn === 'w' ? move.promotion.toUpperCase() : move.promotion) : piece;
        if (move.enPassant) next.board[move.to + (state.turn === 'w' ? 8 : -8)] = null;
        if (move.castle) {
            const rookFrom = move.from + (move.castle === 'short' ? 3 : -4);
            const rookTo = move.from + (move.castle === 'short' ? 1 : -1);
            next.board[rookTo] = next.board[rookFrom]; next.board[rookFrom] = null;
        }
        if (piece === 'K') next.rights = next.rights.replace(/[KQ]/g, '');
        if (piece === 'k') next.rights = next.rights.replace(/[kq]/g, '');
        for (const [square, right] of [[0,'q'],[7,'k'],[56,'Q'],[63,'K']]) {
            if (move.from === square || move.to === square) next.rights = next.rights.replace(right, '');
        }
        if (piece.toLowerCase() === 'p' && Math.abs(move.to - move.from) === 16) next.ep = (move.to + move.from) / 2;
        next.halfmove = piece.toLowerCase() === 'p' || captured || move.enPassant ? 0 : state.halfmove + 1;
        return next;
    }

    function legal(state) { return pseudo(state).filter(move => !inCheck(apply(state, move), state.turn)); }
    function insufficient(state) {
        const pieces = state.board.map((p, i) => ({ p, i })).filter(({p}) => p && p.toLowerCase() !== 'k');
        if (!pieces.length) return true;
        if (pieces.some(({p}) => !'bn'.includes(p.toLowerCase()))) return false;
        if (pieces.length === 1) return true;
        return pieces.every(({p}) => p.toLowerCase() === 'b') && pieces.every(({i}) => (row(i) + col(i)) % 2 === (row(pieces[0].i) + col(pieces[0].i)) % 2);
    }
    function key(state) {
        const ep = state.ep >= 0 && legal(state).some(m => m.enPassant) ? state.ep : -1;
        return state.board.map(p => p || '.').join('') + state.turn + state.rights + ep;
    }
    function outcome(state, repetitions = 1, moves = legal(state)) {
        if (!moves.length) return inCheck(state) ? 'mate' : 'stalemate';
        if (insufficient(state)) return 'material';
        if (state.halfmove >= 100) return 'fifty';
        if (repetitions >= 3) return 'repetition';
        return null;
    }
    function evaluate(state) {
        let score = 0;
        state.board.forEach((p, i) => {
            if (!p) return;
            const type = p.toLowerCase();
            const center = 7 - Math.abs(3.5 - row(i)) - Math.abs(3.5 - col(i));
            const advance = color(p) === 'w' ? 6 - row(i) : row(i) - 1;
            const bonus = type === 'p' ? advance * 8 + center * 2 : 'nb'.includes(type) ? center * 10 : 0;
            score += (values[type] + bonus) * (color(p) === state.turn ? 1 : -1);
        });
        return score;
    }
    function ordered(state, moves) {
        const priority = m => (m.promotion ? 1000 : 0) + (state.board[m.to] ? values[state.board[m.to].toLowerCase()] * 10 - values[state.board[m.from].toLowerCase()] : 0) + (m.enPassant ? 900 : 0);
        return moves.slice().sort((a, b) => priority(b) - priority(a));
    }
    function bestMove(state, depth = 2) {
        function search(position, remaining, alpha, beta, ply) {
            const moves = legal(position);
            if (!moves.length) return inCheck(position) ? -100000 + ply : 0;
            if (position.halfmove >= 100 || insufficient(position)) return 0;
            if (!remaining) return evaluate(position);
            for (const move of ordered(position, moves)) {
                const score = -search(apply(position, move), remaining - 1, -beta, -alpha, ply + 1);
                alpha = Math.max(alpha, score);
                if (alpha >= beta) break;
            }
            return alpha;
        }
        let best = null, score = -Infinity;
        for (const move of ordered(state, legal(state))) {
            const value = -search(apply(state, move), depth - 1, -Infinity, -score, 1);
            if (value > score) { score = value; best = move; }
        }
        return best;
    }
    return { initial, color, name, attacked, inCheck, legal, apply, key, outcome, bestMove };
})();
