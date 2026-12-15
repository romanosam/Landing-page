# 🍔 Devora — Landing Page de Restaurante

Landing page responsiva com tema de restaurante mexicano, construída com HTML, CSS e JavaScript. O projeto apresenta um design limpo, cardápio em cards, seção de avaliações e animações suaves de rolagem.

## 🌐 Demonstração

**Acesse online:** https://romanosam.github.io/Landing-page/

![Prévia da landing page](docs/preview.png)

## 🛠️ Tecnologias utilizadas

- **HTML5:** marcação semântica
- **CSS3:** estilização modular (um arquivo por seção) e layout responsivo
- **JavaScript + jQuery:** menu mobile e interações
- **ScrollReveal:** animações de rolagem
- **Font Awesome:** ícones
- **Google Fonts:** fonte Poppins

## 📁 Estrutura

```
.
├── index.html
├── docs/
│   └── preview.png       # print usado neste README
└── src/
    ├── images/
    ├── javascript/
    │   └── script.js
    └── styles/
        ├── styles.css    # importa os demais arquivos
        ├── header.css
        ├── home.css
        ├── menu.css
        ├── testimonials.css
        └── footer.css
```

## 🚀 Como executar localmente

1. Clone o repositório:

   ```bash
   git clone https://github.com/romanosam/Landing-page.git
   ```

2. Abra o arquivo `index.html` no navegador.

Não é necessária nenhuma instalação: as bibliotecas são carregadas via CDN.

## 📦 Publicação no GitHub Pages

O `index.html` fica na raiz do repositório, então basta ir em **Settings › Pages**, escolher **Deploy from a branch**, branch `main` e pasta `/ (root)`. O site fica disponível em `https://romanosam.github.io/Landing-page/`.
