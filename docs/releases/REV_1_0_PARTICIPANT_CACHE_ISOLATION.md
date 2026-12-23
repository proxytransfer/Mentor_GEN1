# REV 1.0 — Isolamento estrito de cache por mentorado

## Problema corrigido
Na troca de acompanhamento, o armazenamento global do navegador podia ser interpretado como estado local do novo mentorado depois que a conexão ativa já havia sido atualizada. Isso permitia mesclar dados do perfil anterior no seguinte.

## Alterações
- Cache local exige `cacheVersion: 2` e `participantId` explícito.
- Cache legado sem titularidade verificável é rejeitado.
- `loadParticipantState` não usa mais o armazenamento global do aparelho como fallback.
- Sem cache isolado válido, o estado remoto do próprio `participant_id` é a fonte de carga.
- Cache e checkpoint versionados continuam preservando edições offline por participante.
- Nenhum dado existente no Supabase foi apagado ou reatribuído.

## Dados históricos
Dilce e Test-2 apresentam registros idênticos em `days` e `foodAssessment`. A correção impede novas contaminações, mas não inventa dados originais nem copia dados de um perfil para outro. A recuperação histórica depende de backup/cache anterior confiável.

## Validação
- Teste sintático do JavaScript principal.
- Testes isolados de aceitação/rejeição por versão e ID do participante.
- Teste de carga sem cache: utiliza somente o estado remoto do ID solicitado.
- Teste de cache legado ou pertencente a outro participante: rejeitado.
