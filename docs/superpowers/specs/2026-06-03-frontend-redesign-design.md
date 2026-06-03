# Frontend Redesign — Design Spec
**Data:** 2026-06-03  
**Escopo:** Reformulação visual completa do `App.tsx` e estilos globais. Sem alterações no backend, API ou lógica de transcrição.

---

## Objetivo

Substituir a UI atual (baseada em cards colapsáveis com bordas e sombras) por uma interface editorial limpa de duas colunas, com foco em legibilidade e fluxo de trabalho sem atrito.

---

## Estrutura de Layout

### Topbar (altura fixa: 44px)
- Fundo `#f0ece6`, borda inferior `#e0dbd3`
- Logo: quadrado `22×22px` preto com ícone 🎙 branco
- Nome "Transcriptor" em 13px semi-bold
- Sem navegação adicional (app de página única)

### Painel esquerdo (largura fixa: 280px)
- Fundo `#f0ece6`, borda direita `#e0dbd3`
- Altura: 100vh − 44px (topbar), sem scroll quando vazio
- Conteúdo em coluna com gap 16px, padding 20px

**Drop zone:**
- Borda pontilhada `#c8c0b5`, arredondamento 10px
- Ícone circular de upload + label + hint de formatos aceitos
- Hover: borda muda para `#1a1a1a`

**Lista de arquivos selecionados:**
- Cada item: fundo branco, borda `#e8e2da`, radius 7px
- Ícone de nota musical + nome truncado + tamanho + botão ×
- Aparece apenas quando há arquivos selecionados

**Ações:**
- Botão primário "Transcrever": fundo `#1a1a1a`, texto `#f8f7f5`, largura total
- Botão ghost "Limpar": fundo transparente, borda `#e0dbd3`, aparece apenas quando há arquivos
- Durante processamento: botão substituído por barra com spinner + "Transcrevendo…"

### Painel direito (flex: 1, overflow-y: scroll)
- Fundo `#f8f7f5`, padding `32px 40px`
- Resultados empilhados verticalmente com gap 48px entre eles

**Estado vazio:**
- Ícone grande centralizado + texto "Envie um arquivo para começar"
- Cor `#ccc`, tipografia 13px

---

## Componente de Resultado

Cada arquivo transcrito renderiza um bloco com a estrutura abaixo. **Sem card, sem borda, sem sombra** — separação visual feita por espaçamento e dividers.

### Cabeçalho do resultado
- Linha com nome do arquivo (14px, semi-bold) e metadata à direita (idioma · duração · nº segmentos, 11px, `#aaa`)
- Divider `#e0dbd3` abaixo

### Texto transcrito
- Tipografia: Georgia/serif, 14px, line-height 1.75, cor `#333`
- Texto livre, sem textarea — só `<p>` ou `<div>`

### Segmentos (timeline)
- Label "SEGMENTOS" em 10px uppercase, `#bbb`, spacing 0.08em
- Lista com borda-esquerda `1.5px #e8e2da`, padding-left 14px
- Cada linha: timestamp monospace `#bbb` (largura fixa 36px) + texto do segmento 12px `#555`
- Separador inferior `#f0ece6` entre linhas

### Ações do resultado
- Divider superior `#f0ece6`
- Links de texto "Copiar tudo" e "Baixar .txt" (11.5px, `#aaa`, underline `#e0dbd3`)
- Hover: cor e underline mudam para `#1a1a1a`

---

## Paleta de Cores

| Token | Valor | Uso |
|---|---|---|
| `bg-page` | `#f8f7f5` | Fundo painel direito e body |
| `bg-panel` | `#f0ece6` | Fundo painel esquerdo e topbar |
| `border-subtle` | `#e0dbd3` | Divisores principais |
| `border-faint` | `#e8e2da` | Bordas de itens e separadores |
| `text-primary` | `#1a1a1a` | Títulos, botão primário |
| `text-body` | `#333` | Texto transcrito |
| `text-secondary` | `#555` | Texto de segmentos |
| `text-muted` | `#aaa` | Metadata, labels, ações |
| `text-disabled` | `#bbb` / `#ccc` | Placeholders, estado vazio |

---

## Tipografia

- **Interface:** `-apple-system, BlinkMacSystemFont, 'Inter', sans-serif`
- **Texto transcrito:** `Georgia, 'Times New Roman', serif` — destaca visualmente o conteúdo gerado
- **Timestamps:** `monospace` — alinhamento tabular nos segmentos

---

## Estados

| Estado | Comportamento |
|---|---|
| Sem arquivos | Drop zone visível, sem lista, sem botão Limpar |
| Arquivos selecionados | Lista aparece, botão Limpar aparece |
| Processando | Botão Transcrever → barra com spinner + texto |
| Erro | Mensagem inline abaixo da drop zone, sem modal |
| Com resultados | Painel direito exibe blocos empilhados; painel esquerdo permanece funcional para novo upload |

---

## Fora de Escopo

- Alterações no servidor (`src/index.tsx`)
- Lógica da API de transcrição
- Suporte a dark mode (não foi solicitado)
- Busca/filtro de segmentos (removida — complexidade sem uso claro; pode ser reintroduzida depois)
- Filtro de idioma via Select (mantido na API, removido da UI)

---

## Arquivos Afetados

- `src/App.tsx` — reescrita completa do componente principal e ResultCard
- `styles/globals.css` — atualização de variáveis de cor e tipografia
- `src/components/ui/` — componentes shadcn existentes continuam disponíveis, mas o layout não os usará como estrutura principal
