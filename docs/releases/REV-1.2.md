# REV 1.2 — Motor alimentar orientado pelo contexto salvo

**Objetivo:** interromper a repetição de perguntas e conectar as respostas já registradas ao gerador semanal de cardápios.

## PRESERVADO
- Respostas, identificadores e histórico da avaliação alimentar.
- Estado dos participantes, dados sincronizados e cardápios anteriores.
- Banco Supabase e seu esquema; nenhuma migração ou alteração destrutiva.
- Regras de exclusão alimentar e aprovação do mentor.

## ADICIONADO
- Hidratação automática do motor com avaliação, perfil corporal, peso registrado, preferências, horários e configurações existentes.
- Cálculo de metas de energia/proteína com os dados clínicos já salvos; fallback estimado com peso/meta quando os dados clínicos completos não existem.
- Baselines quantitativas calculadas somente a partir de valores medidos ou quantidades explicitamente expressas em gramas.
- Tratamento explícito de baseline desconhecida: sem corte artificial para zero gramas.
- Teste de regressão `scripts/test-context-aware-meal-engine.mjs`.

## ALTERADO
- O gerador deixa de exigir que o usuário preencha novamente gramas de açúcar, refinados e proteína habitual.
- Horários e quantidade de refeições são reaproveitados ou resolvidos por padrão.
- Campos de baseline tornam-se opcionais.
- Restrições declaradas são aplicadas na geração; aprovação continua condicionada à revisão do mentor quando necessária.

## VALIDAÇÃO EXECUTADA
- Compilação sintática do JavaScript inline: PASS.
- Testes isolados de hidratação, reutilização de perfil, derivação de baselines medidas e fallback proteico: PASS.
- Verificação estrutural do banco: avaliações e configurações existentes detectadas; sem alteração de schema.

## NÃO DECLARADO COMO VALIDADO
- Execução do teste Node no runtime do repositório.
- Geração visual no navegador móvel.
- Persistência ponta a ponta de um novo cardápio no Supabase após publicação.
