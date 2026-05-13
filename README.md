# Rucoy Brasil Fansite

Site de fas nao oficial para reunir informacoes, guias, itens, monstros, bosses, noticias e links uteis sobre Rucoy Online.

## Como Rodar Localmente

Este projeto usa HTML, CSS e JavaScript puro, mas precisa ser servido por HTTP porque os componentes e dados JSON sao carregados com `fetch()`. Abrir `index.html` diretamente com `file://` pode quebrar o header, footer, sidebar e listas carregadas de `data/*.json`.

Na raiz do projeto, rode:

```bash
python -m http.server 8080 --bind 127.0.0.1
```

Se estiver usando Node.js, tambem pode rodar:

```bash
npm install
npm run serve
```

Depois acesse:

```text
http://127.0.0.1:8080/index.html
```

Se a porta `8080` ja estiver em uso, escolha outra:

```bash
python -m http.server 3000 --bind 127.0.0.1
```

E acesse:

```text
http://127.0.0.1:3000/index.html
```

## Estrutura

```text
.
├── components/        # Header, sidebar e footer carregados via JavaScript
├── css/               # Estilos base, layout, componentes, itens e monstros
├── data/              # Dados JSON de itens, monstros, bosses e fansites
├── js/                # Scripts de componentes, renderizacao, modais e paginas
├── index.html         # Pagina inicial
├── items.html         # Lista geral de itens
├── monstros-normais.html
├── bosses.html
└── bosses-evento.html
```

## Paginas Atuais

- `index.html`
- `download.html`
- `sobre.html`
- `noticias.html`
- `fansites.html`
- `items.html`
- `armas.html`
- `armaduras.html`
- `amuletos.html`
- `aneis.html`
- `potions.html`
- `monstros-normais.html`
- `bosses.html`
- `bosses-evento.html`

Algumas paginas ainda sao placeholders e precisam de conteudo antes de serem consideradas prontas.

## Tecnologias

- HTML5
- CSS3
- JavaScript vanilla
- JSON local para dados
- Font Awesome via CDN
- Cheerio para importar dados da Rucoy Wiki

## Observacoes

- Este e um fansite nao oficial.
- Rucoy Online pertence aos seus respectivos proprietarios.
- Para publicar em GitHub Pages, mantenha os caminhos relativos atuais (`./components`, `./data`, `css`, `js`).

## Atualizar Dados da Wiki

Os dados de itens, monstros e bosses ficam salvos em `data/*.json`. Para atualizar esses arquivos a partir da Rucoy Wiki/Fandom, rode:

```bash
npm install
npm run import:rucoy-wiki
```

O importador usa a mesma fonte de dados usada pela API `MiguelJeronimo/rucoy-api`: a API de parse da Rucoy Wiki/Fandom.
