# REV 1.0 — Adaptive execution feedback loop

## Objetivo
Conectar o cardápio planejado aos registros reais de alimentação e às avaliações semanais, produzindo recomendações auditáveis para a revisão do mentor.

## Implementação
- Janela móvel dos últimos sete dias, usando registros existentes em `db.foods` e `db.dailyFoodCheckins`.
- Calcula cobertura dos registros, média de energia e proteína apenas quando os respectivos campos estão completos por dia; não presume valores ausentes como zero.
- Compara as médias observadas com a média diária do cardápio de sete dias.
- Interpreta fome e saciedade quando registradas numericamente em escala 0–10.
- Reutiliza a decisão de recalibração semanal existente para contextualizar tendência de peso, adesão, desempenho, recuperação e carga de treino.
- Gera recomendações classificadas para revisão; não altera metas, porções nem cardápios aprovados.
- Armazena até 12 análises no próprio objeto do plano, dentro do JSONB já utilizado em `program_state`; nenhuma migração Supabase.
- Ações de análise são restritas ao mentor; o participante visualiza a análise mais recente no cardápio aprovado.

## Regras de interpretação
- Comparações de energia/proteína exigem pelo menos três dias com dados completos.
- Dados incompletos são apresentados como cobertura insuficiente, nunca convertidos em consumo zero.
- Desvios geram investigação de registros, horários, porções e composição; não disparam restrição calórica automática.
- Tendência corporal depende de avaliações semanais existentes e mantém a aprovação do mentor como gate.
- O histórico de planos aprovados permanece preservado.

## Arquivos
- `index.html`: snapshot de execução, geração de análise e painel REV 1.0.
- `scripts/validate-inline-js.mjs`: asserts de presença das funções e do gate de aprovação.
- `docs/features/body-profile-and-assessment-menu.md`: histórico cumulativo.

## Integração e publicação
- PR #47: merged em `main`.
- Commit de integração: `6339e111ccfa26922d88636c7c35d9f816fed5ab`.
- Deploy Render: `dep-dch0dds0916s738vaf30` — `live`.
- Validação adicional executada após o merge: compilação do script inline completo e execução isolada da função real `executionFeedbackSnapshot` com fixture de registros completos e incompletos; resultados conferidos.

## Limitações de validação
O script `scripts/validate-inline-js.mjs` não foi executado em Node.js neste ambiente. Não foram realizados testes visuais em navegador/Android nem verificação de gravação/leitura em sessão Supabase real. A publicação Render está confirmada como `live`; isso não equivale a validar esses fluxos de ponta a ponta.
