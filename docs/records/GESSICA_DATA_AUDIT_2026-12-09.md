# Gessica M. — auditoria de respostas e recuperação

Data da auditoria: 09/12/2026  
Projeto Supabase: `veuweoomdwycpgxmarjy`  
Repositório: `proxytransfer/Mentor_GEN1`

## Identificação dos registros

Foram encontrados dois participantes ativos associados ao mesmo mentor e à mesma conta autenticada de mentorada:

| Nome no cadastro | Participant ID | Estado remoto |
|---|---|---|
| Gessica Marques | `a3b4b4a2-8e7f-4e18-9e6d-2c7d4b920261` | Registro diário de 06/12; sem avaliação inicial ou check-ins |
| Gessica M. | `09cd2e67-9963-4fb3-8579-49f4d1771cc4` | Check-in alimentar, treino, cardio, recuperação e evolução de 06/12 e 08/12 |

Ambos estão ativos e possuem membership `role=mentee` para o mesmo `user_id` e `mentor_id`. Nenhum perfil foi excluído, renomeado, mesclado ou alterado durante esta auditoria.

## Dados efetivamente recuperados

O snapshot integral do estado remoto de **Gessica M.** está em:

- `docs/records/gessica-m-remote-state-2026-12-09.json`

O registro contém:
- Check-in alimentar de 08/12 com observações, contexto, vontade de doces, refeições/horários, consumo fora do planejado, fome, saciedade e bebidas.
- Peso e hidratação de 06/12 e 08/12.
- Nove exercícios de musculação em 08/12.
- Caminhada de 45 minutos, 2 km, intensidade leve.
- Sono de 8 horas, qualidade regular, energia média e recuperação boa.

## Questionário alimentar inicial de 20 perguntas

O estado remoto de Gessica M. **não contém**:
- `foodAssessment`
- `foodAssessmentSavedAt`
- `baseline` preenchido

O outro cadastro também não contém essas respostas.

Os logs do Supabase mostram gravações `POST 200` em `program_state` pela sessão da conta da Gessica entre 08/12 17:57 UTC e 18:12 UTC. O estado final sincronizado contém os registros diários descritos acima, mas não contém `foodAssessment`. Os logs de acesso não expõem o corpo JSON enviado e, portanto, não permitem reconstruir as respostas ausentes.

**Conclusão:** as respostas do check-in diário foram recuperadas. As respostas do questionário inicial de 20 perguntas ainda não foram recuperadas do banco remoto. Elas podem estar no armazenamento local do navegador/aparelho em que o questionário foi respondido, ou podem não ter sido salvas. Não se deve afirmar que foram recuperadas.

## Próxima ação segura

1. Preservar o armazenamento local do mesmo aparelho e navegador usados para responder ao questionário.
2. Não limpar cache, dados do site ou armazenamento do aplicativo.
3. Recuperar/exportar o estado local antes de qualquer operação que substitua os dados.
4. Após recuperar, conferir `foodAssessment` e `foodAssessmentSavedAt`, sincronizar para o participante correto (`09cd2e67-9963-4fb3-8579-49f4d1771cc4`) e gerar novo snapshot versionado.

## Integridade

Esta auditoria não executou UPDATE, DELETE, INSERT nem alteração de schema no Supabase. Os arquivos do repositório são cópias documentais de dados consultados; nenhum dado ausente foi inventado ou inferido.
