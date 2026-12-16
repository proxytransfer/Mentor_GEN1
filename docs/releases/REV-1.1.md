# REV 1.1 — Recalibração adaptativa com aprovação do mentor

## Objetivo
Transformar uma recomendação da REV 1.0 em uma nova versão nutricional revisável, sem alterar silenciosamente um plano aprovado.

## Implementação
- A análise de execução persiste o objeto numérico `trend` produzido por `adaptiveRecalibrationDecision`, incluindo percentual sugerido e justificativa.
- O mentor pode aprovar a recalibração ou registrar que manterá o plano atual.
- A recalibração só é oferecida quando o plano de origem está aprovado e existe ajuste energético válido, diferente de zero e limitado a ±5%.
- Antes de qualquer mutação, valida meta energética (500–8.000 kcal/dia) e meta proteica.
- A versão aprovada de origem é arquivada integralmente em `mealPlanHistory`.
- Uma cópia é recalculada em sete dias com distribuição por dia de treino/descanso, metas por refeição e o otimizador de porções existente.
- Reaplica o otimizador global semanal da REV 0.9 e recalcula os totais de macros.
- Preserva meta proteica progressiva, linha de base, redução exclusiva de açúcar adicionado/refinados, teto de frutas e exclusões alimentares.
- A nova versão fica como rascunho, sem `approvedAt`/`approvedBy`, e exige nova aprovação para ser disponibilizada ao participante.
- Decisão, percentual aplicado, energia anterior/nova e vínculo com a análise ficam em `plan.recalibration` no JSONB existente; nenhuma migração.

## Segurança
- Ação restrita ao mentor.
- Sem ajuste válido, meta energética ou meta proteica, não há substituição da versão atual.
- Manter o plano registra a decisão sem alterar a versão aprovada.
- A análise original e a versão anterior permanecem no histórico.

## Validação
- Compilação do script inline completo após a alteração.
- Teste isolado da função real de aprovação com dependências controladas: arquivamento, sete recalculações, energia, estado de rascunho e nova aprovação.
- Testes completos Node/browser/Android e sincronização Supabase real não são declarados aprovados antecipadamente.

## Integração e publicação
- PR #48: merged em `main`.
- Commit de integração: `5d219a3492e3ef95af5057eaf8786e36e1f6f2a2`.
- Deploy Render: `dep-dch0r76k1f9s73bbeou0` — `live`.
- Script inline completo compilado após merge.
- Função real de aprovação executada isoladamente com dependências controladas: versão aprovada arquivada, sete dias recalculados, ajuste energético aplicado, nova versão em rascunho e reaprovação exigida.

## Validação ainda pendente
Não foram executados o script completo via Node.js, teste visual em navegador/Android ou sincronização de ponta a ponta em sessão Supabase real. A publicação do serviço foi confirmada como `live`, sem inferir a partir disso a aprovação desses testes.


## Corrective patch — context-aware assessment (PR #49)

- Merged PR: https://github.com/proxytransfer/Mentor_GEN1/pull/49
- Merge commit: `934736117bea61442d4a8005645296a8b51fb5cd`
- Existing assessment answers are hidden from the default form; only unanswered fields are shown.
- Mentor can explicitly reopen all answers for review/editing.
- Partial saves preserve hidden answers and legacy keys.
- Blank baseline values for added sugar, refined carbohydrates and protein are rejected rather than stored as zero.
- Regression tests added in `scripts/test-context-aware-assessment.mjs`; inline JavaScript and isolated helper behavior were verified. Full Node runtime, mobile browser and live end-to-end sync were not executed.
