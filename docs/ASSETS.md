# Cognita Keynote — Inventário de assets

Atualizado em 30/11/2026 (V2). Pasta única e plana: `cognita-keynote/assets/` (sem subpastas, sem `public/`).

## Como os assets entram no build

- `src/assets.js` importa `assets/*` com `import.meta.glob` (Vite). Em dev, os arquivos são servidos direto. No build, cada um vira `dist/assets/<nome>-<hash>.<ext>`.
- Uso no código: `asset('nome-do-arquivo.ext')`. Se o arquivo faltar, `asset()` lança um erro com o nome.
- A lista de arquivos exigidos fica em `src/assets-required.js`. O `npm test` confere essa lista contra o disco, verifica se a pasta continua plana e se nenhum arquivo passa de 2 MB.
- Fontes: `@fontsource/atkinson-hyperlegible` e `@fontsource/baloo-2` (npm, licença SIL OFL 1.1). São empacotadas no build. Não usamos Google Fonts nem CDN.
- Para regenerar as cópias vindas do Hub, rode `node scripts/consolidar-assets.mjs`. O script lê `../cognita-hub`, grava somente em `assets/` e usa o `sharp` já instalado no Hub.

## Em uso (cena applicability)

| Arquivo em `assets/` | Origem | Tratamento | Uso | Autorização |
|---|---|---|---|---|
| `atividade-dino-0.webp` … `atividade-dino-7.webp` | `cognita-hub/assets - Atividades/dinossauro.png` … `dinossauro7.png` (1254 px) | WebP com 360 px de largura, q90 (~13 KB cada) | Tema "dinossauros" do molde contar (casca infantil) | Asset do próprio produto |
| `mascote-gato-matematico.webp` | `cognita-hub/public/assets/gatomatematico-sem-fundo.png` | WebP 560 px | Acolhimento do Modo Criança | Marca/mascote do produto |
| `mascote-gato-plaquinha.webp` | `cognita-hub/public/assets/gato-plaquinha.png` | WebP 560 px | Mascote no topo da casca | Marca/mascote do produto |
| `cognita-icone.webp` | `cognita-hub/public/assets/logo-icon-transparent.png` | WebP 256 px | Topo do painel da família; favicon | Marca do produto |
| `emblema-contar.webp` | `cognita-hub/public/assets/trilha/emblemas/contar.webp` | Cópia sem alteração | Reservado para o card "Experiência" (ainda não visível) | Asset do produto |
| `cognita-logo-horizontal-trim.png` | Já estava na pasta; é idêntico (md5) a `cognita-hub/public/assets/brand/cognita-logo-horizontal-trim.png` | Original | Rail do workspace do tutor; logo da revelação do produto (`product.ecosystem`) e do posicionamento (`innovation.position`) | Marca do produto |
| `rosetas-maracaja (1).svg` | Já estava na pasta; é idêntico a `cognita-hub/public/assets/brand/rosetas-maracaja.svg` | Original, sem renomear | Textura discreta do rail (só sobre o fundo ameixa, nunca atrás de texto essencial) | Marca do produto |

## Em uso (cena intro)

| Arquivo em `assets/` | Origem | Tratamento | Uso | Autorização |
|---|---|---|---|---|
| `cforce-emblema-recorte.webp` | `cognita-hub/public/assets/brand/cforce-emblema.png` | Recorte pela caixa da transparência (alfa > 8) e WebP de 640 px (576×791, ~41 KB), via `scripts/consolidar-assets.mjs` | Emblema da abertura (`intro.origin`), que vira a assinatura "C-FORCE · Belém, Pará" | Marca da equipe |
| `cognita-logo-horizontal-trim.png` | ver acima | Original | Revelação da marca na abertura | Marca do produto |

## Em uso (cena validation) — autorização de imagem PENDENTE

As fotos só entram com autorização confirmada pela equipe. Até lá, ficam registradas como `autorizacao: 'pendente'` em `src/data/validacao.js`. Se a autorização não vier, apresente com `?fotos=off`: cada moldura vira uma composição textual com as mesmas informações, e o teste de fumaça cobre esse modo.

| Arquivo | O que é | Uso | Tratamento | Pendência |
|---|---|---|---|---|
| `ruaké.jpg` (1280×597) | Foto **coletiva** da reunião Ruaké/UFPA (equipe + professores e pesquisadores) | `validation.listen`, protagonista | Original, `object-fit: cover` em 1120×522 | Autorização de imagem de todas as pessoas. A foto da "apresentação presencial" citada no VALIDACAO.md (`validacao-ruake-apresentacao.png`) **não está no disco** |
| `EspaçoNatividade.jpg` (1600×899) | Captura do Google Meet (tela do Cognita compartilhada + participantes) | `validation.learning2` | **Recorte via CSS** (`recorte` em `validacao.js`: x 16, y 92, 1572×642) que exclui a hora, o código da sala, o aviso "meet.google.com está a partilhar" e a barra de controles. Teste automatizado confere os limites | Autorização da psicopedagoga (rosto visível) e da equipe |

## Já na pasta, ainda sem uso

| Arquivo | Provável cena | Pendência |
|---|---|---|
| `cforce-emblema.png` (idêntico a `public/assets/brand/cforce-emblema.png`, 1254 px) | closing | A abertura usa a cópia recortada `cforce-emblema-recorte.webp` (o `-trim` do Hub tem só 211×288, pouco para o palco). O original fica preservado. |
| `equiep.jpg` (1280×597) | validation (página 3) | Parece ter sido feita **na mesma sala da reunião Ruaké** (mesma lousa e camisetas), com a equipe ouvindo. **O deck original da equipe usa esta foto na página da pesquisa** (V2, 30/11), o que reforça a origem. Ainda falta autorização. Nome com erro de digitação; propor uma cópia `equipe-ruake-escuta.jpg` quando for usada. |

### V2 — em uso (30/11/2026)

| Arquivo | Origem | Tratamento | Uso |
|---|---|---|---|
| `Pará.jpg`, `Brasil.jpg` | equipe | originais, 52 px de altura com borda fina | moldura da abertura e do encerramento |
| `Selo-DLJ-1.png` | equipe | original | moldura (Desafio Liga Jovem) |
| `senai-logo-recorte.webp` | `assets/senai1.png` (versão oficial: caixa azul, letras brancas) | recorte da margem transparente, 520 px (`consolidar-assets.mjs`); **não recolorido** | moldura (SENAI) |
| `ODS4.png`, `ODS10.jpg` | equipe | originais | cena 5 (Solução): alinhamento, não certificação |
| `ufpa.png` | equipe | original, sobre placa clara | cena 3 (Pesquisa), em "Quem ouvimos": interlocutor, sem sugerir parceria |
| `espaco-natividade-logo.webp` | `assets/Espaco_Natividade.png` (2428 px, 920 KB) | recorte + 640 px (50 KB) | cena 3, mesmo critério |
| `mascote-aceno.webp` | `cognita-hub/public/assets/mascot-hero-wave.png` | recorte + 720 px | cena 12 (encerramento) |
| `mascote-gato-matematico.webp` | (já existia) | — | também na faixa de identidade da cena 4 |

Originais preservados: `SENAI.png` (azul sobre transparente, some no fundo escuro; não usado), `senai1.png`, `Espaco_Natividade.png`.

**Fotos:** a Pesquisa só mostra foto marcada `true` em `src/config/equipe.js` (`FOTOS_AUTORIZADAS`). Hoje nenhuma está marcada, então a cena usa a composição sem foto. `?fotos=on` mostra todas, só para prévia de ensaio; `?fotos=off` desliga todas.

**Contorno do Pará:** não é arquivo de imagem. Vem da API de malhas do IBGE, baixado uma vez, simplificado e embutido como SVG em `src/data/para-mapa.js` (cena 4).

**Foto ainda fora da pasta:** a foto do meio da página 3 do deck (apresentação diante da TV) é a "apresentação presencial" que o VALIDACAO.md citava. No PDF ela está embutida numa montagem da página, com ~300 px e o brilho do Canva, e não serve para o palco. Pedir o original se a equipe quiser usá-la.

## Candidatos no Hub, não copiados (escolher quando a cena for construída)

- `public/assets/trilha/mascote/{guia,planejar,comemorar}.webp` (480 px): mediação/encerramento.
- `public/assets/mascot-hero-wave.png`, `apps/mobile/src/assets/mascot/astronaut-explore.webp`: intro/closing (o mascote só entra se a equipe quiser; na home ele saiu do hero).
- `apps/mobile/src/assets/cap1/*`, `apps/mobile/src/assets/space/*`: trilha infantil (cena product).
- `public/assets/public-shots/*.png`: **não usar como prova de funcionalidade.** São ilustrações de marketing e divergem do código atual. Exemplos: "O que ajudou durante a atividade?" e "Pista visual / Instrução curta" não existem no registro de sessão real. Também usam o nome "Mateus", que o ROADMAP pede para confirmar como fictício.
- `public/assets/mundo-senai/desafio.png`: arte oficial do Desafio Liga Jovem, sem alteração. `qrcode.jpg` **não** entra (CLAUDE.md: sem QR codes).

## Encontrados fora do workspace (não copiados)

Ficam em `C:\Users\marku\Downloads`. Confirmar com o humano antes de trazer qualquer um. A pasta também tem documentos pessoais, que não entram na keynote.

| Arquivo | Possível uso |
|---|---|
| `Cognita-Tutor-22s-sem-OBS.mp4`, `Cognita-Responsavel-sem-OBS.mp4`, `Cognita-Tutor-cortado.mp4` | Só backup opcional de contingência (CLAUDE.md §10). A demo principal é programada. |
| `Regulamento Desafio Liga Jovem - 4ª Edição V1.pdf` | Confirmar o tempo oficial do pitch (a meta de 5:00 vem do planejamento). |
| `Badges_HT_SESI_SENAI.pdf`, `SENAI - HT.pdf` | Possível fonte de logos SENAI/SESI. Só usar com autorização e sem sugerir parceria. |
| `Fluxo de caixa — Cognita Hub (1).xlsx`, `Declaracao_de_Escopo_-_F1_AMZ_v2.2 (1).docx` | Fontes do FINANCEIRO.md / `finance.json` (cena finance e defesa). |
| `matriz de riscos v1.xlsx` | Fonte de `src/data/riscos.js` (telas de Riscos do modo defesa). Lida, não copiada. |

## Faltando (registrar quando chegar)

- Logos SENAI/SESI e Liga Jovem **autorizados**, em arquivo (não baixar da internet).
- Fotos das apresentações do Mundo SENAI, se houver. Hoje a batida `validation.learning2` usa uma composição textual provisória no lugar delas.
- Autorização de uso das fotos de adultos: Ruaké/UFPA, Espaço Natividade e equipe.
- Dos quatro `validacao-*.png` citados no VALIDACAO.md §5, existem no disco apenas os equivalentes da foto coletiva (`ruaké.jpg`) e do Meet (`EspaçoNatividade.jpg`). Faltam a foto da apresentação presencial e a captura do site.
- ~~Matriz de riscos~~: lida de `Downloads/matriz de riscos v1.xlsx` e transcrita em `src/data/riscos.js` (modo defesa). A planilha não foi copiada.
