# REV 2.5 — Substituição Visual da Aba Evolução

## Objetivo
Substituir a composição visual anterior da aba Evolução por um painel longitudinal profissional, responsivo e conectado aos registros do perfil ativo.

## Implementado
- Novo painel com KPIs de peso atual, variação histórica, meta, cintura, estrelas/conquistas e atividade do dia.
- Séries temporais SVG de peso, cintura e quadril, com linha de referência para a meta de peso.
- Gráficos de proteína, carboidratos totais, gorduras, quantidade de exercícios, minutos de cardio e adesão alimentar.
- Eixo X proporcional ao tempo decorrido entre datas; não distribui medições irregulares como se tivessem intervalos iguais.
- Consolidação de check-ins semanais duplicados por data; o último registro do dia prevalece.
- Adesão igual a 0% é um dado válido. Medidas ausentes, valores não informados e datas inválidas não são convertidos em zero nem inventados.
- Tabela com as últimas medições corporais.
- Cores adaptadas ao tema claro/escuro já existente.

## Preservado
- IDs e renderizadores legados, incluindo programação semanal, conquistas, perfil corporal, check-in semanal, recalibração adaptativa, histórico de peso e histórico diário.
- Formulários e ações antigas permanecem disponíveis em “Registros, metas e configurações”.
- Nenhuma alteração no esquema JSONB, persistência, sincronização Supabase, navegação global, outras abas ou manifesto PWA.
- A área antiga fica recolhida por padrão. Elementos decorativos antigos não são exibidos na nova composição.

## Limites dos dados
- Macros são calculados apenas a partir dos campos realmente salvos em `db.foods[date]`.
- Treino usa a contagem de exercícios registrados em `db.workouts[date]`.
- Cardio usa minutos informados em `db.cardios[date]`.
- Adesão usa `weeklyCheckins.adherencePct`.
- Não foi criado gráfico de kcal porque o fluxo de gravação de alimentos não persiste consistentemente esse campo; não se deve derivar energia a partir de macros incompletos.

## Testes
Executar:
```sh
node scripts/test-evolution-dashboard.mjs
node scripts/test-evolution-metrics.mjs
node scripts/validate-inline-js.mjs
node --test tests/*.test.cjs
```

A suíte REV 2.5 valida compilação do JavaScript inline, espaçamento temporal real, adesão zero, datas inválidas, consolidação de check-ins duplicados, séries corporais e nutricionais, referência da meta, preservação dos controles legados e unicidade dos IDs.

## Validação não realizada
A suíte automatizada não substitui a inspeção visual em Chrome Android nem o teste de navegação com contas reais de mentor e mentorada. Essa conferência precisa ocorrer após o deploy no dispositivo.
