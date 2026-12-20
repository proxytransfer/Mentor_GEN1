# REV 2.4 — Motor de Indicadores e Gráficos

## Escopo
- Painel longitudinal de peso, cintura e quadril na aba Evolução.
- Consolidação por data de `db.days[date].weight` e `db.weeklyCheckins`.
- Gráficos SVG responsivos, sem dependência externa.
- Resumo de última medição, variação entre primeiro e último registro e quantidade de pontos.
- Dados ausentes permanecem ausentes; sem interpolação, estimativa ou preenchimento com zero.
- Histórico legado de peso permanece acessível; nenhum dado é migrado ou apagado.

## Preservado
- `persist()`, sincronização Supabase, cache local, estrutura JSONB e IDs antigos.
- Renderizadores existentes, com chamada adicional isolada.
- Manifesto PWA e ícone versionado.

## Ativos de marca
O manifesto aponta para `/assets/pf-app-icon.svg`. O documento mestre identifica esse SVG como reconstrução vetorial, não como binário original enviado. O arquivo original não consta no inventário atual do GitHub; esta revisão não o substitui nem afirma fidelidade de origem. A tela de abertura nativa Android é composta pelo navegador com base no manifesto PWA e nos metadados do app.

## Validação
```sh
node scripts/test-evolution-metrics.mjs
node scripts/validate-inline-js.mjs
node --test tests/*.test.cjs
```

A suíte desta revisão cobre compilação do JavaScript inline, consolidação de registros diários/semanais, datas duplicadas, medidas opcionais, valores inválidos e estado vazio. A inspeção em navegador Android e conferência visual com perfis reais permanecem validação de interface em produção.
