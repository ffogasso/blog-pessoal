# Blog do Filipe

O Blog do Filipe é um site pessoal desenvolvido como **projeto acadêmico da disciplina WebLab**, no curso de Ciência da Computação da Universidade de Passo Fundo (UPF). O projeto reúne páginas de apresentação e conteúdo com recursos interativos para aplicar conceitos de desenvolvimento web.

## O que o site oferece

- **Página inicial e apresentação pessoal** com postagens, objetivos e interesses.
- **Currículo** com formação, experiência, cursos e habilidades.
- **Portfólio** com repositórios públicos carregados pela API do GitHub.
- **Receitas** com ingredientes e instruções de preparo.
- **Xadrez contra o computador** com níveis de dificuldade e histórico de lances. O computador calcula suas jogadas em um Web Worker.
- **Formulário de contato** com validação no navegador. O envio é simulado.
- **Preferências de leitura** com tema claro ou escuro e ajuste do tamanho da fonte, salvos no navegador.

## Tecnologias e organização

O site usa HTML, CSS e JavaScript puro. Os arquivos HTML ficam na raiz do projeto, os estilos em `css/`, os scripts em `js/` e as imagens em `assets/`.

## Como executar

Na pasta `individual`, inicie um servidor local com Python 3.

```bash
python3 -m http.server 8000
```

Abra [o site no navegador](http://localhost:8000/). O portfólio precisa de conexão com a internet para consultar a API do GitHub.

## Autor

Filipe Fogasso Torella. [Perfil no GitHub](https://github.com/ffogasso)
