# Cognita Keynote

Apresentação de palco do Cognita Hub para o Desafio Liga Jovem 2026, feita em Vite, JavaScript vanilla e GSAP. Roda 100% local: sem internet, sem Supabase e sem CDN.

> Quem fala explica o porquê. A tela mostra que é verdade.

## Rodar

```powershell
npm install          # uma vez, com internet
npm run dev          # desenvolvimento: http://127.0.0.1:5180/?motion=on#applicability.profile
npm run build        # gera dist/
npm test             # testes unitários (node:test)
npm run smoke        # teste em navegador real sobre o dist (Edge/Chrome headless)
```

### No dia (sem internet)

1. Antes de viajar, rode `npm install` e `npm run build`. Copie a pasta inteira (com `node_modules` e `dist`) para um pendrive.
2. No notebook do pitch, dê dois cliques em `iniciar-keynote.cmd`. Ele serve o `dist/` em `http://127.0.0.1:4180/?motion=on` (se a porta estiver ocupada, usa a próxima livre) e abre o navegador.
3. Pressione **F** para entrar em tela cheia.

Se precisar:
- `iniciar-keynote.cmd -SemMovimento`: modo estático.
- `iniciar-keynote.cmd -SemFotos`: Validação sem fotografias, se a autorização de imagem não vier.
- `iniciar-keynote.cmd -Verificar`: só testa se o servidor sobe.

Não abra o `index.html` com duplo clique (`file://`): módulos ES não funcionam assim.

## Teclas

→ / PageDown / Espaço avançam · ← / PageUp voltam · Home / End · número da cena (1–8) e depois Enter saltam · R refaz a animação da batida · F tela cheia · B ou . tela preta (Esc desliga).

## URL

- `#applicability.adapt` abre direto nessa batida (o reload mantém a posição).
- `?motion=on` / `?motion=off` força animação ou modo estático. O padrão segue o Windows: o notebook do pitch está com "Efeitos de animação" desligados, por isso o atalho usa `?motion=on`.
- `?fotos=off` troca as fotos da Validação pela composição textual equivalente.

## Cenas prontas

Validação (3 · 45 s), Aplicabilidade (6 · 85 s) e Viabilidade financeira (7 · 60 s). As demais são provisórias. Os números financeiros vêm só de `src/scenes/finance/finance.json`: se uma premissa mudar, regenere o JSON a partir da planilha, sem editar valores à mão.
- `?debug` mostra um HUD com a batida atual e o cursor do mouse.

## Documentos

- `CLAUDE.md`: instruções permanentes do agente.
- `docs/IMPLEMENTACAO.md`: arquitetura, o que é real e o que é representação, divergências e testes.
- `docs/ASSETS.md`: inventário de assets, origem e pendências.
- `docs/ROTEIRO.md`, `STORYBOARD.md`, `AVALIACAO.md` e os demais: narrativa e rubrica.
