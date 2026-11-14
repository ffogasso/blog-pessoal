importScripts('chess-engine.js');
self.onmessage = event => {
    self.postMessage(ChessGame.bestMove(event.data.state, event.data.depth));
};
