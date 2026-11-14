# Blog do Filipe

Site pessoal feito com **HTML, CSS e JavaScript puro** (sem frameworks e sem build). Reúne apresentação, currículo, portfólio com projetos puxados do GitHub, receitas favoritas e uma partida de xadrez contra o computador, jogável direto no navegador.

Projeto desenvolvido para a disciplina WebLab, no curso de Ciência da Computação da UPF.

## Páginas

| Página | Descrição |
| --- | --- |
| `index.html` | Home com as últimas postagens |
| `about.html` | Sobre mim: objetivos, interesses, hobbies, filmes e livros |
| `curriculum.html` | Currículo: formação, experiência, cursos e habilidades |
| `portfolio.html` | Lista de repositórios públicos carregada pela API do GitHub |
| `receitas.html` | Receitas favoritas (mousse de maracujá, lasanha, brigadeiro, bolo de cenoura e panqueca de banana proteica) |
| `m-maracuja.html` | Página detalhada da receita de mousse de maracujá |
| `xadrez.html` | Jogo de xadrez contra o computador |
| `contact.html` | Formulário de contato com validação no navegador |

## Funcionalidades

- **Tema claro/escuro** e **ajuste do tamanho da fonte** (90% a 130%), salvos no `localStorage`.
- **Portfólio dinâmico**: busca os repositórios do GitHub com `fetch`, com tratamento de erro, timeout e botão "Tentar novamente".
- **Xadrez completo**, com engine própria em JavaScript:
  - regras oficiais: roque, *en passant*, promoção, xeque, xeque-mate, afogamento, material insuficiente e repetição de posição;
  - computador com 3 ou mais níveis de dificuldade (Iniciante, Casual, Intermediário...), usando busca com avaliação de posição;
  - a busca roda em um **Web Worker** para não travar a interface;
  - histórico de lances.
- **Formulário de contato** com validação (campos obrigatórios e e-mail válido), mensagens acessíveis e sem envio real.
- **Acessibilidade**: link "Pular para o conteúdo", `aria-label`, `aria-live`, `aria-current` e foco gerenciado.
- **Layout responsivo** para celular, tablet e desktop.

## Estrutura do projeto

```
individual/
├── index.html, about.html, curriculum.html, portfolio.html,
│   receitas.html, m-maracuja.html, xadrez.html, contact.html
├── css/
│   ├── style.css               # estilos base
│   ├── responsive.css          # media queries
│   ├── interactivity.css       # tema, fonte e formulário
│   ├── portfolio.css
│   ├── chess.css
│   └── chess-preferences.css
├── js/
│   ├── script.js               # tema, fonte e validação do formulário
│   ├── portfolio.js            # integração com a API do GitHub
│   ├── chess-engine.js         # regras e IA do xadrez
│   ├── chess-worker.js         # Web Worker que executa a IA
│   └── chess.js                # interface do tabuleiro
├── assets/                     # foto e imagens das receitas
├── tests/
│   ├── script.test.js          # testes do formulário e das preferências
│   └── chess-engine.test.js    # testes das regras e da IA do xadrez
```

## Como executar

Não há dependências nem etapa de build. Basta abrir o `index.html` no navegador.

Para rodar com um servidor local (recomendado, principalmente para o Web Worker do xadrez):

```bash
cd individual
python3 -m http.server 8000
```

Depois acesse <http://localhost:8000>.

## Testes

Os testes são scripts independentes, executados com o [GJS](https://gitlab.gnome.org/GNOME/gjs) a partir da pasta `individual/`:

```bash
cd individual
gjs tests/script.test.js
gjs tests/chess-engine.test.js
```

O teste do xadrez valida a geração de lances com *perft* (20 / 400 / 8902 posições a partir da posição inicial, e 48 / 2039 em uma posição de teste), finais de jogo e a escolha de lances pelo computador.

## Tecnologias

- HTML5 semântico
- CSS3 (variáveis, Grid/Flexbox, media queries)
- JavaScript (ES6+), Web Workers, `fetch` e `localStorage`

## Autor

**Filipe Fogasso Torella**: estudante de Ciência da Computação na UPF, Passo Fundo (RS).
GitHub: [@ffogasso](https://github.com/ffogasso)

## Créditos

As imagens das receitas pertencem aos seus respectivos autores e sites de origem, indicados nas legendas das páginas.
