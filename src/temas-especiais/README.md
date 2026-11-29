# Esquemas especiais

Esquemas com `especial: true` (hoje GTA VI `vice` e Cyberpunk 2077 `cyberpunk`) são temas inspirados em algo
(jogos etc.), com **estilização completa**, não só uma paleta. Aparecem num grupo próprio ("Especiais") nos menus do
Dealer/Fluxo. Cada um fica numa pasta daqui, com tudo o que é dele.

## O que tem em cada pasta

| Arquivo | O que é | Vai para |
|---|---|---|
| `especial.json` | `id` (igual ao nome da pasta), `nome`, `ordem` (posição no menu), `funcaoFluxo` (`css<Nome>`) e `fontes` (`{ "arquivo.woff2": "licença" }`) | o build |
| `recursos.js` | Desenhos em código (SVG) e constantes de fonte usados pelo `esquema.js` | `dealer-tema.js`, no lugar de `// @especiais recursos` (em `src/tema/00-inicio.js`) |
| `esquema.js` | A entrada do esquema em `ESQUEMAS`: paleta e o CSS `extra(P, c, x)` do portal e das telas | `dealer-tema.js`, no lugar de `// @especiais esquema` (em `src/tema/03-esquemas.js`) |
| `fluxo.js` | `function css<Nome>()`: o visual das partes do Dealer/Fluxo | `dealerfluxo.js`, no lugar de `// @especiais fluxo` (em `src/fluxo/03-estilos.js`) |
| `*.woff2` | Fontes próprias (licença livre) | embutidas como `data:` no lugar de `@fonte:<arquivo>@` |

Os arquivos `.js` são fragmentos, como os de `src/tema/` e `src/fluxo/`: entram no meio do código, no mesmo escopo
(`recursos.js` e `esquema.js` dentro de `dealerTema()`, `fluxo.js` dentro do IIFE do Fluxo). Por isso:

- Use nomes com o id do especial nos recursos (`palmeirasSvg`, `FONTE_GTA`), para não colidir com os de outro.
- `esquema.js` é uma entrada de objeto: termina com `},` e a indentação é de 8 espaços.
- O registro `ESTILOS_ESPECIAIS` do Fluxo é gerado pelo build a partir dos `especial.json`; não precisa mexer nele.

## O que um especial precisa

Confira cada item no portal, com fotos, antes de dar por pronto.

1. **Paleta completa** em `esquema.js`, com `escuro` e `especial: true`. Lembre que `azul` é o papel de "cor de
   destaque" do motor (foco, seleção, botão primário), não necessariamente azul.
2. **`extra(P, c, x)`**: o CSS do portal e das telas. Só entra com o esquema ligado. Precisa cobrir:
   - o fundo do portal (efeitos e ornamentos desenhados em código, sem imagem externa);
   - janelas (moldura, título, maximizada sem cantos) e janelas de diálogo/popups do GeneXus;
   - botões de texto (`.dt-texto`, `span.BaseRBtn input.BtnText`, `.btn.btn-default`, `.x-panel-btns`), inclusive
     hover, foco e primário, e ícones (`.dt-icone.dt-caixa`);
   - campos e foco;
   - grades do GeneXus (`table.WorkWith`/`Grid`: cabeçalho, linhas, linha sob o mouse) **e** do Ext (`.x-grid3-*`,
     ex. Tarefas na tela inicial);
   - abas dos dois tipos (Ext `x-tab-strip` e WWP `span.SelectedTab`/`UnSelectedTab`);
   - barra do topo (`.x-toolbar`, `x-btn-over`/`pressed`), menus, dicas (`x-tip`), calendários, legendas e títulos
     de seção, avisos.
3. **Fonte própria**, se o visual pedir: o arquivo `.woff2` na pasta (licença livre, só os caracteres latinos), a
   licença no `especial.json` e, no `recursos.js`, uma constante com o `@font-face` usando `url(@fonte:<arquivo>@)`.
4. **`fluxo.js`**: `function css<Nome>()` com todo o CSS preso a `html[data-dealer-tema-esquema="<id>"]`, cobrindo a
   barra de tarefas (todos os preenchimentos `dbte-*`, formatos `dbtf-*`, ativo, hover, Iniciar), os menus do Fluxo,
   a janela de configurações (abas, rodapé), os avisos, a busca no menu (`#dnf-busca`), o botão da busca nas listas
   (`#dnf-lupa`), o aviso "Aguarde" dos relatórios e a tela de boas-vindas. O Fluxo só põe a folha nos documentos
   com o esquema ativo (e a troca quando ele muda), mas o seletor do esquema continua em todas as regras.
5. **Testes** de aparência (`aparencia_botoes`, `tema`, `especiais`) passando e cada parte conferida no portal, em mais de um
   tamanho de tela.

## O que o build confere

`extensao/build.py` (`conferir_especial`) para com uma mensagem se um especial não tem:

- `especial.json` com todos os campos, `id` igual ao nome da pasta, `ordem` e `funcaoFluxo` sem repetir;
- `recursos.js`, `esquema.js` e `fluxo.js` (terminando com quebra de linha);
- em `esquema.js`, a entrada `'<id>': { nome: '<nome>', ..., especial: true`;
- em `fluxo.js`, `function <funcaoFluxo>(` e o seletor `html[data-dealer-tema-esquema="<id>"]`;
- os seletores mínimos de cada parte (`COBERTURA_ESPECIAL` no build): janelas, abas, grades, menus, dicas, barras e
  campos no `esquema.js`; barra, menus, configurações, avisos, tutoriais, busca no menu e lupa no `fluxo.js`;
- as fontes: cada `@fonte:` com o arquivo `.woff2` na pasta e a licença no `especial.json`, e nenhuma sobrando.

O build não confere se ficou bonito nem se cobre todos os estados: isso é com os testes e as fotos.

## Criar um especial

1. Copie `_modelo/` para uma pasta com o id (minúsculas, ex. `src/temas-especiais/neon/`) e troque `<id>`, `<Nome>`
   e `<ID>` nos arquivos. Pastas que começam com `_` ficam de fora do build.
   Se o especial não for o último, ajuste a `ordem` (posição no grupo "Especiais" dos menus).
2. Preencha a paleta, o `extra` e o `css<Nome>()` seguindo a lista acima, olhando os especiais que já existem.
3. `python3 extensao/build.py`: ele diz o que ainda falta.
4. Rode os testes e confira no portal, em mais de um tamanho de tela.
