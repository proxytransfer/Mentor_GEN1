# REV 0.6 — Recalibração adaptativa semanal

## Objetivo
Evoluir o planejador de cardápios para um ciclo de feedback semanal, usando peso, medidas, adesão alimentar, desempenho e recuperação. A recalibração produz uma proposta explícita; não modifica silenciosamente planos aprovados.

## PRESERVADO
- REV 0.5: motor Mifflin–St Jeor, três objetivos, distribuição treino/descanso, catálogo TACO, otimização de porções e progressão proteica de seis semanas.
- Aba Alimentação, registros diários, Cardápios, histórico, sincronização Supabase e fluxo de aprovação.
- Planos aprovados e histórico anterior. A geração de uma nova versão arquiva o plano anterior antes de gravar o novo rascunho.
- Regras Nível 2: açúcar adicionado e carboidratos refinados são controlados separadamente; frutas, vegetais, leguminosas e fibras permanecem preservados.

## ADICIONADO
- Check-in semanal persistido em `db.weeklyCheckins`: peso, cintura, quadril, adesão alimentar, desempenho percebido, recuperação e observações.
- O peso do check-in também atualiza o registro de peso do dia, preservando os demais campos desse registro.
- Histórico de check-ins com preenchimento dos campos ao reabrir a data.
- Motor de decisão `adaptiveRecalibrationDecision`:
  - exige duas avaliações separadas por pelo menos sete dias;
  - calcula variação de peso e ritmo semanal;
  - compara cargas médias dos exercícios coincidentes em duas janelas consecutivas de 14 dias, usando os registros reais de exercícios/carga já existentes;
  - considera a mudança de cintura, adesão, desempenho e recuperação;
  - redução de gordura: propõe +5% de energia se a perda estiver excessivamente rápida; propõe -3% somente quando o ritmo estiver abaixo da referência, adesão for ≥80%, desempenho/recuperação não estiverem baixos e a cintura não indicar melhora;
  - ganho de massa: propõe +3% quando o ganho estiver abaixo da referência com adesão adequada; propõe -3% se o ganho superar 1% do peso por semana;
  - manutenção: propõe correção de ±3% quando o peso deriva mais de 0,25% por semana;
  - adesão abaixo de 80%, desempenho/recuperação ≤2 ou queda ≥10% nas cargas médias comparáveis bloqueiam ajustes energéticos restritivos;
- A proposta usa o peso mais recente para recalcular as metas clínicas; o ajuste adaptativo fica limitado aos percentuais acima e arredondado para 25 kcal.
- A ação do mentor gera um novo cardápio em estado `draft`, com os dados de origem, variação aplicada e justificativa gravados no plano.

## ALTERADO
- A geração do cardápio passa a aceitar uma recalibração explícita como entrada, mantendo o plano anterior no histórico e exigindo nova aprovação do mentor.
- O motor não trata uma pesagem isolada como tendência; precisa de intervalo mínimo de sete dias entre os dois check-ins comparados.

## REMOVIDO
- Nada.

## Verificação executada
- Compilação do JavaScript inline com `new Function`: PASS.
- Verificação de IDs HTML duplicados: nenhum.
- Onze verificações funcionais executados diretamente contra as funções reais extraídas do `index.html`, incluindo comparação de cargas: perda lenta, cintura em queda, baixa adesão, baixo desempenho, dados insuficientes, perda excessivamente rápida, ganho lento e deriva na manutenção: PASS.
- Suítes de regressão atualizadas: `scripts/test-meal-engine.mjs` e novo `scripts/test-adaptive-recalibration.mjs`.

## Limites
- A tendência usa avaliações semanais registradas; não substitui média de pesagens diárias nem avaliação clínica.
- Desempenho e recuperação são autoavaliações de 1 a 5. A tendência objetiva de carga compara médias dos exercícios coincidentes; ainda não considera volume total, RIR ou qualidade técnica.
- Cintura e quadril são opcionais; não se infere composição corporal.
- Os percentuais são heurísticas conservadoras de revisão, não prescrição clínica automática. A decisão final e a aprovação continuam com o mentor.
- A validação realizada nesta etapa foi estática/funcional em runtime isolado. Não declara teste visual em navegador de produção, Android ou sincronização real com Supabase.

## Estado de integração
- Branch integrada: `feat/adaptive-recalibration-rev-0-6`
- PR #43: merged — https://github.com/proxytransfer/Mentor_GEN1/pull/43
- Commit de integração: `b13a618b48bb9dd4bfc71c0e201f03c106b4c20e`
- Render: deploy `dep-dcgu2c6k1f9s73b7ut8g` iniciado; aguardando confirmação de estado `live`.
