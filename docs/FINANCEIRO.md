# Cognita Keynote — Financeiro | complemento v0.2

Fonte: Declaração de Escopo v2.2 (26/11/2026), seções 2, 5–13; Fluxo de caixa — Cognita Hub (1).xlsx, abas Fluxo 12 meses, Premissas, Ponto de equilíbrio; matriz de riscos v1.xlsx, abas Riscos Macroprocesso e Plano de Ação. Conferência interna dos documentos, sem auditoria contábil ou validação comercial externa. Este documento complementa a cena `finance` de ROTEIRO.md e STORYBOARD.md sem mudar as demais cenas ou os 60 segundos destinados a ela. `finance.json` é a fonte de dados local para implementação; copiar para `src/scenes/finance/` e importar no JS. Não modificar os documentos financeiros originais.

## Argumento principal

O software dilui custos fixos; o trabalho humano continua sendo necessário e tem custo. A equipe aprendeu isso e separou licença tecnológica de mediação. No B2B, a instituição oferece sua própria equipe; no B2C, tutoria financiada depende de patrocínio ou contratação separada. Preços propostos: Família Plus R$ 39,90/mês, Starter R$ 399/mês (até 20 crianças), Growth R$ 699/mês (até 50). B2G é perspectiva de expansão. Patrocínio não é receita confirmada. Não apresentar bolsa pessoal do Santander como pagamento contratado de professores.

## Roteiro fala | tela (60 segundos, avanço manual)

| ID / tempo | Fala sugerida | Tela / evidência |
|---|---|---|
| finance.learning / 0–13s | Começamos calculando a tecnologia, mas descobrimos que uma hora de tutoria já custa mais do que a licença institucional rende por criança. Por isso, separamos o software da mediação. | R$ 17,94 líquidos por criança no Starter lotado versus R$ 25,65/h de tutor (referência sem encargos). Rótulos e unidades explícitos. Transição para escola + mediador. |
| finance.revenue / 13–28s | A escola licencia a plataforma e usa seus educadores. Famílias podem assinar recursos avançados, e pretendemos buscar patrocinadores para financiar a tutoria de quem precisa. | Fluxo de pagadores: escola → licença; família → assinatura; patrocinador proposto → coorte. B2B R$ 399–699/mês; B2C R$ 39,90/mês. Preços em validação. B2G em perspectiva. |
| finance.costs / 28–43s | Projetamos cerca de mil e quatrocentos reais em custos fixos mensais na operação web. Consideramos taxas, impostos e reservamos dez por cento do resultado positivo para imprevistos. | R$ 384,88 web + e-mail + R$ 1.000 provisão estimada = R$ 1.384,88/mês. Stripe 3,99% + R$ 0,39 por cobrança; imposto 6% condicional; reserva 10% do resultado positivo. Equilíbrio: 39 famílias OU 4 escolas Starter, sem tutoria própria paga. |
| finance.cash / 43–60s | Partindo de uma escola e dez famílias, projetamos resultado mensal positivo no terceiro mês e saldo acumulado positivo no quarto. Ao fim do ano, o cenário aponta vinte e três mil reais após a reserva, condicionado à aquisição prevista e ao custeio externo da tutoria. | Gráfico real de saldo acumulado M1–M12 do JSON. Mostrar M2 −R$ 986,55; M4 R$ 50,17; M12 R$ 23.443,19; reserva R$ 2.714,42. Legenda permanente: projeção web; +10 famílias líquidas/mês, +1 escola/2 meses; 6% de imposto; tutoria fora do caixa. |

Não colocar a fala inteira no palco. Use rótulos curtos e mantenha as premissas legíveis. Animações de entrada terminam antes da frase-chave. Não automatizar avanço. Reservar detalhamento para arguição; ensaiar a fala acima com cronômetro.

## Reconciliação e alertas

- `Fluxo 12 meses!B14:M26`: receita bruta anual R$ 47.880; gateway R$ 2.230,99; imposto R$ 2.872,80; fixos R$ 16.618,60; reserva R$ 2.714,42; saldo acumulado após reserva R$ 23.443,19. Pequena diferença de centavos ao somar valores arredondados é normal. M12 tem 6 escolas e 120 famílias, não clientes atuais.
- M3 é primeiro resultado mensal positivo (+R$ 358,50), M4 é primeiro saldo acumulado positivo (+R$ 50,17). Saldo inicial da planilha é zero; o déficit máximo de R$ 986,55 em M2 exige capital de giro de pelo menos esse montante no modelo, mais margem para custos não previstos. Não chamar de investimento recebido ou recuperado. Se informar saldo com aporte inicial, recalcular e distinguir resultado acumulado de caixa disponível.
- `Premissas!B15` está FALSE: custos mobile desativados. Web + e-mail = R$ 384,88, provisão = R$ 1.000 (estimativa). Escopo inclui mobile em cenário diferente: R$ 1.439,42/mês com rateio de lojas, 41 famílias ou 5 escolas a 6%. Taxa anual e desembolso real são diferentes do rateio. Não misturar cenários.
- `Ponto de equilíbrio!D8`: 39 famílias. 4 escolas calculadas por teto(1384,8833 / (399 × (1−0,0399−0,06)−0,39)). Não inclui tutoria paga pelo Cognita. R$ 1,38 por usuário é só rateio de fixos em mil usuários, não custo integral por criança nem capacidade técnica comprovada.
- O próprio escopo condiciona 6% ao Fator R e orienta consulta contábil. A planilha não demonstra folha suficiente; provisão de R$ 1.000 não substitui essa demonstração. A fórmula usa receita mensal anualizada como aproximação, não apuração fiscal real. Sensibilidade ilustrativa recalculada com 15,5% fixos, sem mudar outras premissas: saldo final R$ 19.330,50, reserva R$ 2.278,51, saldo acumulado positivo no M5, 44 famílias ou 5 escolas para equilíbrio web. Não é garantia de enquadramento; confirmar com contador e detalhar folha/encargos. O JSON registra os dois cenários separadamente.
- O custo-hora R$ 25,65 é referência do escopo, não custo de contratação integral. Uma hora por mês para 50 crianças custaria R$ 1.282,50 apenas em horas. O patrocínio direto com Santander ou outros financiadores é proposta não negociada; bolsa estudantil pública não obriga o estudante a trabalhar. Sem patrocínio, não prometer tutoria gratuita universal; usar mediação da instituição, oferta separada ou limitar vagas subsidiadas conforme recursos.
- Preços, aquisição, retenção, capacidade e custos operacionais precisam de validação. Os valores de fornecedores e câmbio são os adotados nos documentos, não preços verificados hoje.

## Riscos e arguição

A matriz atribui R01 (dependência de professores voluntários/parceiros) 64 e R08 (dependência de parceiro/financiador) 63, os maiores índices inerentes. Mitigação proposta: diversificar parceiros, manter substitutos, limitar novas vagas à capacidade financiada, acompanhar concentração por parceiro. R04 (privacidade), R06 (indisponibilidade), R07 (escala) têm 50 cada; R02 (custos), R03 (serviços gratuitos), R05 (adesão) 40 cada; R09 (adequação de atividades) 27; R10 (recursos para expansão/imprevistos) 24. São avaliações internas, não probabilidades percentuais. Manter a matriz detalhada para arguição, não mostrar os dez riscos no pitch.

## Implementação

Importar `finance.json` como módulo local. Usar a série `months[].accumulatedBalance` para barras com linha zero; valores negativos abaixo dela. Rótulos M1–M12 e eixo em R$. Não trocar por `monthlyResult` nem suavizar números. A reserva é separação de caixa, não despesa operacional; mostrar separadamente. No slide final, identificar cenário e premissas, sem sugerir faturamento comprovado. Se a equipe alterar qualquer premissa, atualizar a planilha e regenerar o JSON antes da apresentação. Não editar valores à mão no CSS ou na timeline.
