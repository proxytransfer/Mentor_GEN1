# REV 0.9 — Respostas rápidas, metas energéticas e aprovação

## PRESERVADO
- Respostas antigas da avaliação, inclusive o campo legado `meals`.
- Motor de geração semanal, histórico, macros, sincronização e estrutura de abas.
- Aprovação exclusiva do mentor.

## ADICIONADO
- Seleção visual de 1 a 8 refeições; grava o valor numérico em `foodAssessment.mealsPerDay`.
- Seleção de 0 a 7 dias de treino.
- Escalas rápidas de fome e saciedade (0–10) e escolha da refeição de maior fome.
- Atalhos energéticos por objetivo: redução (1.000, 1.100, 1.200, 1.300, 1.400 kcal) e ganho (3.000, 4.000, 5.000, 8.000, 10.000 kcal).
- Confirmação de revisão profissional para aprovar metas até 1.200 kcal/dia, abaixo de 1.500 kcal para perfil masculino, a partir de 5.000 kcal/dia ou fora da faixa de 70%–130% do gasto total estimado (quando calculado).
- Sessão do mentorado em modo somente leitura: não gera nem aprova, e só vê cardápio após aprovação.

## ALTERADO
- A pergunta antiga de refeições em texto livre deixa de ser solicitada; o dado antigo permanece armazenado e pode continuar alimentando a leitura de horários legados.
- Limite de entrada do campo energético ampliado para 10.000 kcal/dia, sem transformar esse valor em recomendação. Para 8.000–10.000 kcal, a interface avisa que o catálogo/otimizador pode não atingir a meta; o usuário deve conferir o total e a diferença reais do cardápio.
- Cardápios em rascunho não são exibidos ao mentorado.

## REMOVIDO
- Nenhum dado persistido ou módulo existente foi removido.

## Validação
- Sintaxe JavaScript verificada por compilação com `new Function`.
- Testes visuais no Android e teste real com sessões distintas de mentor/mentorado ainda precisam ser realizados na aplicação publicada.
