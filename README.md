# Devora: landing page de restaurante

[![CI](https://github.com/romanosam/Landing-page/actions/workflows/ci.yml/badge.svg)](https://github.com/romanosam/Landing-page/actions/workflows/ci.yml)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![Playwright](https://img.shields.io/badge/testes-Playwright-2EAD33?logo=playwright&logoColor=white)
![Licença](https://img.shields.io/badge/licen%C3%A7a-MIT-green)

Landing page de um restaurante fictício, feita com **HTML, CSS e JavaScript puro**, sem framework e sem etapa de build. Vai além de uma página estática: tem cardápio filtrável, carrinho de pedidos que gera a mensagem para o WhatsApp, formulário de reserva com validação, tema escuro, funcionamento offline (PWA) e testes automatizados de ponta a ponta rodando no GitHub Actions.

**Demonstração online:** https://romanosam.github.io/Landing-page/

![Prévia da landing page Devora no tema claro](docs/preview.png)

| Tema escuro | Celular |
| --- | --- |
| ![Prévia no tema escuro](docs/preview-dark.webp) | ![Prévia no celular](docs/preview-mobile.webp) |

## Funcionalidades

**Para o cliente**

- **Cardápio interativo:** filtro por categoria (pratos, lanches, saudáveis, favoritos) e busca que ignora acentos ("camarao" encontra "Camarão").
- **Favoritos:** o coração de cada prato marca e desmarca, e a escolha fica salva no navegador.
- **Carrinho de pedidos:** painel lateral com quantidades, subtotal, taxa de entrega (grátis acima de R$ 80) e botão que abre o WhatsApp com o pedido já escrito. O carrinho continua salvo se a página for fechada.
- **Reserva de mesa:** formulário com máscara de telefone, data mínima e máxima, horários gerados conforme o dia (fechado às segundas, só horários futuros no mesmo dia) e mensagens de erro claras. Ao confirmar, monta o resumo e o link do WhatsApp.
- **Aberto agora:** selo no topo calcula, no fuso de Brasília, se o restaurante está aberto e quando abre ou fecha; a tabela de horários destaca o dia de hoje.
- **Tema claro e escuro:** segue a preferência do sistema, pode ser trocado no botão e é lembrado. A troca usa a View Transitions API onde o navegador suporta.

**Qualidade técnica**

- **Acessibilidade:** link "pular para o conteúdo", foco visível, `aria-pressed`/`aria-expanded`/`aria-current`, avisos com `aria-live`, carrinho em `<dialog>` nativo (foco preso e fecha com Esc), textos alternativos e respeito a `prefers-reduced-motion`.
- **SEO:** meta description, Open Graph, URL canônica e dados estruturados `schema.org/Restaurant` em JSON-LD.
- **Desempenho:** imagens convertidas para WebP (de 1,1 MB para cerca de 200 KB), `loading="lazy"`, `width`/`height` para evitar saltos de layout, pré-carregamento da imagem principal e sem jQuery nem bibliotecas de animação (as animações usam `IntersectionObserver` e CSS).
- **PWA:** manifesto e service worker; depois da primeira visita o site abre mesmo sem internet.
- **Testes e CI:** HTML validado com html-validate e 9 testes Playwright (desktop e celular) que rodam a cada push e pull request.

## Tecnologias

| Tecnologia | Uso |
| --- | --- |
| HTML5 | marcação semântica, `<dialog>`, formulário com validação nativa |
| CSS3 | variáveis CSS para os temas, grid e flexbox, `clamp()`, `color-mix()`, `backdrop-filter`, media queries |
| JavaScript (ES2020+) | Intl (moeda e fuso horário), IntersectionObserver, localStorage, Constraint Validation API, View Transitions API |
| Service Worker | cache para uso offline |
| Playwright e html-validate | testes de ponta a ponta e validação do HTML |
| GitHub Actions | integração contínua |
| Font Awesome e Google Fonts (Poppins) | ícones e tipografia, por CDN |

## Como executar

Não precisa instalar nada para ver o site. Baixe o projeto e sirva a pasta:

```bash
git clone https://github.com/romanosam/Landing-page.git
cd Landing-page
python3 -m http.server 4173   # depois acesse http://localhost:4173
```

Abrir o `index.html` direto no navegador também funciona; só o modo offline (service worker) exige um servidor.

### Rodar os testes

```bash
npm install
npx playwright install chromium   # só na primeira vez
npm run check                     # valida o HTML e roda os testes
```

## Estrutura

```text
Landing-page/
├── index.html
├── sw.js                    service worker (offline)
├── manifest.webmanifest     manifesto do PWA
├── favicon.svg
├── src/
│   ├── images/              imagens em WebP e onda do rodapé
│   ├── javascript/script.js tema, menu, cardápio, carrinho, reservas
│   └── styles/              um CSS por seção (header, home, menu, about, testimonials, reservation, cart, footer)
├── tests/landing.spec.js    testes Playwright
├── docs/                    imagens do README
└── .github/workflows/ci.yml
```

## Observações

- Restaurante, cardápio, preços e horários são de demonstração. Os depoimentos são marcados como exemplo e devem ser trocados por comentários reais antes de qualquer uso comercial.
- O pedido e a reserva não passam por servidor: o site monta a mensagem e o envio acontece no WhatsApp.
- Algumas imagens vêm de bancos de imagens de terceiros. Confira a licença delas ou use imagens próprias antes de publicar com fins comerciais.

## Licença

O código é distribuído sob a licença MIT. Veja o arquivo [LICENSE](LICENSE).
