# Devora: landing page de restaurante

Landing page responsiva de um restaurante fictício, feita com HTML, CSS e JavaScript puro, sem etapa de build. Tem menu fixo com destaque da seção atual, menu mobile, cardápio, depoimentos e animações de entrada ao rolar a página.

![HTML5](https://img.shields.io/badge/HTML5-E34F26)
![CSS3](https://img.shields.io/badge/CSS3-1572B6)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E)
![Licença](https://img.shields.io/badge/licen%C3%A7a-MIT-green)

**Demonstração online:** https://romanosam.github.io/Landing-page/ (ativa depois de habilitar o GitHub Pages em *Settings > Pages*, a partir da branch principal e da pasta raiz).

![Prévia da landing page Devora](docs/preview.png)

## O que tem na página

- **Menu fixo** que destaca a seção visível e ganha sombra ao rolar.
- **Menu mobile** com botão que abre e fecha a lista (com `aria-expanded` e rótulo atualizado para leitores de tela).
- **Cardápio** com quatro pratos em cartões e botão de adicionar ao pedido.
- **Depoimentos** e chamada para contato por telefone e WhatsApp.
- **Animações** de entrada com ScrollReveal.
- **Layout responsivo** com pontos de quebra em 1170px, 600px e 450px.

## Tecnologias

| Tecnologia | Uso |
| --- | --- |
| HTML5 | marcação semântica (`header`, `nav`, `main`, `section`, `footer`) |
| CSS3 | variáveis CSS, flexbox, media queries e CSS dividido por seção |
| JavaScript e jQuery | menu mobile, destaque da seção ativa e eventos |
| ScrollReveal | animações ao rolar |
| Font Awesome e Google Fonts (Poppins) | ícones e tipografia, carregados por CDN |

## Como executar

Não precisa instalar nada. Baixe o projeto e abra o `index.html` no navegador:

```bash
git clone https://github.com/romanosam/Landing-page.git
cd Landing-page
# abra o index.html no navegador, ou sirva a pasta:
python -m http.server 8000   # depois acesse http://localhost:8000
```

As bibliotecas vêm de CDN, então é preciso estar conectado à internet.

## Estrutura

```text
Landing-page/
├── index.html
└── src/
    ├── images/        imagens dos pratos, banner, chef e ondas
    ├── javascript/    script.js (menu, seção ativa e animações)
    └── styles/        um arquivo CSS por seção, importados por styles.css
```

## Observações

- Restaurante, cardápio e preços são de demonstração. Os depoimentos são marcados como exemplo e devem ser trocados por comentários reais antes de qualquer uso comercial.
- Algumas imagens vêm de bancos de imagens de terceiros. Confira a licença delas ou use imagens próprias antes de publicar com fins comerciais.

## Licença

O código é distribuído sob a licença MIT. Veja o arquivo [LICENSE](LICENSE).
