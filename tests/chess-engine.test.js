(() => {
    function assert(condition, message) { if (!condition) throw new Error(message); }
    function fixture(fen) {
        const [placement, turn, rights, ep, halfmove] = fen.split(' ');
        const board = [];
        for (const char of placement.replace(/\//g, '')) {
            if (/\d/.test(char)) board.push(...Array(Number(char)).fill(null));
            else board.push(char);
        }
        return { board, turn, rights: rights === '-' ? '' : rights, ep: ep === '-' ? -1 : square(ep), halfmove: Number(halfmove || 0) };
    }
    function square(name) { return (8 - Number(name[1])) * 8 + 'abcdefgh'.indexOf(name[0]); }
    function find(state, from, to, promotion) { return ChessGame.legal(state).find(m => m.from === square(from) && m.to === square(to) && (!promotion || m.promotion === promotion)); }
    function perft(state, depth) { return depth === 0 ? 1 : ChessGame.legal(state).reduce((sum, m) => sum + perft(ChessGame.apply(state, m), depth - 1), 0); }
    const initial = ChessGame.initial();
    for (const [depth, expected] of [[1,20],[2,400],[3,8902]]) assert(perft(initial, depth) === expected, `Posição inicial, profundidade ${depth}`);
    const castlePosition = fixture('r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1');
    assert(perft(castlePosition, 1) === 48, 'Posição com roques: 48 lances');
    assert(perft(castlePosition, 2) === 2039, 'Posição com roques: 2039 posições');
    let state = initial;
    for (const [from,to] of [['f2','f3'],['e7','e5'],['g2','g4'],['d8','h4']]) state = ChessGame.apply(state, find(state,from,to));
    assert(ChessGame.outcome(state) === 'mate', 'Mate do louco');
    assert(ChessGame.outcome(fixture('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1')) === 'stalemate', 'Afogamento');
    state = fixture('4r1k1/8/8/8/8/8/4R3/4K3 w - - 0 1');
    assert(!find(state,'e2','d2'), 'Cravada contra torre');
    state = fixture('4k3/8/8/8/8/8/8/R3K2R w KQ - 0 1');
    const shortCastle = find(state,'e1','g1');
    assert(shortCastle && find(state,'e1','c1'), 'Ambos os roques permitidos');
    const castled = ChessGame.apply(state,shortCastle);
    assert(castled.board[square('f1')]==='R' && !castled.board[square('h1')] && !castled.rights, 'Roque move torre e remove direitos');
    assert(!find(fixture('4kr2/8/8/8/8/8/8/4K2R w K - 0 1'),'e1','g1'), 'Roque não atravessa casa atacada');
    state = fixture('4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1');
    const ep = find(state,'e5','d6');
    assert(ep && ep.enPassant && !ChessGame.apply(state,ep).board[square('d5')], 'En passant remove peão capturado');
    assert(!find(fixture('k3r3/8/8/3pP3/8/8/8/4K3 w - d6 0 1'),'e5','d6'), 'En passant não pode expor rei');
    state = fixture('7k/P7/8/8/8/8/8/7K w - - 0 1');
    assert(ChessGame.legal(state).filter(m=>m.from===square('a7')).length === 4, 'Quatro promoções');
    assert(ChessGame.apply(state,find(state,'a7','a8','n')).board[0]==='N', 'Subpromoção para cavalo');
    assert(ChessGame.outcome(fixture('7k/8/8/8/8/8/8/K7 w - - 0 1')) === 'material', 'Empate por material');
    assert(ChessGame.outcome({...initial,halfmove:100}) === 'fifty', 'Regra de 50 lances');
    assert(ChessGame.outcome(initial,3) === 'repetition', 'Repetição tripla');
    state = initial;
    for (let cycle=0;cycle<2;cycle++) for (const [from,to] of [['g1','f3'],['g8','f6'],['f3','g1'],['f6','g8']]) state=ChessGame.apply(state,find(state,from,to));
    assert(ChessGame.key(state)===ChessGame.key(initial), 'Chave reconhece posição repetida');
    state = fixture('4k3/8/8/8/8/8/4q3/4R1K1 w - - 0 1');
    const best = ChessGame.bestMove(state,2);
    assert(best && best.from===square('e1') && best.to===square('e2'), 'Computador captura dama desprotegida');
    assert(ChessGame.legal(initial).some(m => JSON.stringify(m)===JSON.stringify(ChessGame.bestMove(initial,2))), 'Computador retorna lance legal');
    assert(initial.board[52]==='P' && initial.turn==='w', 'Busca não modifica posição original');
    print('Regras, perft (20/400/8902 e 48/2039), finais e adversário: OK.');
})();
