# Portfólio de Eduardo Matheus

Página pessoal com minha experiência, formação, habilidades e projetos com animações que mostram como funcionam. Em português e inglês.

## Abrir

Abra o `index.html` no navegador. Não precisa instalar nada.

## Editar

Os textos ficam no objeto `D`, dentro do `index.html`. Cada um segue o formato `[português, inglês]`.

- `faz`: coluna "O que eu construo", ao lado do "Sobre mim"
- `jobs`: experiência. `det` são os itens que abrem em "Detalhes", `cor` é a cor do bloco. Os lados alternam sozinhos
- `steps`: degraus da formação
- `sk`: habilidades
- `pj`: projetos. `passos` são os textos embaixo da animação, `link` é o endereço do GitHub (vazio esconde o botão) e `site` é a página do produto

As animações dos projetos ficam em `film`: o desenho em `svg` e o movimento em `tick`.

## Dois designs

O menu alterna entre **Clássico** e **Diorama**. Os dois usam os mesmos textos do objeto `D`.

O Diorama mostra meu escritório em 3D e fica no `diorama.js`, que só carrega quando esse design é escolhido. Em `ATOS` dá para mudar o que o boneco faz e quais telas passam na TV em cada seção.

## Feito com

HTML, CSS e JavaScript. O 3D usa [Three.js](https://threejs.org).

Inspirado no portfólio de [Alexandre Akira](https://alexandreakira.dev).
