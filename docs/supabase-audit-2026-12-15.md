# Mentor_GEN1 — auditoria Supabase e estado da REV (2026-12-15)

## Ambiente confirmado

- Projeto Supabase: `mentor-gen1`
- Project ref: `veuweoomdwycpgxmarjy`
- Região: `us-east-2`
- PostgreSQL: `17.12.0.002`
- Estado no momento da auditoria: `ACTIVE_HEALTHY`

## Inventário consultado

| Objeto | Estado observado |
|---|---:|
| `program_mentors` | 1 linha |
| `program_participants` | 2 linhas |
| `program_memberships` | 2 linhas |
| `program_state` | 2 linhas |
| `program_assessments` | 0 linhas |
| Edge Functions | 0 |

Os participantes observados foram `Test-2` e `Gessica M.`. Não houve exclusão, regravação ou migração de dados desses perfis durante esta auditoria.

## Dados alimentares

- O estado remoto de Gessica contém `dailyFoodCheckins` com três dias registrados.
- O objeto `foodAssessment` não existe no estado remoto consultado.
- A tabela durável `program_assessments` está vazia.
- Portanto, não existe avaliação inicial recuperável no banco atual. A aplicação foi alterada para gravar futuras avaliações nessa tabela, além de manter o estado geral sincronizado.
- Também foi implementada uma recuperação de compatibilidade: se o navegador ainda tiver a avaliação antiga no `localStorage` e o identificador salvo corresponder ao participante aberto, o estado local é conciliado com o remoto e a avaliação é migrada para `program_assessments`.
- Se a cópia local do aparelho também tiver sido apagada, a avaliação não pode ser reconstruída a partir do banco atual. Não foram inventadas respostas nem preenchidos dados ausentes.

## Migrações

Migrações registradas no banco:

- `20261207012904` — `session_membership_guard_20261207`
- `20261209155217` — `assessment_durable_storage`
- `20261210142240` — `atomic_program_state_sync`
- `20261210143515` — `participant_state_delta_sync`
- `20261210143558` — `participant_state_delta_sync`
- `20261215084908` — `rls_event_trigger_and_fk_indexes`

**Divergência a reconciliar:** o repositório também contém `202612050001_nivel2_shared_sync.sql`, mas essa versão não aparece na tabela de histórico de migrações consultada. As tabelas correspondentes existem no banco. Não foi feita uma tentativa de reaplicar a migração inicial, pois isso poderia colidir com objetos já existentes.

## Hardening aplicado diretamente ao projeto

Migração `20261215084908_rls_event_trigger_and_fk_indexes`:

- Revogou `EXECUTE` de `PUBLIC`, `anon` e `authenticated` em `public.rls_auto_enable()`.
- Criou índices para as cinco FKs sinalizadas pelo advisor:
  - `program_invite_codes.mentor_id`
  - `program_invite_codes.participant_id`
  - `program_memberships.mentor_id`
  - `program_memberships.participant_id`
  - `program_participants.mentor_id`

Verificação posterior confirmou os cinco índices e que `anon` e `authenticated` não conseguem executar `rls_auto_enable()`.

## Visibilidade do repositório

A API do GitHub retornou o repositório como público durante a auditoria. O código contém o nome real da mentorada na interface. Nenhuma alteração de visibilidade foi feita nesta revisão. Recomenda-se manter o repositório privado; o valor `sb_publishable_...` no frontend é uma chave publicável e não substitui as políticas RLS.

## Alertas restantes

- Nenhum problema de severidade crítica foi retornado pelo advisor.
- Alertas de acesso anônimo em `program_state` e `program_assessments` correspondem ao modelo atual de login anônimo por convite; devem continuar sendo avaliados junto com as políticas de associação.
- Funções `SECURITY DEFINER` de criação, exclusão, associação e listagem continuam expostas aos papéis autenticados porque são RPCs da aplicação e validam a associação internamente. `is_program_member` também é usada pelas políticas RLS.
- Tabelas de estrutura interna sem políticas diretas continuam protegidas por RLS; o acesso da aplicação é mediado pelas RPCs.
- Proteção contra senhas vazadas está desativada, mas o fluxo atual usa autenticação anônima, sem senha de usuário.

## Alterações de aplicação incluídas na PR #25

- Sincronização de estado via `sync_program_state_delta`, checkpoint por participante, merge de três vias e leitura de confirmação.
- Recuperação de sessão sem criação automática de novo usuário anônimo.
- Persistência separada de avaliação em `program_assessments`.
- Atualização de perfil sem sobrescrever alterações locais pendentes.
- Flush de sincronização antes da exclusão de participante.
- Rollover diário usando a data local.
- Programação individual de treino/cardio/mobilidade e painel Minha Evolução com recompensas e visualização de macros.
- Preservação do array legado `achievementAwards` ao normalizar a nova estrutura de recompensas.

## Validação e limites

- Sintaxe do JavaScript inline: verificada independentemente.
- Testes isolados de merge de objetos/arrays, idempotência, merge de três vias, normalização de recompensas, regras de evolução e mapeamento muscular: executados.
- GitHub Actions: os últimos jobs observados falharam antes de alocar um runner (`runner_id: 0`, sem etapas ou logs disponíveis). Isso não comprova falha dos testes nem aprovação do workflow; a suíte oficial permanece sem execução confirmada.
- A PR #25 está aberta e não foi mesclada. Deploy/produção da nova interface ainda não foi validado.

## Próximos pontos técnicos

1. Reconciliar a migração inicial não registrada no histórico do banco, sem reaplicá-la às cegas.
2. Confirmar o fluxo de escrita/leitura de avaliação com uma sessão real de mentor e mentorado.
3. Executar a suíte Node em um runner disponível e corrigir qualquer falha reportada.
4. Validar a interface em navegador/dispositivo e confirmar o deploy após merge.
