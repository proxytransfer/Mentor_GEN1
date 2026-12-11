# REV — Minha Evolução visual

## Objetivo
Entregar uma área de acompanhamento visual para a mentorada, integrada ao estado já sincronizado em `program_state.data`. A aba histórica existente permanece preservada.

## O que foi adicionado
- Aba **Minha Evolução**, mantendo a aba anterior como **Histórico**.
- Prévia oficial do modelo feminino 3D do CGTrader na área de mobilidade; circuito de caminhada com identidade visual editorial. A prévia é uma imagem do anúncio, não o modelo 3D interativo.
- Resumo dos últimos sete dias consolida exercícios, exercícios distintos, caminhada, check-ins alimentares e dias com recuperação a partir das datas já existentes no estado do perfil.
- O mapa muscular considera todos os exercícios registrados no período recente, em vez de consultar somente o dia atual.
- A caminhada consolida distância, duração e calorias informadas no período; a comparação da meta usa a meta diária multiplicada por sete.
- A visualização nutricional prioriza o registro alimentar mais recente dentro dos últimos sete dias e mostra check-ins separadamente, sem converter respostas de check-in em porções ou macronutrientes.
- Resumo diário com estrelas do dia, estrelas da semana, total acumulado de estrelas, medalhas, troféus e sequência.
- Nutrição com distribuição visual de proteínas, carboidratos e gorduras; prato de cada refeição dividido visualmente pelos alimentos; cada alimento pode ser expandido para consultar os macros da porção; totais de sete dias; e exibição do planejamento alimentar de sete dias quando aprovado.
- Caminhada com circuito sinuoso, distância e duração agregadas dos registros de caminhada/esteira, meta em quilômetros e calorias informadas manualmente.
- Mobilidade com prévia oficial do Modelo 1 (CGTrader), tempo realizado, meta e indicador circular limitado a 100%. O modelo 3D animado completo depende da aquisição e disponibilização dos arquivos licenciados.
- Musculação com incorporação do Modelo 3 (Draw Practice Lab) em iframe, mantendo o contexto e os detalhes dos exercícios registrados no app. O conteúdo interativo é servido pelo site externo.
- Configuração de equipamentos por perfil de mentorada: halteres, barras/anilhas, máquinas, cabos, Smith, elásticos, peso corporal e cardio. A lista de sugestões no registro de treino filtra exercícios pela estrutura configurada; o calendário de musculação é individual e definido pelo Mentor.
- Programação semanal de metas pelo Mentor, por dia da semana: alimentação, musculação, cardio, mobilidade e hábitos.

## Regras
- Alimentação é obrigatória nos sete dias; o controle fica marcado e bloqueado no painel do Mentor. Musculação, cardio, mobilidade e hábitos são configurados por dia, conforme a rotina e a academia de cada participante.
- As demais metas só contam nos dias em que o Mentor as programar. Dia sem treino programado não é falha.
- Cada meta programada e concluída gera uma estrela, até cinco por dia.
- Medalha semanal: pelo menos cinco dos sete dias com todas as metas programadas concluídas; a semana é avaliada quando já está encerrada: na segunda-feira, o sistema processa os sete dias anteriores. Assim, a conclusão do domingo pode ser registrada sem exigir que a mentorada abra o aplicativo naquele dia.
- Troféu mensal: pelo menos vinte dias do mês com metas programadas concluídas.
- Conquistas são gravadas em `achievementAwards` no estado do perfil e não são removidas automaticamente. A aba apresenta progresso atual até a próxima medalha e o próximo troféu, além de data, critério e histórico das conquistas já recebidas.
- A porcentagem de mobilidade representa somente tempo realizado / tempo planejado.
- Calorias não são estimadas. Só aparecem quando informadas.
- Indicadores de resumo usam uma janela móvel de sete dias. Registros históricos fora dessa janela permanecem no histórico geral e não são apagados.
- Check-ins alimentares não equivalem a refeições detalhadas; não geram macros, porções ou calorias.
- O cadastro manual de uma nova porção exige pelo menos dois valores explícitos entre proteínas, carboidratos e gorduras. Porções da base nutricional exibem os três valores disponíveis.
- Macronutrientes ausentes em registros antigos não são inferidos; totais com lacunas são identificados como parciais.
- A estrutura da academia fica no estado do perfil selecionado, portanto é individual por mentorada. A visualização muscular usa os grupos e exercícios registrados; não prescreve exercícios automaticamente.

## Persistência e sincronização
- Novos campos ficam dentro do objeto JSON já persistido no navegador e sincronizado em `public.program_state`.
- A migration `20261210142240_atomic_program_state_sync` adiciona a primeira RPC de merge; as migrations `20261210143515_participant_state_delta_sync` e `20261210143558_participant_state_delta_sync` adicionam/refinam `public.sync_program_state_delta`, protegida por RLS e `SECURITY INVOKER`.
- A mesclagem JSONB é em três vias (estado remoto, checkpoint confirmado e estado local): somente caminhos alterados localmente são aplicados ao estado remoto; campos remotos não modificados localmente são preservados. Arrays usam união por multiplicidade máxima para manter adições concorrentes sem duplicar o mesmo payload ao reconectar.
- O frontend serializa gravações, acompanha revisões locais, mantém um checkpoint do último estado confirmado por participante, confirma a sessão, chama `sync_program_state_delta` com estado-base e estado local e faz leitura de retorno para confirmar o estado persistido.
- Alterações concorrentes feitas enquanto uma gravação está em andamento são mescladas e reenviadas automaticamente.
- O frontend atualiza o estado remoto ao recuperar foco/visibilidade e em intervalo de 20 segundos; o botão Atualizar registros usa o mesmo caminho de mesclagem.
- Um checkpoint local por participante identifica se o cache possui alterações ainda não confirmadas. Quando o checkpoint está íntegro, o estado remoto prevalece sobre cópias locais antigas; quando há edição offline, os dois estados são mesclados antes do envio.
- Se dois aparelhos alterarem o mesmo campo escalar desde o mesmo checkpoint, a alteração local enviada prevalece naquele ciclo. Campos independentes e adições em listas são preservados.
- A avaliação inicial continua com armazenamento separado em `program_assessments`; após confirmar essa tabela, o espelhamento em `program_state` usa a RPC atômica.
- Nenhuma tabela de dados de evolução foi criada. A migration adiciona apenas funções de mesclagem e sincronização, além do schema interno `private`.
- Chaves novas: `mobility`, `evolutionSettings`, `gymProfile`, `evolutionSchedule`, `achievementAwards` e `_achievementAwardCount`.
- Registros anteriores de alimentação, treino, cardio, recuperação, avaliação e histórico não são apagados nem reescritos por esta revisão.

## PRESERVADO / ADICIONADO / ALTERADO / REMOVIDO
- **Preservado:** abas e registros existentes, painel Mentor, planejamento alimentar de sete dias, sincronização atual e histórico.
- **Adicionado:** aba visual, circuito, mobilidade, visualização muscular, prato de macronutrientes, agenda de metas, perfil de academia e conquistas.
- **Alterado:** rótulo da antiga aba “Evolução” para “Histórico”; formulário de cardio aceita calorias opcionais.
- **Removido:** nada.

## Validação executada
- Três migrations de sincronização aplicadas ao projeto Supabase `veuweoomdwycpgxmarjy`: `20261210142240`, `20261210143515` e `20261210143558`.
- Teste SQL com papel `authenticated` e vínculo de mentorado existente executou a RPC com sucesso dentro de transação revertida (`ROLLBACK`), sem gravar dados de teste no perfil.
- Teste SQL de duas gravações sucessivas confirmou preservação de chaves em dias diferentes e união correta de arrays, com `ROLLBACK`. Teste de três vias confirmou que uma alteração remota em um campo escalar é preservada enquanto uma edição local em outro campo é aplicada, além de manter adições concorrentes em arrays.
- Verificação de privilégios: `authenticated` pode executar a RPC; `anon` não pode; RLS existente de `program_state` permanece habilitada.
- JavaScript inline passou na verificação sintática; IDs HTML sem duplicação e handlers inline sem referências ausentes. Os testes locais de lógica cobriram mesclagem de arrays, idempotência de reconexão, RPC de três vias, leitura de confirmação, checkpoints, critérios de conquistas e porções nutricionais.
- Testes de regressão foram adicionados a `tests/session-recovery.test.cjs` e `supabase/tests/atomic_program_state_sync.sql`.
- **Teste real reservado ao usuário:** fluxo visual em celular, troca de dados entre sessões independentes e publicação do frontend. O commit na `main` não comprova publicação do site.


## REV — Substituição das referências anatômicas
- **Mobilidade:** substituída a ilustração vetorial rejeitada pela imagem de capa oficial do Modelo 1, vinculada diretamente ao anúncio CGTrader. A imagem não é apresentada como visualizador 3D; o rig/animações exigem aquisição e inclusão dos arquivos licenciados.
- **Musculação:** substituído o mapa vetorial frontal/posterior pelo Modelo 3 incorporado via iframe (https://draw.racolw.org/?lang=en&page=female-muscles), com link alternativo para abertura externa.
- **Preservado:** campos de minutos/meta, indicador de mobilidade, dados e renderização dos exercícios, contexto da academia, sincronização e demais componentes da aba.
- **Removido:** apenas os SVGs vetoriais anatômicos rejeitados e seus estilos específicos. Nenhum dado foi removido.
- **Limite da integração:** o iframe depende de o site externo permitir incorporação no navegador. O Modelo 1 está representado pela prévia oficial; a integração 3D animada completa ainda depende do arquivo licenciado.

## REV — Integração das respostas diárias

- Restaurados os helpers de cálculo que haviam sido removidos junto com os cartões visuais, incluindo programação de metas, pontuação, sequência, medalhas e troféus.
- Restauradas as funções de configuração do cronograma e do perfil da academia usadas pelo painel Mentor.
- Mantidos removidos os cartões Mobilidade e Musculação da aba Minha Evolução; nenhuma função de renderização desses cartões foi reintroduzida.
- Adicionado histórico dos últimos 14 dias com as respostas textuais do check-in alimentar e os registros diários, refeições, exercícios, cardio e recuperação.
- O histórico é derivado do mesmo objeto `db` sincronizado em `program_state`; não cria tabelas nem altera registros no Supabase.
- A renderização do histórico é executada junto com `renderMyEvolution()` após cada `render()`.

## REV — Recuperação do painel de acompanhamento do mentor

- O cartão **Meus mentorados** não é mais ocultado quando a RPC `list_mentees` retorna erro de sessão/permissão; agora exibe orientação explícita para reconectar como mentor.
- Adicionado o botão **Atualizar lista de usuários**.
- A lista é consultada novamente sempre que a aba Mentor é aberta.
- A ação por usuário passou a se chamar **Acompanhar usuário** e continua abrindo o perfil selecionado pela função existente `selectMentee`.
- Nenhuma regra de autorização foi afrouxada: a consulta e a abertura continuam exigindo sessão válida de mentor e as RPCs existentes.
- Nenhum dado do Supabase foi alterado.
