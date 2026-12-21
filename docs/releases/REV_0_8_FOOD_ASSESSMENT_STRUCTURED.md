# REV 0.8 — Avaliação alimentar estruturada e objetivos bidirecionais

## PRESERVADO
- Todas as chaves existentes de `foodAssessment` e `dailyFoodCheckins`.
- Respostas já registradas; a coleta continua mesclando os campos visíveis com o objeto anterior.
- Autosave local, sincronização Supabase, revisão de respostas e fluxo de aprovação do mentor.
- Planejamento de seis semanas, catálogo nutricional e registros de refeições.

## ADICIONADO
- Objetivo alimentar estruturado: redução de gordura, ganho de massa ou manutenção/recomposição.
- Quantidade de refeições por dia em campo numérico (1–8).
- Horários em campo próprio, aceitando lista HH:MM.
- Tipo de treino em seleção estruturada, dias por semana em campo numérico e horário em campo de hora.
- Renderizador de questionário compatível com select, number, time, text e textarea.

## INTEGRAÇÃO
- O número de refeições da avaliação alimenta `settings.meals`, `buildMenuDay` e a distribuição diária.
- Horários da avaliação alimentam `resolveMealTimes`.
- Objetivo e treino alimentam o motor quando não houver configuração manual explícita.
- Configurações escolhidas diretamente no planejador passam a ter precedência e não são sobrescritas pela avaliação.

## ALTERADO
- O campo antigo `meals` permanece intacto como resposta textual legada; o novo `mealsPerDay` estruturado tem precedência.
- Campos manuais do planejador passam a registrar flags explícitas para separar preferência do mentor de respostas da avaliação.

## REMOVIDO
- Nada.
