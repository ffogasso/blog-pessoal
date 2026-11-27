function criarJogoDeXadrez() {

    function color(piece) {
        if (piece) {
            if (piece === piece.toUpperCase()) {
                return "w";
            }
            return "b";
        }
        return null;
    }

    function other(side) {
        if (side === "w") {
            return "b";
        }
        return "w";
    }

    function row(square) {
        return Math.floor(square / 8);
    }

    function col(square) {
        return square % 8;
    }

    function inside(r, c) {
        return r >= 0 && r < 8 && c >= 0 && c < 8;
    }

    function name(square) {
        return "abcdefgh"[col(square)] + (8 - row(square));
    }
    const values = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };

    function initial() {
        const board = [];
        const pieces = "rnbqkbnrpppppppp................................PPPPPPPPRNBQKBNR";
        for (let i = 0; i < pieces.length; i++) {
            if (pieces[i] === ".") {
                board.push(null);
            } else {
                board.push(pieces[i]);
            }
        }
        return { board: board, turn: "w", rights: "KQkq", ep: -1, halfmove: 0 };
    }

    function pieceFor(side, type) {
        if (side === "w") {
            return type.toUpperCase();
        }
        return type;
    }

    function attacked(state, square, by) {
        const r = row(square);
        const c = col(square);
        const b = state.board;
        let pawnRow = r - 1;
        if (by === "w") {
            pawnRow = r + 1;
        }
        const casas1 = [-1, 1];
        for (let indice2 = 0; indice2 < casas1.length; indice2++) {
            const dc = casas1[indice2];
            if (inside(pawnRow, c + dc) && b[pawnRow * 8 + c + dc] === pieceFor(by, "p")) {
                return true;
            }
        }
        const casas2 = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
        for (let indice2 = 0; indice2 < casas2.length; indice2++) {
            const dr = casas2[indice2][0];
            const dc = casas2[indice2][1];
            if (inside(r + dr, c + dc) && b[(r + dr) * 8 + c + dc] === pieceFor(by, "n")) {
                return true;
            }
        }
        const casas3 = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
        for (let indice2 = 0; indice2 < casas3.length; indice2++) {
            const dr = casas3[indice2][0];
            const dc = casas3[indice2][1];
            for (let distance = 1; distance < 8; distance++) {
                const nr = r + dr * distance;
                const nc = c + dc * distance;
                if (!inside(nr, nc)) {
                    break;
                }
                const p = b[nr * 8 + nc];
                if (!p) {
                    continue;
                }
                if (color(p) === by) {
                    const type = p.toLowerCase();
                    const diagonal = dr !== 0 && dc !== 0;
                    if (type === "q" || diagonal && type === "b" || !diagonal && type === "r" || distance === 1 && type === "k") {
                        return true;
                    }
                }
                break;
            }
        }
        return false;
    }

    function inCheck(state, side) {
        if (side === undefined) {
            side = state.turn;
        }
        const king = state.board.indexOf(pieceFor(side, "k"));
        return king < 0 || attacked(state, king, other(side));
    }

    function emptySquares(board, from, offsets) {
        for (let i = 0; i < offsets.length; i++) {
            if (board[from + offsets[i]]) {
                return false;
            }
        }
        return true;
    }

    function pseudo(state) {
        const moves = [];
        const b = state.board;
        const side = state.turn;

        function add(from, to, extra) {
            if (extra === undefined) {
                extra = {  };
            }
            if (b[to] && (color(b[to]) === side || b[to].toLowerCase() === "k")) {
                return;
            }
            if (b[from].toLowerCase() === "p" && (row(to) === 0 || row(to) === 7)) {
                const casas4 = ["q", "r", "b", "n"];
                for (let indice4 = 0; indice4 < casas4.length; indice4++) {
                    const promotion = casas4[indice4];
                    moves.push({ from: from, to: to, enPassant: extra.enPassant, castle: extra.castle, promotion: promotion });
                }
            } else {
                moves.push({ from: from, to: to, enPassant: extra.enPassant, castle: extra.castle });
            }
        }
        for (let from = 0; from < 64; from++) {
            if (color(b[from]) !== side) {
                continue;
            }
            const type = b[from].toLowerCase();
            const r = row(from);
            const c = col(from);
            if (type === "p") {
                let direction;
                if (side === "w") {
                    direction = -1;
                } else {
                    direction = 1;
                }
                const nr = r + direction;
                if (inside(nr, c) && !b[nr * 8 + c]) {
                    add(from, nr * 8 + c);
                    let startRow = 1;
                    if (side === "w") {
                        startRow = 6;
                    }
                    if (r === startRow && !b[(r + 2 * direction) * 8 + c]) {
                        add(from, (r + 2 * direction) * 8 + c);
                    }
                }
                const casas5 = [-1, 1];
                for (let indice4 = 0; indice4 < casas5.length; indice4++) {
                    const dc = casas5[indice4];
                    if (!inside(nr, c + dc)) {
                        continue;
                    }
                    const to = nr * 8 + c + dc;
                    if (b[to] && color(b[to]) !== side) {
                        add(from, to);
                    } else {
                        if (to === state.ep && b[r * 8 + c + dc] === pieceFor(other(side), "p")) {
                            add(from, to, { enPassant: true });
                        }
                    }
                }
            } else {
                let directions;
                if (type === "n") {
                    directions = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
                } else {
                    if (type === "b") {
                        directions = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
                    } else {
                        if (type === "r") {
                            directions = [[-1, 0], [1, 0], [0, -1], [0, 1]];
                        } else {
                            directions = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
                        }
                    }
                }
                const casas6 = directions;
                for (let indice4 = 0; indice4 < casas6.length; indice4++) {
                    const dr = casas6[indice4][0];
                    const dc = casas6[indice4][1];
                    let limit = 7;
                    if (type === "n" || type === "k") {
                        limit = 1;
                    }
                    for (let distance = 1; distance <= limit; distance++) {
                        const nr = r + dr * distance;
                        const nc = c + dc * distance;
                        if (!inside(nr, nc)) {
                            break;
                        }
                        const to = nr * 8 + nc;
                        add(from, to);
                        if (b[to]) {
                            break;
                        }
                    }
                }
                let kingStart = 4;
                if (side === "w") {
                    kingStart = 60;
                }
                if (type === "k" && from === kingStart && !inCheck(state)) {
                    const casas7 = [true, false];
                    for (let indice5 = 0; indice5 < casas7.length; indice5++) {
                        const short = casas7[indice5];
                        let right;
                        if (side === "w") {
                            if (short) {
                                right = "K";
                            } else {
                                right = "Q";
                            }
                        } else {
                            if (short) {
                                right = "k";
                            } else {
                                right = "q";
                            }
                        }
                        let rook = from - 4;
                        if (short) {
                            rook = from + 3;
                        }
                        let step;
                        if (short) {
                            step = 1;
                        } else {
                            step = -1;
                        }
                        let empty;
                        if (short) {
                            empty = [1, 2];
                        } else {
                            empty = [-1, -2, -3];
                        }
                        if (state.rights.includes(right) && b[rook] === pieceFor(side, "r") && emptySquares(b, from, empty) && !attacked(state, from + step, other(side)) && !attacked(state, from + 2 * step, other(side))) {
                            let castle = "long";
                            if (short) {
                                castle = "short";
                            }
                            add(from, from + 2 * step, { castle: castle });
                        }
                    }
                }
            }
        }
        return moves;
    }

    function apply(state, move) {
        const next = { board: state.board.slice(), turn: other(state.turn), rights: state.rights, ep: -1, halfmove: state.halfmove };
        const piece = state.board[move.from];
        const captured = state.board[move.to];
        next.board[move.from] = null;
        if (move.promotion) {
            if (state.turn === "w") {
                next.board[move.to] = move.promotion.toUpperCase();
            } else {
                next.board[move.to] = move.promotion;
            }
        } else {
            next.board[move.to] = piece;
        }
        if (move.enPassant) {
            let capturedSquare = move.to - 8;
            if (state.turn === "w") {
                capturedSquare = move.to + 8;
            }
            next.board[capturedSquare] = null;
        }
        if (move.castle) {
            let rookFrom = move.from - 4;
            let rookTo = move.from - 1;
            if (move.castle === "short") {
                rookFrom = move.from + 3;
                rookTo = move.from + 1;
            }
            next.board[rookTo] = next.board[rookFrom];
            next.board[rookFrom] = null;
        }
        if (piece === "K") {
            next.rights = next.rights.replace("K", "").replace("Q", "");
        }
        if (piece === "k") {
            next.rights = next.rights.replace("k", "").replace("q", "");
        }
        const casas8 = [[0, "q"], [7, "k"], [56, "Q"], [63, "K"]];
        for (let indice2 = 0; indice2 < casas8.length; indice2++) {
            const square = casas8[indice2][0];
            const right = casas8[indice2][1];
            if (move.from === square || move.to === square) {
                next.rights = next.rights.replace(right, "");
            }
        }
        if (piece.toLowerCase() === "p" && Math.abs(move.to - move.from) === 16) {
            next.ep = (move.to + move.from) / 2;
        }
        if (piece.toLowerCase() === "p" || captured || move.enPassant) {
            next.halfmove = 0;
        } else {
            next.halfmove = state.halfmove + 1;
        }
        return next;
    }

    function legal(state) {
        const candidates = pseudo(state);
        const moves = [];
        for (let i = 0; i < candidates.length; i++) {
            const next = apply(state, candidates[i]);
            if (!inCheck(next, state.turn)) {
                moves.push(candidates[i]);
            }
        }
        return moves;
    }

    function insufficient(state) {
        let count = 0;
        let onlyBishops = true;
        let bishopColor = -1;
        let sameColor = true;
        for (let i = 0; i < 64; i++) {
            const piece = state.board[i];
            if (!piece || piece.toLowerCase() === "k") {
                continue;
            }
            const type = piece.toLowerCase();
            if (type !== "b" && type !== "n") {
                return false;
            }
            count++;
            if (type !== "b") {
                onlyBishops = false;
            }
            const squareColor = (row(i) + col(i)) % 2;
            if (bishopColor === -1) {
                bishopColor = squareColor;
            }
            if (bishopColor !== squareColor) {
                sameColor = false;
            }
        }
        return count <= 1 || onlyBishops && sameColor;
    }

    function key(state) {
        let ep = -1;
        const moves = legal(state);
        for (let i = 0; i < moves.length; i++) {
            if (moves[i].enPassant) {
                ep = state.ep;
            }
        }
        let boardText = "";
        for (let i = 0; i < 64; i++) {
            if (state.board[i]) {
                boardText += state.board[i];
            } else {
                boardText += ".";
            }
        }
        return boardText + state.turn + state.rights + ep;
    }

    function outcome(state, repetitions, moves) {
        if (repetitions === undefined) {
            repetitions = 1;
        }
        if (moves === undefined) {
            moves = legal(state);
        }
        if (!moves.length) {
            if (inCheck(state)) {
                return "mate";
            }
            return "stalemate";
        }
        if (insufficient(state)) {
            return "material";
        }
        if (state.halfmove >= 100) {
            return "fifty";
        }
        if (repetitions >= 3) {
            return "repetition";
        }
        return null;
    }

    function evaluate(state) {
        let score = 0;
        for (let i = 0; i < 64; i++) {
            const piece = state.board[i];
            if (!piece) {
                continue;
            }
            let value = values[piece.toLowerCase()];
            if (color(piece) === state.turn) {
                score += value;
            } else {
                score -= value;
            }
        }
        return score;
    }

    function search(state, depth) {
        const moves = legal(state);
        if (moves.length === 0) {
            if (inCheck(state)) {
                return -100000 - depth;
            }
            return 0;
        }
        if (state.halfmove >= 100 || insufficient(state)) {
            return 0;
        }
        if (depth === 0) {
            return evaluate(state);
        }
        let bestScore = -Infinity;
        for (let i = 0; i < moves.length; i++) {
            const next = apply(state, moves[i]);
            const score = -search(next, depth - 1);
            if (score > bestScore) {
                bestScore = score;
            }
        }
        return bestScore;
    }

    function bestMove(state, depth) {
        if (depth === undefined) {
            depth = 2;
        }
        const moves = legal(state);
        let best = null;
        let bestScore = -Infinity;
        for (let i = 0; i < moves.length; i++) {
            const next = apply(state, moves[i]);
            const score = -search(next, depth - 1);
            if (score > bestScore) {
                bestScore = score;
                best = moves[i];
            }
        }
        return best;
    }
    return { initial: initial, color: color, name: name, attacked: attacked, inCheck: inCheck, legal: legal, apply: apply, key: key, outcome: outcome, bestMove: bestMove };
}
const ChessGame = criarJogoDeXadrez();
