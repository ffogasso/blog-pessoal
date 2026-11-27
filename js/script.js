const pagina = document.documentElement;
let tema = "light";
let tamanhoFonte = 100;

function lerPreferencia(chave) {
    try {
        return localStorage.getItem(chave);
    } catch {
        return null;
    }
}

function salvarPreferencia(chave, valor) {
    try {
        localStorage.setItem(chave, String(valor));
        return true;
    } catch {
        return false;
    }
}

function aplicarPreferencias() {
    pagina.classList.toggle("tema-escuro", tema === "dark");
    pagina.dataset.fontSize = String(tamanhoFonte);
}
if (lerPreferencia("blog-theme") === "dark") {
    tema = "dark";
}
const tamanhoSalvo = Number(lerPreferencia("blog-font-size"));
if (tamanhoSalvo >= 90 && tamanhoSalvo <= 130 && tamanhoSalvo % 10 === 0) {
    tamanhoFonte = tamanhoSalvo;
}
aplicarPreferencias();

function atualizarControles() {
    const botaoTema = document.getElementById("theme-toggle");
    const diminuir = document.getElementById("font-decrease");
    const aumentar = document.getElementById("font-increase");
    const fonteAtual = document.getElementById("font-current");

    if (botaoTema) {
        if (tema === "dark") {
            botaoTema.textContent = "Tema: escuro";
            botaoTema.setAttribute("aria-pressed", "true");
            botaoTema.setAttribute("aria-label", "Tema escuro ativo. Ativar tema claro.");
        } else {
            botaoTema.textContent = "Tema: claro";
            botaoTema.setAttribute("aria-pressed", "false");
            botaoTema.setAttribute("aria-label", "Tema claro ativo. Ativar tema escuro.");
        }
    }
    if (diminuir) {
        diminuir.disabled = tamanhoFonte === 90;
    }
    if (aumentar) {
        aumentar.disabled = tamanhoFonte === 130;
    }
    if (fonteAtual) {
        fonteAtual.textContent = "Fonte: " + tamanhoFonte + "%";
    }
}

function mostrarPreferencia(mensagem, foiSalva) {
    if (!foiSalva) {
        mensagem += " O navegador bloqueou o armazenamento; esta preferência vale somente nesta página.";
    }
    const aviso = document.getElementById("preferences-status");
    if (aviso) {
        aviso.textContent = mensagem;
    }
}

function trocarTema() {
    let mensagem;
    if (tema === "light") {
        tema = "dark";
        mensagem = "Tema escuro ativado.";
    } else {
        tema = "light";
        mensagem = "Tema claro ativado.";
    }
    aplicarPreferencias();
    atualizarControles();
    mostrarPreferencia(mensagem, salvarPreferencia("blog-theme", tema));
}

function mudarFonte(quantidade) {
    tamanhoFonte += quantidade;
    if (tamanhoFonte < 90) {
        tamanhoFonte = 90;
    }
    if (tamanhoFonte > 130) {
        tamanhoFonte = 130;
    }
    aplicarPreferencias();
    atualizarControles();
    mostrarPreferencia("Fonte ajustada para " + tamanhoFonte + "%.", salvarPreferencia("blog-font-size", tamanhoFonte));
}

function aumentarFonte() {
    mudarFonte(10);
}

function diminuirFonte() {
    mudarFonte(-10);
}

function restaurarFonte() {
    tamanhoFonte = 100;
    aplicarPreferencias();
    atualizarControles();
    mostrarPreferencia("Fonte restaurada para 100%.", salvarPreferencia("blog-font-size", tamanhoFonte));
}

function validarCampo(campo) {
    const valor = campo.value.trim();
    const aviso = document.getElementById(campo.id + "-error");
    let erro = "";
    if (valor === "") {
        if (campo.id === "nome") {
            erro = "Informe seu nome.";
        } else if (campo.id === "email") {
            erro = "Informe seu e-mail.";
        } else if (campo.id === "assunto") {
            erro = "Informe o assunto.";
        } else if (campo.id === "mensagem") {
            erro = "Escreva sua mensagem.";
        }
    } else if (campo.type === "email") {
        const arroba = valor.indexOf("@");
        const ponto = valor.lastIndexOf(".");
        if (campo.validity.typeMismatch || arroba <= 0 || ponto <= arroba + 1 || ponto === valor.length - 1) {
            erro = "Informe um e-mail válido, como nome@exemplo.com.";
        }
    }
    if (aviso) {
        aviso.textContent = erro;
    }
    if (erro !== "") {
        campo.classList.add("field-invalid");
        campo.setAttribute("aria-invalid", "true");
        return false;
    }
    campo.classList.remove("field-invalid");
    campo.setAttribute("aria-invalid", "false");
    return true;
}

function prepararFormulario() {
    const formulario = document.getElementById("contact-form");
    if (!formulario) {
        return;
    }
    const campos = formulario.querySelectorAll("[required]");
    const resposta = document.getElementById("form-feedback");
    const botao = formulario.querySelector("[type=\"submit\"]");
    if (!resposta || !botao) {
        return;
    }
    formulario.noValidate = true;
    botao.disabled = false;
    botao.textContent = "Validar formulário";
    formulario.addEventListener("submit", function (evento) {
        evento.preventDefault();
        let primeiroErro = null;
        for (let i = 0; i < campos.length; i++) {
            const campoValido = validarCampo(campos[i]);
            if (!campoValido && primeiroErro === null) {
                primeiroErro = campos[i];
            }
        }
        if (primeiroErro !== null) {
            resposta.classList.remove("form-success");
            resposta.textContent = "Revise os campos indicados abaixo. Nenhuma mensagem foi enviada.";
            primeiroErro.focus();
        } else {
            resposta.classList.add("form-success");
            resposta.textContent = "Formulário validado com sucesso. Esta é uma demonstração acadêmica; nenhuma mensagem foi enviada.";
        }
    });
    for (let i = 0; i < campos.length; i++) {
        const campo = campos[i];
        campo.addEventListener("input", function () {
            if (campo.getAttribute("aria-invalid") === "true") {
                validarCampo(campo);
            }
            resposta.textContent = "";
            resposta.classList.remove("form-success");
        });
    }
}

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
    const listaProjetos = document.getElementById("repositories");
    const avisoProjetos = document.getElementById("status");
    const botaoTentar = document.getElementById("retry");
    if (!listaProjetos || !avisoProjetos || !botaoTentar) {
        return;
    }
    avisoProjetos.textContent = 'Carregando os projetos…';
    botaoTentar.hidden = true;
    listaProjetos.replaceChildren();
    const projetos = [];
    let numeroPagina = 1;
    let temMaisPaginas = true;

    try {
        while (temMaisPaginas) {
            const endereco = 'https://api.github.com/users/ffogasso/repos?type=owner&sort=updated&per_page=100&page=' + numeroPagina;
            // Aguarda a lista de repositórios enviada pelo GitHub.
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

function iniciarPagina() {
    const preferencias = document.querySelector("[data-preferences]");
    const botaoTema = document.getElementById("theme-toggle");
    const aumentar = document.getElementById("font-increase");
    const diminuir = document.getElementById("font-decrease");
    const restaurar = document.getElementById("font-reset");
    const tentarProjetos = document.getElementById("retry");

    if (preferencias) {
        preferencias.hidden = false;
    }
    atualizarControles();
    if (botaoTema) {
        botaoTema.addEventListener("click", trocarTema);
    }
    if (aumentar) {
        aumentar.addEventListener("click", aumentarFonte);
    }
    if (diminuir) {
        diminuir.addEventListener("click", diminuirFonte);
    }
    if (restaurar) {
        restaurar.addEventListener("click", restaurarFonte);
    }
    prepararFormulario();
    if (tentarProjetos) {
        tentarProjetos.addEventListener("click", carregarProjetos);
        carregarProjetos();
    }
}

document.addEventListener("DOMContentLoaded", iniciarPagina);
