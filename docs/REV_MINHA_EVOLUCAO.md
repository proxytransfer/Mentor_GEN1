# REV — Minha Evolução visual

## Objetivo
Entregar uma área de acompanhamento visual para a mentorada, integrada ao estado já sincronizado em `program_state.data`. A aba histórica existente permanece preservada.

## O que foi adicionado
- Aba **Minha Evolução**, mantendo a aba anterior como **Histórico**.
- Resumo diário com estrelas, estrelas da semana, medalhas, troféus e sequência.
- Nutrição com distribuição visual de proteínas, carboidratos e gorduras; macros por porção quando informados; totais de sete dias; e exibição do planejamento alimentar de sete dias quando aprovado.
- Caminhada com circuito sinuoso, distância e duração agregadas dos registros de caminhada/esteira, meta em quilômetros e calorias informadas manualmente.
- Mobilidade com personagem ilustrativa, tempo realizado, meta e indicador circular limitado a 100%.
- Musculação com representação corporal frontal/posterior e destaque aproximado das regiões identificadas nos grupos/exercícios registrados.
- Configuração de equipamentos por perfil de mentorada: halteres, barras/anilhas, máquinas, cabos, Smith, elásticos, peso corporal e cardio. A lista de sugestões no registro de treino filtra exercícios pela estrutura configurada.
- Programação semanal de metas pelo Mentor, por dia da semana: alimentação, musculação, cardio, mobilidade e hábitos.

## Regras
- Alimentação é programada nos sete dias por padrão.
- As demais metas só contam nos dias em que o Mentor as programar. Dia sem treino programado não é falha.
- Cada meta programada e concluída gera uma estrela, até cinco por dia.
- Medalha semanal: pelo menos cinco dos sete dias com todas as metas programadas concluídas; a semana é fechada no domingo.
- Troféu mensal: pelo menos vinte dias do mês com metas programadas concluídas.
- Conquistas são gravadas em `achievementAwards` no estado do perfil e não são removidas automaticamente.
- A porcentagem de mobilidade representa somente tempo realizado / tempo planejado.
- Calorias não são estimadas. Só aparecem quando informadas.
- O cadastro manual de uma nova porção exige pelo menos dois valores explícitos entre proteínas, carboidratos e gorduras. Porções da base nutricional exibem os três valores disponíveis.
- Macronutrientes ausentes em registros antigos não são inferidos; totais com lacunas são identificados como parciais.
- A estrutura da academia fica no estado do perfil selecionado, portanto é individual por mentorada. A visualização muscular usa os grupos e exercícios registrados; não prescreve exercícios automaticamente.

## Persistência e compatibilidade
- Novos campos ficam dentro do objeto JSON já persistido no navegador e sincronizado pelo mecanismo atual de `program_state`.
- Não foi criada tabela paralela nem migration Supabase.
- Chaves novas: `mobility`, `evolutionSettings`, `gymProfile`, `evolutionSchedule`, `achievementAwards` e `_achievementAwardCount`.
- Registros anteriores de alimentação, treino, cardio, recuperação, avaliação e histórico não são apagados nem reescritos por esta revisão.

## PRESERVADO / ADICIONADO / ALTERADO / REMOVIDO
- **Preservado:** abas e registros existentes, painel Mentor, planejamento alimentar de sete dias, sincronização atual e histórico.
- **Adicionado:** aba visual, circuito, mobilidade, visualização muscular, prato de macronutrientes, agenda de metas, perfil de academia e conquistas.
- **Alterado:** rótulo da antiga aba “Evolução” para “Histórico”; formulário de cardio aceita calorias opcionais.
- **Removido:** nada.

## Validação pendente
- A gravação foi feita na branch `main`.
- A leitura posterior do arquivo confirma a presença dos componentes e funções principais.
- Ainda é necessário executar o fluxo real no navegador/celular, validar sincronização mentor/mentorada e conferir o deploy publicado. O commit na `main` não comprova publicação do site.
