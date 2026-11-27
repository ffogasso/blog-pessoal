function iniciarXadrez() {
    const board = document.querySelector("#board");
    const status = document.querySelector("#game-status");
    const history = document.querySelector("#move-history");
    const promotion = document.querySelector("#promotion");
    const difficulty = document.querySelector("#difficulty");
    const glyphs = { K: "♚", Q: "♛", R: "♜", B: "♝", N: "♞", P: "♟", k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" };
    const labels = { k: "rei", q: "dama", r: "torre", b: "bispo", n: "cavalo", p: "peão" };
    const initials = { k: "R", q: "D", r: "T", b: "B", n: "C", p: "" };
    let state;
    let selected = null;
    let moves = [];
    let last = null;
    let end = null;
    let busy = false;
    let repetitions = {  };
    let pending = [];
    let timer = null;
    let worker = null;
    let generation = 0;
    let focusSquare = 56;

    function render(message) {
        let focused;
        if (board.contains(document.activeElement)) {
            focused = Number(document.activeElement.dataset.square);
        } else {
            focused = null;
        }
        board.replaceChildren();
        const destinations = [];
        for (let i = 0; i < moves.length; i++) {
            if (moves[i].from === selected) {
                destinations.push(moves[i].to);
            }
        }
        let checkedKing;
        if (ChessGame.inCheck(state)) {
            let king = "k";
            if (state.turn === "w") {
                king = "K";
            }
            checkedKing = state.board.indexOf(king);
        } else {
            checkedKing = -1;
        }
        for (let square = 0; square < 64; square++) {
            const piece = state.board[square];
            const button = document.createElement("button");
            button.type = "button";
            button.className = "chess-square light";
            if ((Math.floor(square / 8) + square % 8) % 2 === 1) {
                button.className = "chess-square dark";
            }
            button.dataset.square = square;
            if (square === focusSquare) {
                button.tabIndex = 0;
            } else {
                button.tabIndex = -1;
            }
            const selectedHere = square === selected;
            const legalHere = destinations.includes(square);
            button.classList.toggle("selected", selectedHere);
            button.classList.toggle("legal", legalHere);
            button.classList.toggle("has-piece", Boolean(piece));
            button.classList.toggle("last-move", Boolean(last && (last.from === square || last.to === square)));
            button.classList.toggle("in-check", square === checkedKing);
            button.setAttribute("aria-pressed", String(selectedHere));
            button.setAttribute("aria-disabled", String(busy || Boolean(end) || pending.length > 0));
            let description = "vazia";
            let pieceColor = "preto";
            if (ChessGame.color(piece) === "w") {
                pieceColor = "branco";
            }
            if (piece) {
                description = labels[piece.toLowerCase()] + " " + pieceColor;
            }
            let label = ChessGame.name(square) + ", " + description;
            if (legalHere) {
                label += ", destino possível";
            }
            if (square === checkedKing) {
                label += ", em xeque";
            }
            button.setAttribute("aria-label", label);
            if (piece) {
                const symbol = document.createElement("span");
                symbol.className = "chess-piece black-piece";
                if (ChessGame.color(piece) === "w") {
                    symbol.className = "chess-piece white-piece";
                }
                symbol.textContent = glyphs[piece];
                symbol.setAttribute("aria-hidden", "true");
                button.append(symbol);
            }
            if (square % 8 === 0 || square >= 56) {
                const coordinate = document.createElement("span");
                coordinate.className = "square-coordinate";
                coordinate.textContent = "";
                if (square % 8 === 0) {
                    coordinate.textContent += 8 - Math.floor(square / 8);
                }
                if (square >= 56) {
                    coordinate.textContent += "abcdefgh"[square % 8];
                }
                coordinate.setAttribute("aria-hidden", "true");
                button.append(coordinate);
            }
            board.append(button);
        }
        if (focused !== null) {
            board.children[focused].focus();
        }
        const endings = { mate: "Xeque-mate! O computador venceu.", stalemate: "Empate por afogamento: não há lance legal e o rei não está em xeque.", material: "Empate por material insuficiente.", fifty: "Empate pela regra dos 50 lances.", repetition: "Empate por repetição de posição." };
        if (state.turn === "b") {
            endings.mate = "Xeque-mate! Você venceu.";
        }
        let text = "Sua vez: jogue com as brancas.";
        if (ChessGame.inCheck(state)) {
            text = "Seu rei está em xeque! " + text;
        }
        if (pending.length > 0) {
            text = "Escolha a peça para promover seu peão.";
        }
        if (busy) {
            text = "O computador está pensando…";
        }
        if (end) {
            text = endings[end];
        }
        if (message) {
            text = message;
        }
        status.textContent = text;
        board.setAttribute("aria-busy", String(busy));
        promotion.hidden = pending.length === 0;
    }

    function play(move) {
        let notation = initials[state.board[move.from].toLowerCase()] + ChessGame.name(move.from);
        if (state.board[move.to] || move.enPassant) {
            notation += "×";
        } else {
            notation += "–";
        }
        notation += ChessGame.name(move.to);
        if (move.promotion) {
            notation += "=" + initials[move.promotion];
        }
        if (move.castle === "short") {
            notation = "O-O";
        }
        if (move.castle === "long") {
            notation = "O-O-O";
        }
        const side = state.turn;
        state = ChessGame.apply(state, move);
        last = move;
        selected = null;
        pending = [];
        const key = ChessGame.key(state);
        if (!repetitions[key]) {
            repetitions[key] = 0;
        }
        repetitions[key]++;
        moves = ChessGame.legal(state);
        end = ChessGame.outcome(state, repetitions[key], moves);
        if (end === "mate") {
            notation += "#";
        } else {
            if (ChessGame.inCheck(state)) {
                notation += "+";
            }
        }
        if (side === "w") {
            history.append(document.createElement("li"));
        }
        const item = document.createElement("span");
        item.textContent = notation;
        let sideLabel = "Pretas";
        if (side === "w") {
            sideLabel = "Brancas";
        }
        item.setAttribute("aria-label", sideLabel + ": " + notation);
        history.lastElementChild.append(item);
        document.querySelector("#empty-history").hidden = true;
        history.scrollTop = history.scrollHeight;
    }

    function computerTurn() {
        if (end) {
            busy = false;
            render();
            return;
        }
        busy = true;
        render();
        const currentGeneration = generation;
        const depth = Number(difficulty.value);

        function finish(move) {
            if (currentGeneration !== generation) {
                return;
            }
            if (move) {
                play(move);
            }
            busy = false;
            render();
        }

        function fallback() {
            timer = setTimeout(function () {
                return finish(ChessGame.bestMove(state, depth));
            }, 120);
        }
        try {
            worker = new Worker("js/chess-worker.js");
            worker.onmessage = function (event) {
                worker.terminate();
                worker = null;
                finish(event.data);
            };
            worker.onerror = function (event) {
                event.preventDefault();
                worker.terminate();
                worker = null;
                if (currentGeneration === generation) {
                    fallback();
                }
            };
            worker.postMessage({ state: state, depth: depth });
        } catch {
            fallback();
        }
    }

    function chooseSquare(square) {
        if (busy || end || pending.length || state.turn !== "w") {
            return;
        }
        focusSquare = square;
        const candidates = [];
        for (let i = 0; i < moves.length; i++) {
            if (moves[i].from === selected && moves[i].to === square) {
                candidates.push(moves[i]);
            }
        }
        if (candidates.length) {
            if (candidates[0].promotion) {
                pending = candidates;
                render();
                promotion.querySelector("button").focus();
            } else {
                play(candidates[0]);
                computerTurn();
            }
            return;
        }
        if (selected === square) {
            selected = null;
        } else {
            if (ChessGame.color(state.board[square]) === "w") {
                selected = square;
            } else {
                selected = null;
            }
        }
        render();
    }
    board.addEventListener("click", function (event) {
        const square = event.target.closest("[data-square]");
        if (square) {
            chooseSquare(Number(square.dataset.square));
        }
    });
    board.addEventListener("keydown", function (event) {
        const square = event.target.closest("[data-square]");
        if (!square) {
            return;
        }
        const index = Number(square.dataset.square);
        const r = Math.floor(index / 8);
        const c = index % 8;
        let next;
        if (event.key === "ArrowLeft") {
            next = r * 8 + Math.max(0, c - 1);
        }
        if (event.key === "ArrowRight") {
            next = r * 8 + Math.min(7, c + 1);
        }
        if (event.key === "ArrowUp") {
            next = Math.max(0, r - 1) * 8 + c;
        }
        if (event.key === "ArrowDown") {
            next = Math.min(7, r + 1) * 8 + c;
        }
        if (event.key === "Home") {
            next = r * 8;
        }
        if (event.key === "End") {
            next = r * 8 + 7;
        }
        if (next !== undefined) {
            event.preventDefault();
            board.children[focusSquare].tabIndex = -1;
            focusSquare = next;
            board.children[next].tabIndex = 0;
            board.children[next].focus();
        }
        if (event.key === "Escape") {
            selected = null;
            render();
        }
    });
    promotion.addEventListener("click", function (event) {
        const choice = event.target.closest("[data-promotion]");
        if (!choice) {
            return;
        }
        let move = null;
        for (let i = 0; i < pending.length; i++) {
            if (pending[i].promotion === choice.dataset.promotion) {
                move = pending[i];
            }
        }
        if (!move) {
            return;
        }
        focusSquare = move.to;
        play(move);
        computerTurn();
        board.children[focusSquare].focus();
    });
    promotion.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            pending = [];
            render();
            board.children[focusSquare].focus();
        }
    });

    function reset() {
        generation++;
        clearTimeout(timer);
        if (worker) {
            worker.terminate();
            worker = null;
        }
        state = ChessGame.initial();
        selected = null;
        last = null;
        end = null;
        busy = false;
        pending = [];
        focusSquare = 56;
        repetitions = {  };
        repetitions[ChessGame.key(state)] = 1;
        moves = ChessGame.legal(state);
        history.replaceChildren();
        document.querySelector("#empty-history").hidden = false;
        render();
    }
    document.querySelector("#new-game").addEventListener("click", reset);
    reset();
}
document.addEventListener("DOMContentLoaded", iniciarXadrez);
