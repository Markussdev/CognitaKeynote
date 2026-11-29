# Cognita Keynote — Validação e entendimento do público-alvo

Versão 0.2 — roteiro e storyboard da cena `validation`. Complementa `AVALIACAO.md`, `ROTEIRO.md` e `STORYBOARD.md`; substituir somente as três batidas da cena de validação. Mantém 45 segundos (00:40–01:25 do pitch), avanço manual e IDs existentes. Não é uma certificação pedagógica nem uma comprovação de eficácia.

## 1. Evidências disponíveis e limites

| Evidência | O que sustenta | O que não sustenta |
|---|---|---|
| Reunião presencial Ruaké/UFPA, 16/09/2026, 14h30–17h50 (aprox. 3h20, frente a 30 min inicialmente previstos) | Pesquisa qualitativa primária, escuta de professores/pesquisadores, questionamento de premissas e revisão conceitual | Validação científica, aprovação institucional, parceria formal, teste direto com crianças |
| Reunião com psicopedagoga do Espaço Natividade, 19/11/2026 (relato anterior da equipe) | Segunda rodada de orientação pedagógica; recomendações para melhorar experiência e acompanhamento | Implementação de todas as sugestões, aprovação clínica, teste com crianças |
| Apresentações do Mundo SENAI (relato da equipe) | Divulgação, demonstração pública e contato com visitantes | Número de participantes, faixa etária, resultados de aprendizagem ou validação com usuários finais, sem registros adicionais |
| Interfaces do produto (deck atual, p. 7–8; gravações e código a confirmar) | Existência de representações de tutor, família, criança e perfil de aprendizagem | Integração ponta a ponta de todas as funções, eficácia pedagógica ou causalidade de cada mudança |

Fonte principal: registro estratégico da reunião Ruaké/UFPA, seções 1–3, 4.3, 6 e 10 (arquivo enviado em 29/11). O documento separa relato, interpretação e hipótese. Para Espaço Natividade, usar as anotações relatadas anteriormente pela equipe e a imagem enviada; a data e recomendações constam de relato, não de ata assinada. Para Mundo SENAI, não há contagem, datas detalhadas ou registros de público neste conjunto.

## 2. Tese da cena

**A pesquisa mudou a forma de conceber a aprendizagem no Cognita: de exercícios relativamente padronizados para um ciclo de conhecimento da criança, adaptação, mediação, observação e aprendizado contínuo.**

Não afirmar que a reunião criou todas as funcionalidades ou que o sistema inteiro foi refeito em setembro. O antes/depois é uma representação conceitual do próprio registro. A cena de aplicabilidade demonstra depois quais partes já existem e funcionam.

### Aprendizados e vínculo com o produto

| Aprendizado | Decisão/concepção | Evidência para a tela | Status |
|---|---|---|---|
| Diagnóstico, idade e suporte não bastam para definir como alguém aprende; referência “Um olhar sobre mim” | Perfil centrado na pessoa, seus interesses, comunicação e necessidades | Captura real de perfil de aprendizagem, destacando somente campos existentes | Interface de perfil aparece no deck; conferir campos e vínculo com a reunião antes de afirmar implementação |
| O adulto faz parte do processo, não é apenas administrador | Tutor/professor/responsável como mediador; tecnologia organiza o ciclo | Interfaces reais de tutor e criança; roteiro pedagógico se existente | Diretriz registrada; demonstrar apenas os recursos verificados |
| Atividades precisam admitir diferentes formas de apresentação e observação | Moldes reutilizáveis, orientação ao adulto e adaptações | Exemplo real de atividade e seus controles, se disponíveis | Hipótese e direção de produto; confirmar adaptação real no código |
| Acertos não capturam tudo; feedback de adultos é relevante | Registrar habilidades, apoio, reação e observação | Histórico/registro reais, se existirem | Categorias específicas ainda não validadas no registro Ruaké |
| Recomendações psicopedagógicas: textos curtos, pausas, alternância de atividades/jogos, histórico, monitoramento e feedback de erros | Melhorar clareza, ritmo e acompanhamento | Exibir recomendações como síntese, não citação literal; associar a recurso apenas se confirmado | Recomendações relatadas; implementação posterior não comprovada |

Para 45s, priorizar os dois primeiros aprendizados, sem transformar a cena em catálogo de recomendações. O terceiro e o quarto são úteis na aplicabilidade ou arguição.

## 3. Roteiro de dois canais (45s)

| ID / tempo relativo | Fala sugerida (porquê) | Tela (evidência) | Deixa |
|---|---|---|---|
| `validation.listen` / 0–15s | “Para entender esse público, fomos à UFPA. Uma conversa prevista para meia hora virou mais de três horas de discussão com professores e pesquisadores, que nos fizeram repensar a proposta.” | Foto da apresentação presencial dominante; foto coletiva em seguida ou composição lateral. Legendas: Ruaké / UFPA, 16/09/2026, ~3h20 de diálogo. | Após contextualizar problema, avançar antes de iniciar a fala. |
| `validation.learning1` / 15–30s | “Aprendemos que o diagnóstico não define como uma criança aprende. Por isso, passamos a colocar suas características e o olhar do mediador no centro da experiência.” | Diagrama conceitual antes/depois: atividade pronta → resposta → progresso; transforma-se em Conhecer → Adaptar → Mediar → Observar → Aprender. Inserir recorte real do perfil somente se legível e confirmado. | Avançar em pausa após “repensar a proposta”. |
| `validation.learning2` / 30–45s | “Também ouvimos uma psicopedagoga sobre clareza, pausas e acompanhamento, e apresentamos o Cognita no Mundo SENAI. Nosso próximo passo é testar esse ciclo com o público-alvo em pilotos acompanhados.” | Foto da reunião online, rótulo Espaço Natividade, recomendações em três palavras: Clareza · Pausas · Acompanhamento. Mundo SENAI: usar foto de apresentação se disponível; por ora, captura da página institucional com rótulo “material de demonstração”. Rodapé: orientação de especialistas e demonstrações; pilotos a realizar/documentar. | Avançar após “centro da experiência”. |

Falas sugeridas, aproximadamente 80–90 palavras; ensaiar com as pausas e ajustes da equipe. Se houver testes com crianças já realizados e documentados, substituir o trecho de pilotos pela descrição real, incluindo público, método e limitações. Não inferir que a ausência de evidências signifique que não houve teste. Não afirmar que a escuta ocorreu antes do primeiro desenvolvimento: o produto já foi apresentado na reunião.

## 4. Storyboard técnico para GSAP

- Palco 1920×1080; tokens do Cognita; área segura; fonte local. A evidência fotográfica é protagonista, não fundo decorativo.
- `validation.listen`: foto da apresentação presencial em formato amplo, preservar tela e pessoas; foto coletiva como segunda evidência ou composição lateral. Data e duração legíveis. Não usar cronômetro animado de vários segundos; o número é estável.
- `validation.learning1`: substituir fotografias por diagrama com rótulo “Evolução da concepção pedagógica”. Entrada curta do fluxo antigo, transformação para o ciclo atual por FLIP ou fade (opcional); manter o mediador visível. Caso não caiba a interface real com boa leitura, deixar a prova do produto para `applicability.profile`.
- `validation.learning2`: captura do Meet com foco no compartilhamento e na conversa, sem código da sala, URLs ou controles desnecessários; usar CSS crop e ocultação dos elementos de identificação técnica. Recomendações em palavras-chave, não aspas. Mundo SENAI: foto real de apresentação se disponível; caso contrário, a captura do site funciona apenas como material de demonstração, não como foto do evento. Estado final mantém evidências e status da validação.
- Duração de movimento sugerida 350–650 ms; transições antes de frases-chave, nenhum autoplay entre batidas. Não inventar contador de participantes, parceiros ou validações.
- Imagens locais, sem requisições externas. Confirmar autorização de uso público das fotos e ocultar dados pessoais/identificadores desnecessários. Não usar dados de crianças reais nas telas do produto.
- Fallback: três estados estáticos equivalentes, com as mesmas legendas e status; exportar para PDF de emergência.

## 5. Assets (pasta plana)

Arquivos fornecidos, copiados sem edição no pacote; nomes sugeridos abaixo são os nomes incluídos no ZIP. Se o projeto usar outro caminho, manter a convenção existente e ajustar URLs. O pacote usa `public/assets/` para cópia automática pelo Vite.

| Nome local | Original | Uso |
|---|---|---|
| `validacao-ruake-grupo.png` | image(20261129-175202).png | Foto coletiva, evidência complementar |
| `validacao-ruake-apresentacao.png` | image(20261129-175208).png | Foto principal da apresentação presencial |
| `validacao-espaco-natividade.png` | image(20261129-175233).png | Reunião online; ocultar código da sala e controles |
| `validacao-site-demonstracao.png` | image(20261129-175257).png | Captura da landing page; não comprova por si só as sessões do Mundo SENAI |

Pendentes: foto/vídeo de apresentação efetivamente realizada no Mundo SENAI (se houver); captura real do perfil e/ou roteiro do tutor; registro de recomendações do Espaço Natividade; dados de testes diretos/pilotos, caso existam; autorização das imagens. Não usar logos institucionais como indicação de parceria formal.

## 6. Cobertura da rubrica

- Entendimento do público-alvo: pesquisa primária qualitativa com profissionais, profundidade da entrevista, clareza da apresentação e aprendizado gerado. Entrevista com crianças/famílias não comprovada neste conjunto.
- Criatividade e inovação: conexão entre aprendizados e concepção do produto; demonstração de implementação na aplicabilidade; comparação com concorrentes permanece na cena `innovation`.
- Impacto na comunidade: atuação local em Belém e contato com a UFPA; valor educacional proposto, não impacto medido. O contexto regional precisa aparecer também na problemática e no modelo de acesso.
- Protótipo: fotos e relatos sustentam exposição e orientação de especialistas; a prova funcional cabe a `product`/`applicability`. Validação com público-alvo final continua pendente de evidência específica.

## 7. Critério de aceitação

O avaliador deve conseguir responder: com quem a equipe conversou, o que descobriu, o que mudou na proposta e o que ainda precisa ser testado. Deve distinguir orientação de profissionais de evidência de aprendizagem com crianças. Nenhuma atribuição a entrevistado como citação literal sem registro; nenhuma promessa de eficácia, parceria ou implantação sem prova. A cena termina em 45s e prepara a demonstração, sem duplicá-la.
