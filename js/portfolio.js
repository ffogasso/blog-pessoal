const listaProjetos = document.getElementById('repositories');
const avisoProjetos = document.getElementById('status');
const botaoTentar = document.getElementById('retry');

function criarProjeto(projeto) {
    const cartao = document.createElement('article');
    cartao.className = 'project';

    const titulo = document.createElement('h3');
    const link = document.createElement('a');
    link.href = 'https://github.com/ffogasso/' + encodeURIComponent(projeto.name);
    link.textContent = projeto.name;
    titulo.appendChild(link);

    const descricao = document.createElement('p');
    if (projeto.description) {
        descricao.textContent = projeto.description;
    } else {
        descricao.textContent = 'Explore o código e os arquivos deste projeto no GitHub.';
    }

    let linguagem = 'Linguagem não informada';
    if (projeto.language) {
        linguagem = projeto.language;
    }

    const data = new Date(projeto.updated_at).toLocaleDateString('pt-BR');
    const detalhes = document.createElement('p');
    detalhes.className = 'meta';
    detalhes.textContent = linguagem + ' · Atualizado em ' + data;
    if (projeto.archived) {
        detalhes.textContent += ' · Arquivado';
    }

    cartao.appendChild(titulo);
    cartao.appendChild(descricao);
    cartao.appendChild(detalhes);
    return cartao;
}

async function carregarProjetos() {
    avisoProjetos.textContent = 'Carregando os projetos…';
    botaoTentar.hidden = true;
    listaProjetos.replaceChildren();
    const projetos = [];
    let numeroPagina = 1;
    let temMaisPaginas = true;

    try {
        while (temMaisPaginas) {
            const endereco = 'https://api.github.com/users/ffogasso/repos?type=owner&sort=updated&per_page=100&page=' + numeroPagina;
            const resposta = await fetch(endereco, { signal: AbortSignal.timeout(15000) });
            if (!resposta.ok) {
                throw new Error('Não foi possível consultar o GitHub.');
            }

            const dados = await resposta.json();
            if (!Array.isArray(dados)) {
                throw new Error('A resposta do GitHub não é uma lista.');
            }

            for (let i = 0; i < dados.length; i++) {
                if (!dados[i].fork) {
                    projetos.push(dados[i]);
                }
            }

            if (dados.length < 100) {
                temMaisPaginas = false;
            }
            numeroPagina++;
        }

        for (let i = 0; i < projetos.length; i++) {
            const cartao = criarProjeto(projetos[i]);
            listaProjetos.appendChild(cartao);
        }

        if (projetos.length === 0) {
            avisoProjetos.textContent = 'Nenhum repositório próprio público disponível no momento.';
        } else if (projetos.length === 1) {
            avisoProjetos.textContent = '1 projeto disponível.';
        } else {
            avisoProjetos.textContent = projetos.length + ' projetos disponíveis.';
        }
    } catch {
        avisoProjetos.textContent = 'Não foi possível carregar os projetos agora. Você pode visitar meu GitHub pelo link acima ou tentar novamente.';
        botaoTentar.hidden = false;
    }
}

botaoTentar.addEventListener('click', carregarProjetos);
carregarProjetos();
