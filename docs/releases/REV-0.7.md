# REV 0.7 — Planejador nutricional por refeição

## Objetivo
O motor deixa de otimizar apenas o total diário e passa a distribuir energia e macronutrientes por refeição, respeitando horários, proximidade do treino e sinais recentes de fome/saciedade. O total energético e proteico diário continua sendo a restrição principal.

## PRESERVADO
- REV 0.5: cálculo clínico estimado, metas de redução/manutenção/ganho, progressão proteica, distribuição treino/descanso, catálogo TACO e busca de porções.
- REV 0.6: check-ins semanais, recalibração proposta pelo motor e aprovação explícita do mentor.
- Abas Alimentação e Cardápios, histórico, substituições, ajustes de porções, sincronização e dados existentes.
- Estratégia Nível 2: açúcar adicionado e carboidratos refinados continuam separados; frutas até 200 g/dia, vegetais, leguminosas e fibras preservados.
- Nenhuma migração de schema Supabase; os campos novos permanecem no JSONB `program_state.data`.

## ADICIONADO
- Horários editáveis das refeições no formato HH:MM; a quantidade de horários precisa corresponder ao número de refeições.
- Horário do treino e preferência de distribuição de energia: equilibrada, mais cedo ou mais tarde.
- Quando não há horários manuais, o motor usa horários identificados na avaliação alimentar se a quantidade corresponder; caso contrário, aplica uma grade padrão por quantidade de refeições.
- Distribuição energética por refeição: as metas individuais somam exatamente a meta do dia, incluindo correção de arredondamento.
- Proteína distribuída uniformemente entre as refeições para evitar concentrar a meta diária em uma única refeição.
- Distribuição de carboidratos com maior peso nas refeições pré/pós-treino quando o horário do treino foi informado; gorduras recebem menor participação no pós-treino imediato.
- Metas orientadoras por refeição de energia, proteína, carboidratos e gorduras, exibidas junto aos valores efetivamente calculados dos alimentos.
- Campo diário de fome/saciedade por refeição. O motor considera apenas os últimos sete dias e só aumenta em 6% o peso relativo da refeição mencionada quando há pelo menos dois registros de fome elevada (≥7/10) ou saciedade baixa (≤4/10). O ajuste é redistribuído proporcionalmente entre as outras refeições; não aumenta a energia diária.
- Busca de porções atualizada: a função objetivo considera diferença energética e proteica diária e diferenças de energia, proteína, carboidratos e gorduras em cada refeição.

## ALTERADO
- `buildMenuDay` recebe horários resolvidos por configuração.
- `optimizeMenuDayPortions` recebe metas individuais e avalia a composição de cada refeição durante a busca de 120 estados.
- As novas preferências de horário e distribuição são persistidas em `db.mealPlanSettings` e no snapshot `plan.settings`.
- A interface de Cardápios mostra metas e resultados por refeição, sem remover a visualização de totais diários.

## REMOVIDO
- Nada.

## Regras e limites
- A meta diária continua soberana: o algoritmo redistribui, não adiciona calorias.
- O ajuste de fome/saciedade só altera a proporção entre refeições; não altera o déficit, superávit ou proteína diária.
- O algoritmo não impõe jejum, não exige uma frequência específica e não presume que comer mais vezes acelere a perda de gordura.
- O horário do treino informado é aplicado como referência para os sete dias; quando a rotina varia por dia, o mentor deve ajustar a configuração antes de gerar a semana.
- Metas de carboidratos e gorduras por refeição são alvos de distribuição derivados da composição energética diária; a composição real depende dos alimentos disponíveis no catálogo e das exclusões alimentares.
- A janela de ajuste de apetite é de sete dias e requer pelo menos dois registros convergentes para evitar reagir a um único dia.
- A distribuição é heurística operacional. Não estima esvaziamento gástrico, glicemia, gasto energético durante a sessão ou tolerância gastrointestinal individual.

## Referências técnicas consultadas
1. ISSN Position Stand: Nutrient Timing (2017): proteína diária como prioridade; distribuição de proteína em intervalos aproximados de 3–4 horas e estratégias pré/pós-exercício dependentes do contexto. https://pmc.ncbi.nlm.nih.gov/articles/PMC5596471/
2. ISSN Position Stand: Protein and Exercise (2017): doses por refeição em torno de 20–40 g ou 0,25–0,40 g/kg e distribuição ao longo do dia. https://pmc.ncbi.nlm.nih.gov/articles/PMC5477153/
3. Diretriz Brasileira de Nutrição Esportiva (2025): carboidratos devem ser individualizados conforme objetivo, carga e feedback do treino; recuperação e janela entre sessões importam. https://www.scielo.br/j/jpe/a/RJ9gMsLgCcVPkspNVYSFsjk/
4. Liu et al. (2024), JAMA Network Open: revisão/meta-análise de 29 ensaios; distribuição calórica mais cedo mostrou efeito pequeno e de certeza limitada, reforçando que o perfil horário é preferência/estratégia, não regra universal. https://doi.org/10.1001/jamanetworkopen.2024.42163
5. Schoenfeld & Aragon (2018): discussão sobre dose proteica por refeição e distribuição diária. https://doi.org/10.1186/s12970-018-0215-1

## Verificação executada
- JavaScript inline compilado com `new Function`: PASS.
- Suíte completa do motor nutricional executada contra o `index.html` real extraído do GitHub em runtime isolado: PASS.
- Validador de regressão inline executado contra o mesmo HTML: PASS.
- Testes de horário válido/inválido, soma de metas energéticas, soma da proteína diária, prioridade pré/pós-treino e sinal de apetite repetido: PASS.
- Verificação de IDs HTML duplicados: pendente no checkpoint de integração.
- Node.js real no repositório, navegador de produção, Android e sincronização real Supabase: não executados nesta etapa.

## Estado de integração
- Branch: `feat/per-meal-nutrition-planner-rev-0-7`
- PR #44: merged — https://github.com/proxytransfer/Mentor_GEN1/pull/44
- Commit de integração: `a38c5b79d7ff62fd413a5c33b03a679fb914a8f6`
- Render deploy `dep-dcgus9lbedkc73c54p50`: `live`.
