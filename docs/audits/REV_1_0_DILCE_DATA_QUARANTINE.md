# Auditoria REV 1.0 — Isolamento e quarentena de Dilce

Data: 23/12/2026

## Achados
- O perfil Dilce foi criado em 22/12/2026.
- Seu estado continha registros datados de 16/12 e 21/12, anteriores à criação do perfil.
- Os campos `days`, `foodAssessment`, `foodAssessmentSavedAt`, `dailyFoodCheckins`, `achievementAwards`, `mealPlanHistory`, `mealPlanSettings` e `mealPlans` coincidiam integralmente ou tinham metadados de geração/aprovação idênticos aos de Test-2.
- A tabela canônica `program_assessments` tinha registro de Test-2, mas não de Dilce.
- O cardápio ativo em Dilce tinha sido gerado e aprovado em 21/12, antes da criação do perfil em 22/12.

## Correção no banco
- O estado completo anterior de Dilce foi preservado em `private.program_state_quarantine`, com hash MD5, timestamp original, participante e justificativa.
- O estado ativo de Dilce foi limpo somente nos campos identificados como copiados/anteriores à criação: diário, avaliação alimentar, cardápios, configurações/histórico de cardápios, check-ins alimentares e conquistas.
- Os dados de Test-2 não foram alterados.
- Os dados de Gessica M. não foram alterados.
- Nenhum perfil foi excluído e nenhum dado de Test-2 foi atribuído a Dilce.
- A cópia integral anterior permanece recuperável pela tabela privada de quarentena.

## Verificação posterior
- Dilce: `days`, `foodAssessment`, `mealPlans` e `mealPlanSettings` vazios; histórico de cardápios zerado; timestamp de avaliação removido.
- Test-2: hashes originais mantidos.
- Gessica M.: hashes de diário/avaliação vazios e cardápio/configuração existentes mantidos.

## Correção no aplicativo
Commit de isolamento: `ce9da8d7cf3111de67c900e3e82ec93ee4d0373e`.
- Cache local agora exige versão 2 e ID explícito do participante.
- Caches legados sem titularidade verificável são rejeitados.
- O estado global compartilhado do navegador deixou de ser fallback para carregar mentorados.
- Sem cache válido, o aplicativo carrega somente o estado remoto do participante selecionado.

## Limitação
A cópia de quarentena preserva o que estava no perfil Dilce antes da limpeza, mas não recupera os dados originais que possam ter sido sobrescritos antes desta auditoria. Para isso seria necessário um backup anterior à contaminação.
