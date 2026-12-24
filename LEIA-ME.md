# Aniversário da Déborah 🎂

Página comemorativa em HTML/CSS/JS puro, sem dependências externas. Funciona offline e foi feita primeiro para celular.

## Estrutura

```
aniversario/
├── index.html      estrutura e textos
├── estilo.css      visual (cores, fontes, bolo, envelope, animações)
├── script.js       lógica (abertura, música, fotos, velas, cartinha)
├── fotos/          foto-1..5 em .webp (preferido) e .jpg (alternativa)
├── fontes/         Cormorant Garamond e Lora (woff2, embutidas localmente)
├── musica.mp3      "Primavera" — Jorge & Mateus (128 kbps, loop; começa 12,4 s depois do início original)
├── robots.txt      pede para buscadores não indexarem
└── .nojekyll       desliga o processamento Jekyll no GitHub Pages
```

## Como editar

- **Mensagem:** abra `index.html` e procure o bloco `<!-- MENSAGEM -->`. Cada parágrafo é um `<p class="bloco">`.
- **Cartinha do envelope:** procure `<!-- CARTINHA -->`, no `<article class="carta-papel">`.
- **Fotos:** substitua os arquivos em `fotos/` mantendo os mesmos nomes (ou ajuste os `src`/`srcset` no HTML). Gere `.webp` e `.jpg` em 1200×1600.
- **Mural de fundo:** as mesmas fotos aparecem fixadas no quadro ao fundo (bloco `<!-- Mural de fotos ao fundo -->` no `index.html`). Ao trocar ou tirar uma foto, ajuste também os `<figure class="mural-foto">` de lá. As posições e inclinações ficam em `.mf-1` a `.mf-5` no `estilo.css`.
- **Música:** substitua `musica.mp3` por outra gravação (o `<audio>` está no fim do `index.html`).
- **Cores e fontes:** variáveis no início de `estilo.css`.

## Ver localmente

```bash
cd ~/aniversario
python3 -m http.server 8000
# abra http://localhost:8000 no navegador
```

## Publicar / atualizar

O site fica no GitHub Pages em `https://kleferson.github.io/kf-2912/`.

```bash
cd ~/aniversario
git add -A
git commit -m "Atualiza a página"
git push
```

## Tirar do ar depois

```bash
# apaga o repositório e, com ele, o site
gh repo delete kleferson/kf-2912 --yes
```

Observação: o repositório de conta gratuita no GitHub Pages é público (o link não é divulgado e há `noindex`, mas quem tiver o endereço consegue acessar). Evite divulgar o link além dela.
