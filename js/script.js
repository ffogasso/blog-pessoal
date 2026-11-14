const pagina = document.documentElement;
let tema = 'light';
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
    pagina.dataset.theme = tema;
    pagina.dataset.fontSize = String(tamanhoFonte);
}

if (lerPreferencia('blog-theme') === 'dark') {
    tema = 'dark';
}

const tamanhoSalvo = Number(lerPreferencia('blog-font-size'));
if (tamanhoSalvo >= 90 && tamanhoSalvo <= 130 && tamanhoSalvo % 10 === 0) {
    tamanhoFonte = tamanhoSalvo;
}
aplicarPreferencias();

function atualizarControles() {
    const botaoTema = document.getElementById('theme-toggle');

    if (tema === 'dark') {
        botaoTema.textContent = 'Tema: escuro';
        botaoTema.setAttribute('aria-pressed', 'true');
        botaoTema.setAttribute('aria-label', 'Tema escuro ativo. Ativar tema claro.');
    } else {
        botaoTema.textContent = 'Tema: claro';
        botaoTema.setAttribute('aria-pressed', 'false');
        botaoTema.setAttribute('aria-label', 'Tema claro ativo. Ativar tema escuro.');
    }

    document.getElementById('font-decrease').disabled = tamanhoFonte === 90;
    document.getElementById('font-increase').disabled = tamanhoFonte === 130;
    document.getElementById('font-current').textContent = 'Fonte: ' + tamanhoFonte + '%';
}

function mostrarPreferencia(mensagem, foiSalva) {
    if (!foiSalva) {
        mensagem += ' O navegador bloqueou o armazenamento; esta preferência vale somente nesta página.';
    }
    document.getElementById('preferences-status').textContent = mensagem;
}

function trocarTema() {
    let mensagem;

    if (tema === 'light') {
        tema = 'dark';
        mensagem = 'Tema escuro ativado.';
    } else {
        tema = 'light';
        mensagem = 'Tema claro ativado.';
    }

    aplicarPreferencias();
    atualizarControles();
    mostrarPreferencia(mensagem, salvarPreferencia('blog-theme', tema));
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
    mostrarPreferencia('Fonte ajustada para ' + tamanhoFonte + '%.', salvarPreferencia('blog-font-size', tamanhoFonte));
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
    mostrarPreferencia('Fonte restaurada para 100%.', salvarPreferencia('blog-font-size', tamanhoFonte));
}

function validarCampo(campo) {
    const valor = campo.value.trim();
    const aviso = document.getElementById(campo.id + '-error');
    let erro = '';

    if (valor === '') {
        if (campo.id === 'nome') {
            erro = 'Informe seu nome.';
        } else if (campo.id === 'email') {
            erro = 'Informe seu e-mail.';
        } else if (campo.id === 'assunto') {
            erro = 'Informe o assunto.';
        } else if (campo.id === 'mensagem') {
            erro = 'Escreva sua mensagem.';
        }
    } else if (campo.type === 'email') {
        const arroba = valor.indexOf('@');
        const ponto = valor.lastIndexOf('.');

        if (campo.validity.typeMismatch || arroba <= 0 || ponto <= arroba + 1 || ponto === valor.length - 1) {
            erro = 'Informe um e-mail válido, como nome@exemplo.com.';
        }
    }

    aviso.textContent = erro;

    if (erro !== '') {
        campo.classList.add('field-invalid');
        campo.setAttribute('aria-invalid', 'true');
        return false;
    }

    campo.classList.remove('field-invalid');
    campo.setAttribute('aria-invalid', 'false');
    return true;
}

function prepararFormulario() {
    const formulario = document.getElementById('contact-form');
    if (!formulario) {
        return;
    }

    const campos = formulario.querySelectorAll('[required]');
    const resposta = document.getElementById('form-feedback');
    const botao = formulario.querySelector('[type="submit"]');
    formulario.noValidate = true;
    botao.disabled = false;
    botao.textContent = 'Validar formulário';

    formulario.addEventListener('submit', function (evento) {
        evento.preventDefault();
        let primeiroErro = null;

        for (let i = 0; i < campos.length; i++) {
            const campoValido = validarCampo(campos[i]);
            if (!campoValido && primeiroErro === null) {
                primeiroErro = campos[i];
            }
        }

        if (primeiroErro !== null) {
            resposta.classList.remove('form-success');
            resposta.textContent = 'Revise os campos indicados abaixo. Nenhuma mensagem foi enviada.';
            primeiroErro.focus();
        } else {
            resposta.classList.add('form-success');
            resposta.textContent = 'Formulário validado com sucesso. Esta é uma demonstração acadêmica; nenhuma mensagem foi enviada.';
        }
    });

    for (let i = 0; i < campos.length; i++) {
        const campo = campos[i];

        campo.addEventListener('input', function () {
            if (campo.getAttribute('aria-invalid') === 'true') {
                validarCampo(campo);
            }
            resposta.textContent = '';
            resposta.classList.remove('form-success');
        });
    }
}

function iniciarPagina() {
    document.querySelector('[data-preferences]').hidden = false;
    atualizarControles();
    document.getElementById('theme-toggle').addEventListener('click', trocarTema);
    document.getElementById('font-increase').addEventListener('click', aumentarFonte);
    document.getElementById('font-decrease').addEventListener('click', diminuirFonte);
    document.getElementById('font-reset').addEventListener('click', restaurarFonte);
    prepararFormulario();
}

document.addEventListener('DOMContentLoaded', iniciarPagina);
