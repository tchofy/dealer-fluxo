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
     de seção, avisos;
   - caixas de marcar e opções (`input[type=checkbox]`, `input[type=radio]`: vazia, marcada, sob o mouse, foco,
     desativada) e as caixinhas que o tema desenha no lugar de `IcoMarcado(D).gif` (`.dt-check`, `.dt-check.dt-marcado`;
     ex. lista de fluxos da tela inicial). As bolinhas em imagem (`IcoRadionButton(D).jpg`) viram `input[type=radio]`: o
     visual das opções já vale para elas.
3. **Fonte própria**, se o visual pedir: o arquivo `.woff2` na pasta (licença livre, só os caracteres latinos), a
   licença no `especial.json` e, no `recursos.js`, uma constante com o `@font-face` usando `url(@fonte:<arquivo>@)`.
4. **`fluxo.js`**: `function css<Nome>()` com todo o CSS preso a `html[data-dealer-tema-esquema="<id>"]`, cobrindo a
   barra de tarefas (todos os preenchimentos `dbte-*`, formatos `dbtf-*`, ativo, hover, Iniciar), os menus do Fluxo,
   a janela de configurações (abas, rodapé, chaves `input.dbtChave` e `.dbtModerno td:last-child > input[type=checkbox]`),
   a configuração inicial (opções em segmentos `.dbtSeg`, cartões de estilo `.dbtEstiloBarra`, caixas `.dbtCaixaAssistente`),
   os avisos, a busca no menu (`#dnf-busca`), o botão da busca nas listas (`#dnf-lupa`), o aviso "Aguarde" dos
   relatórios e a tela de boas-vindas. O Fluxo só põe a folha nos documentos
   com o esquema ativo (e a troca quando ele muda), mas o seletor do esquema continua em todas as regras.
5. **Testes** de aparência (`aparencia_botoes`, `tema`, `especiais`) passando e cada parte conferida no portal, em mais de um
   tamanho de tela.

## Pegadinhas (aprendidas nos especiais que já existem)

- **Propriedade inteira, não só a cor.** O CSS comum do Fluxo usa atalhos que zeram coisas (ex.: as abas das
  configurações em `.barraTarefasConfig.dbtModerno .dbtAba` têm `border: 0` e a ativa `border-bottom: 3px solid`).
  Uma regra do especial que só troca `border-color` fica sem borda nenhuma, ou com a borda de baixo grossa na aba
  ativa. Nas abas, botões e campos, defina `border` (largura, estilo, cor), `padding` e `border-radius` completos, e
  repita o `border` na regra da aba `.ativa`.
- **Especificidade.** `html[data-dealer-tema-esquema="<id>"] .a .b` (0,3,1) ganha de `.a.dbtModerno .b` (0,3,0), mas
  perde de `.a.dbtModerno .b.ativa` (0,4,0). Estados (`.ativa`, `:hover`, `:checked`) precisam de regra própria no
  especial. No `extra`, o CSS do site costuma precisar de `!important`.
- **Caixas de marcar e opções: desenhe com SVG de fundo.** `appearance: none` e um
  `background: url("data:image/svg+xml,…")` (com `encodeURIComponent`, aspas simples dentro do SVG; degradês em
  `<defs>` funcionam) desenha cada estado como um todo, igual no Chrome e no Firefox. Mantenha o viewBox do tamanho
  da caixa (14×14) e pontos centrais com diâmetro par, para ficarem nítidos.
- **O visual comum também desenha as opções.** `src/tema/20-abas.js` faz o radio com `appearance: none` e uma bolinha
  no `::before` (7px numa caixa de 14, meio pixel fora do centro). Com outro desenho por cima, desligue:
  `input[type=radio]::before { content: none !important }`. O mesmo vale para as chaves do Fluxo (`input.dbtChave`
  usa `::before` e `::after`).
- **Não estilize as caixas escondidas.** As opções da configuração inicial (`.dbtSeg input`, `.dbtEstiloBarra input`)
  e as chaves são `<input>` escondidos ou com visual próprio: exclua-os da regra geral com
  `:where(:not(.dbtChave, .dbtSeg input, .dbtEstiloBarra input, .dbtModerno td:last-child > input))`. O `:where`
  mantém a especificidade baixa.
- **Diferença por forma, não só cor** (daltonismo): marcada = cheia com visto ou ponto; vazia = só o contorno. Um
  ponto escuro pequeno sobre vermelho não basta para separar marcada de vazia.
- **Opções continuam redondas.** As pessoas reconhecem o radio pelo círculo: dá para pôr o estilo do jogo no contorno
  (anel em segmentos no Cyberpunk), mas não trocar a forma (losango ficou estranho).
- **O CSS do especial não é traduzido pelo motor.** O `<style id="dbt-especiais-css">` leva `data-dealer-tema`, e o
  motor confere essa marca em `processarFolha` (trocar o texto de um `<style>` chega como nó de texto novo). Se as
  cores de um especial aparecerem trocadas (ex.: roxo-escuro virando o magenta da paleta), procure uma
  `style#dealer-tema-copia` com as regras do especial: alguém criou uma cópia traduzida.
- **Troque de especial com a página aberta** (Cyberpunk → GTA VI, e de volta) e confira: problemas de troca não
  aparecem quando o esquema já vem ligado ao carregar.
- **Confira em 1×, no portal.** Uma prévia ampliada numa página de teste esconde o que muda no portal: posição
  fracionária, regras do site e do visual comum por cima. Meça com `getBoundingClientRect` e `getComputedStyle` e
  amplie o recorte da foto.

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
