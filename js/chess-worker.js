importScripts("chess-engine.js");

self.onmessage = function (evento) {
    const jogada = ChessGame.bestMove(evento.data.state, evento.data.depth);
    self.postMessage(jogada);
};
