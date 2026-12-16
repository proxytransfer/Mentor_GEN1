# Perfil corporal e motor de cardápios personalizados

## Persistência
- Altura, peso inicial e meta de peso ficam em `db.bodyProfile`.
- A pesagem atual continua vindo dos registros diários em `db.days[date].weight`.
- Avaliação, cardápios, histórico, medidas e preferências permanecem no estado JSONB existente em `program_state.data`; nenhuma tabela ou coluna nova é necessária.
- A avaliação alimentar também é sincronizada com a tabela já existente `program_assessments`.

## Perfil e evolução
- Exibe altura, peso atual (ou peso de referência quando ainda não há pesagem), peso inicial, meta e distância restante.
- Calcula o progresso entre peso inicial e meta, incluindo metas de redução ou aumento.
- IMC é exibido apenas como indicador de referência/triagem; não define sozinho meta ou prescrição.

## Motor de cardápios — REV 0.2
- Gera sete dias, respeitando a quantidade de refeições configurada e os horários interpretados da avaliação.
- Cada refeição contém alimentos concretos, porções em gramas e macros calculados: energia, proteína, carboidratos, gorduras e fibras.
- Exibe totais por refeição, por dia e médias diárias do plano.
- Distribui a meta proteica progressiva definida pelo mentor entre as refeições. Porções individuais de proteína são limitadas a 300 g; eventual diferença para a meta da refeição fica explícita.
- Prioriza famílias de proteínas citadas como preferidas e usa alimentos indicados em “Alimentos de que gosta” para ordenar opções.
- Usa os check-ins dos últimos sete dias como contexto de revisão (fome, saciedade, desejos, desvios e observações). Esses sinais são apresentados ao mentor; não são convertidos automaticamente em diagnóstico ou mudança de meta.
- A avaliação inclui alimentos preferidos, recusas, exclusões, alergias e intolerâncias. Respostas de alergia/intolerância exigem confirmação explícita de revisão pelo mentor antes da geração. Famílias e alimentos identificáveis são excluídos do rascunho.
- Cardápio permanece como rascunho até aprovação do mentor. Participante não pode gerar ou aprovar o próprio plano.
- Rascunhos antigos são preservados no estado. Como o formato antigo não contém refeições completas, o app solicita regeneração antes de aprovar aquele rascunho.

## Metodologia de carboidratos
A redução progressiva é aplicada separadamente à linha de base de **açúcar adicionado** e **carboidratos refinados**:
- Semanas 1–2: até 50% de cada linha de base.
- Semanas 3–4: até 25% de cada linha de base.
- Semanas 5–6: até 10% de cada linha de base.

Carboidratos totais são exibidos apenas como informação e não recebem corte automático. Frutas têm limite configurado de 200 g/dia. Legumes, verduras, leguminosas e fibras permanecem disponíveis no cardápio, respeitando preferências, exclusões e tolerância individual.

## Base nutricional
- Catálogo curado de 32 alimentos, com composição por 100 g de parte comestível.
- Valores de composição importados da TACO 4ª edição (NEPA/UNICAMP), a partir do CSV processado e identificado por código do alimento.
- Cada item preserva a referência da fonte e o identificador TACO.
- A base atual não contém todos os alimentos ou marcas existentes. O mentor pode ampliar o cadastro usando rótulo ou fonte identificada; não se deve inferir açúcar adicionado a partir de carboidratos totais.

## Limites funcionais desta revisão
- O motor cria um rascunho estruturado com macros calculados, mas não substitui avaliação nutricional individual nem define metas clínicas de energia ou proteína. A meta proteica continua sendo informada pelo profissional responsável; calorias exibidas são o resultado dos alimentos montados, não uma meta prescrita.
- O reconhecimento de preferências e exclusões é baseado em texto. A confirmação humana continua obrigatória, principalmente para alergias, intolerâncias, preparações e risco de contaminação cruzada.
- A base curada de 32 itens é o conjunto disponível para geração nesta revisão; alimentos ausentes precisam ser cadastrados com fonte confiável.
- Não foi alterado schema Supabase.

## Verificação REV 0.2
- JavaScript inline completo compilado.
- Testes funcionais determinísticos para geração de 7 dias e três refeições/dia.
- Teste de macros finitos por alimento/refeição/dia.
- Teste de limite de fruta de 200 g/dia.
- Teste de presença de vegetais e leguminosas no cardápio gerado.
- Testes de fases: linha de base açúcar 40 g/refinados 80 g gera limites 20/40 g (semanas 1–2), 10/20 g (semanas 3–4) e 4/8 g (semanas 5–6).
- Teste de alergia a ovo exclui ovos; merluza é reconhecida como peixe.

## REV 0.3 — Controle energético assistido e porções ajustáveis
- Campo opcional para meta energética diária informada pelo profissional responsável. Não há cálculo automático de necessidade calórica nem prescrição de déficit.
- O cardápio compara a energia calculada de cada dia e a média semanal com a meta informada; a faixa de referência visual é ±5%.
- Mentor pode ajustar qualquer porção em incrementos de 5 g, com limites operacionais de 5–500 g por item.
- Cada ajuste recalcula energia, proteína, carboidratos, gorduras, fibras, totais por refeição, dia e semana.
- Qualquer alteração em plano aprovado cria uma cópia preservada no histórico, reabre a versão atual como rascunho e exige nova aprovação.
- Ajustes são registrados com data, refeição, alimento e peso anterior/novo.
- Sem meta energética informada, o sistema continua exibindo os resultados calculados sem classificar dias como acima/abaixo da meta.
- Não altera a redução separada de açúcar adicionado e carboidratos refinados, nem o limite de 200 g de frutas.


## REV 0.4 — Metas clínicas estimadas e substituições equivalentes

### Motor de metas clínicas
- Estima gasto energético de repouso pela equação Mifflin–St Jeor, usando idade, sexo da equação, peso atual e altura.
- Estima gasto energético total multiplicando o repouso pelo fator de atividade selecionado: sedentário 1,20; leve 1,40; ativo 1,60; muito ativo 1,90.
- Para redução de peso, converte o ritmo selecionado (0,25 ou 0,50 kg/semana) em déficit energético teórico e limita o déficit automático ao menor valor entre 500 kcal/dia e 20% do gasto total estimado. Manutenção usa déficit zero.
- Calcula uma meta proteica inicial de 1,4 g/kg do menor valor entre peso atual e meta de peso, exibindo também a faixa de 1,2–1,6 g/kg. A meta final continua sujeita à revisão e pode ser ajustada pelo mentor.
- Estimativas abaixo de 800 kcal/dia são bloqueadas pelo cálculo automático. Valores abaixo de 1.200 kcal/dia para mulheres ou 1.500 kcal/dia para homens recebem alerta de avaliação individual e exigem revisão antes de uso.
- Gestação/lactação, doença renal, transtorno alimentar, diabetes em uso de medicação, cirurgia bariátrica ou doença ativa podem ser marcados como condição especial; nesse caso o cálculo automático é bloqueado e as metas devem ser definidas individualmente.
- A geração do plano exige confirmação explícita do mentor quando uma meta foi calculada pelo motor. Os valores, entradas, método, déficit aplicado e aviso são copiados para o snapshot semanal.
- Valores manuais continuam aceitos quando o mentor optar por não usar o cálculo automático. Alterar entradas ou metas invalida a confirmação anterior.

### Substituições e variedade
- O mentor pode solicitar substituição equivalente em cada alimento do rascunho.
- O motor procura alternativas da mesma categoria nutricional, respeita alergias, intolerâncias, recusas e exclusões, evita repetir alimentos já usados naquele dia e seleciona a alternativa pela distância dos macros calculados.
- A porção substituta é ajustada para aproximar a energia da porção original; proteína, carboidratos, gordura, fibras e energia são recalculados em seguida.
- Toda substituição registra alimento e porção anteriores/novos, data, refeição e distância nutricional calculada.
- Substituir ou ajustar um plano aprovado arquiva a versão anterior, reabre a atual como rascunho e exige nova aprovação. A participante não recebe controles de edição.

### Referências e limites do cálculo
- Mifflin–St Jeor é uma equação preditiva, não medição de calorimetria. O gasto total depende da classificação de atividade e precisa ser recalibrado com evolução real.
- O ritmo semanal é convertido usando 7.700 kcal/kg como aproximação matemática; a resposta fisiológica não é linear e não deve ser interpretada como promessa de perda de peso.
- A meta proteica de 1,4 g/kg é um ponto inicial configurável, não uma recomendação universal. Doença renal, gestação, lactação, condições clínicas, medicamentos e histórico bariátrico exigem avaliação individual.
- Dietas de baixa ou muito baixa energia não são liberadas como estratégia autônoma pelo motor. Alertas de faixa energética exigem avaliação clínica e suporte profissional.
- As estimativas e substituições não diagnosticam doenças. A aprovação humana permanece obrigatória.

### Fontes técnicas consultadas
- Mifflin et al., equação de gasto energético de repouso: https://doi.org/10.1093/ajcn/51.2.241
- ABESO, posicionamento sobre terapia nutricional para sobrepeso e obesidade (2022): https://pmc.ncbi.nlm.nih.gov/articles/PMC10251611/
- VA/DoD Clinical Practice Guideline for Management of Overweight and Obesity in Adults (2025): https://www.healthquality.va.gov/HEALTHQUALITY/guidelines/CD/obesity/OBE-CPG_2025-Guideline_final_20251105.pdf
- NICE NG246, Physical activity and diet (2025): https://www.nice.org.uk/guidance/ng246/chapter/Physical-activity-and-diet


## REV 0.5 — Planejador adaptativo por objetivo, treino e dia

### Variáveis usadas
- Peso atual: última pesagem registrada; mentor pode corrigir no campo do plano.
- Peso-meta e altura: perfil corporal já existente.
- Idade e sexo da equação: avaliação clínica do motor Mifflin–St Jeor.
- Objetivo explícito: redução de gordura, manutenção/recomposição ou ganho de massa muscular.
- Tipo de treino: musculação/resistência, misto, cardio/endurance ou sem treino estruturado; número de sessões semanais.
- Sessões semanais e refeições diárias; horários vêm da avaliação alimentar.
- Preferências, alergias, intolerâncias, exclusões e progressão Nível 2 permanecem aplicadas.

### Lógica energética e proteica
- Redução de gordura: déficit calculado pelo ritmo escolhido ou padrão moderado automático, limitado a 500 kcal/dia e 20% do TDEE estimado.
- Manutenção/recomposição: TDEE estimado, sem déficit/superávit automático.
- Ganho de massa: superávit conservador de até 5% do TDEE, limitado a 250 kcal/dia. O peso-meta pode ser igual ao peso atual para permitir recomposição.
- Proteína: referência inicial diferenciada por objetivo e treino. Ganho muscular: 1,8 g/kg do peso atual, faixa de 1,6–2,0. Redução com musculação/misto: 1,7 g/kg do menor entre peso atual e meta, faixa de 1,6–2,0. Redução sem treino de resistência: 1,4 g/kg, faixa de 1,2–1,6. A busca ajusta as porções proteicas para manter o total próximo da meta (tolerância superior operacional de 15%); a meta pode ser revisada pelo mentor.
- A atividade diária continua compondo o TDEE. Tipo e frequência do treino também orientam a distribuição semanal de energia, sem somar novamente calorias estimadas de treino ao TDEE.
- Sessões de treino recebem até +5% de energia diária (cardio +3%); dias sem treino compensam proporcionalmente, preservando a média semanal. Isso é uma distribuição operacional de carboidratos/energia, não uma estimativa de calorias queimadas por sessão.

### Otimizador de porções
- Catálogo passa a 39 alimentos TACO curados, incluindo arroz integral, batata-doce, batata inglesa, mandioca, milho, pão integral e azeite de oliva. O gerador varia as fontes de carboidrato por dia; aveia pode entrar no café da manhã.
- Otimiza em conjunto porções de proteínas, fontes de carboidratos e gordura adicionada por beam search (120 estados), com resolução de 5 g para alimentos e 1 g para azeite. A função objetivo minimiza diferença energética, déficit/excesso proteico fora da faixa e excesso de gordura quando há meta de gordura.
- Limites operacionais: proteínas 30–300 g, carboidratos 20–300 g e azeite 0–10 g por porção ajustável. O motor não finge atingir a meta quando a composição do catálogo não permite; grava status, diferença energética e diferença proteica para revisão.
- Recalcula energia, proteína, carboidratos, gorduras e fibras por refeição e dia.
- Mantém frutas até 200 g/dia, vegetais, leguminosas e fibras; a redução de açúcar adicionado e refinados continua independente, sem impor teto aos carboidratos totais.
- Cardápio de sete dias tem navegação dedicada por dia na nova aba **Cardápios**. A participante vê apenas planos aprovados; os controles de porção e substituição continuam exclusivos do mentor.
- Ajustar porções ou substituir alimentos arquiva o plano aprovado e retorna a versão atual para rascunho.

### Limites e recalibração
- Mifflin–St Jeor estima repouso; fator de atividade estima TDEE. Não é calorimetria indireta nem medição de gasto individual.
- O otimizador ajusta os alimentos que existem na base. Se a diferença ficar acima de ±5%, exibe o desvio e não declara sucesso.
- A distribuição de energia entre dias de treino e descanso mantém a média semanal; não pressupõe que o treino seja uma licença para compensar alimentação sem controle.
- Evolução de peso, desempenho, fome, adesão e recuperação devem ser revisados semanalmente. Mudanças na meta energética exigem nova geração e aprovação do mentor.
- O algoritmo não infere calorias de treino a partir de séries ou nomes de exercícios, pois o app ainda não registra duração e intensidade de forma suficiente para isso.

### Dez referências principais da pesquisa
1. Mifflin et al. (1990), equação de gasto energético de repouso. https://doi.org/10.1093/ajcn/51.2.241
2. NICE NG246 (2025), abordagem dietética individualizada e uso supervisionado de dietas de baixa energia. https://www.nice.org.uk/guidance/ng246/chapter/Physical-activity-and-diet
3. Diretriz Brasileira de Obesidade (2025), posicionamento de ABESO, SBD, SBC, SBEM e ABS; déficit inicial individualizado e reavaliação. https://doi.org/10.36660/abc.20250621
4. ISSN Position Stand: Protein and Exercise (2017), ingestão diária e distribuição de proteína para exercício. https://pmc.ncbi.nlm.nih.gov/articles/PMC5477153/
5. ISSN Position Stand: Diets for Body Weight Reduction (2026), déficit, proteína, treino resistido e frequência flexível de refeições. https://pmc.ncbi.nlm.nih.gov/articles/PMC13665703/
6. ISSN Position Stand: Diets and Body Composition (2017), déficit para perda de gordura e superávit para ganho de massa magra. https://pubmed.ncbi.nlm.nih.gov/28630601/
7. Larson-Meyer et al. (2022), revisão crítica das recomendações de ganho de peso em atletas. https://doi.org/10.1007/s13668-022-00395-3
8. ACSM (2025), síntese de 137 revisões sobre prescrição de treinamento resistido e hipertrofia. https://pubmed.ncbi.nlm.nih.gov/41843416/
9. IOC Consensus Statement on Relative Energy Deficiency in Sport (2023), disponibilidade energética e risco de baixa energia. https://bjsm.bmj.com/content/57/17/1073
10. NIDDK Body Weight Planner, modelo dinâmico de mudança de peso e adaptação do gasto energético. https://www.niddk.nih.gov/bwp
11. TACO 4ª edição — NEPA/Unicamp, fonte brasileira de composição de alimentos. https://nepa.unicamp.br/tabela-brasileira-de-composicao-de-alimentos-4a-edicao/
12. Hall et al. (2015), revisão sistemática sobre compensações fisiológicas e comportamentais na mudança de peso. https://pubmed.ncbi.nlm.nih.gov/25323965/


## REV 0.6 — Recalibração adaptativa semanal
- Check-in semanal registra peso, cintura, quadril, adesão alimentar, desempenho percebido, recuperação e observações em `db.weeklyCheckins`.
- O motor exige dois registros com intervalo mínimo de sete dias e considera ritmo semanal, cintura, adesão, desempenho, recuperação e variação de carga média nos exercícios coincidentes (janelas de 14 dias).
- Ajustes propostos são conservadores: até ±5% em redução de gordura e ±3% em ganho/manutenção, conforme regras descritas em `docs/releases/REV-0.6.md`.
- Baixa adesão (<80%), desempenho/recuperação ≤2 ou queda ≥10% na carga média comparável bloqueiam restrição energética. Uma medida isolada não dispara recalibração.
- O mentor escolhe explicitamente gerar nova versão; o plano aprovado anterior é arquivado e a nova versão fica como rascunho aguardando aprovação.
- Não há alteração de schema Supabase: os novos registros ficam no JSONB existente de `program_state.data`.


## REV 0.7 — Distribuição nutricional por refeição
- Metas de energia, proteína, carboidratos e gorduras são distribuídas entre as refeições; energia e proteína diárias permanecem as metas soberanas.
- O mentor pode configurar horários de cada refeição, horário do treino e perfil de distribuição energética (equilibrada, mais cedo ou mais tarde).
- A proximidade do treino prioriza energia/carboidratos no pré e pós-treino, sem aumentar o total diário.
- Registros de fome/saciedade dos últimos sete dias podem deslocar 6% da participação relativa para uma refeição identificada, somente após pelo menos dois registros convergentes; a energia diária não muda.
- A busca de porções de 120 estados agora considera desvio de energia/proteína diário e por refeição, além de carboidratos e gorduras por refeição.
- Novas configurações persistem em `db.mealPlanSettings` e no snapshot do cardápio; nenhuma migração Supabase foi necessária.
- Limites, evidências e validação: `docs/releases/REV-0.7.md`.


## REV 0.8 — Motor inteligente de substituição alimentar

### Busca e equivalência
- A substituição deixa de aplicar automaticamente uma única opção. O mentor abre uma lista de até cinco alternativas elegíveis, ranqueadas por distância nutricional.
- A busca permanece na mesma categoria do alimento original, respeita alergias, intolerâncias, recusas e exclusões já registradas e evita repetir no mesmo dia um alimento que já esteja no cardápio.
- Para cada candidato, o motor testa porções de 5 g entre 5 e 500 g e escolhe a quantidade que minimiza simultaneamente os desvios relativos de energia, proteína, carboidratos, gorduras e fibras.
- A função de pontuação pondera energia (1,15), proteína (1,55), carboidratos (0,85), gordura (0,65) e fibras (0,55). O limiar operacional de elegibilidade é 1,05; a lista mostra os desvios para revisão humana.
- O ranqueamento penaliza repetição ao longo dos sete dias, favorece alimentos explicitamente indicados como preferidos e considera custo quando o alimento personalizado possui preço cadastrado.

### Disponibilidade e custo
- Cadastro de alimento personalizado aceita custo opcional em R$/100 g e um indicador de disponibilidade.
- Itens personalizados marcados como indisponíveis são removidos da busca. O motor também reconhece stockGrams quando essa propriedade estiver presente nos dados; a porção não excede o estoque informado.
- Alimentos da TACO não recebem preço ou estoque presumido. Sem dados de custo, o motor não inventa comparações econômicas.

### Aplicação e auditoria
- A interface exibe alternativas e macros antes da aplicação; o mentor escolhe explicitamente a opção.
- Ao aplicar, o motor recalcula a refeição, o dia e a semana, incluindo energia, proteína, carboidratos, gorduras e fibras.
- O histórico registra alimento e porção anteriores/novos, pontuação, erros nutricionais por dimensão, repetição semanal e efeito do custo.
- Se o plano estava aprovado, a versão aprovada é arquivada e a versão modificada retorna a rascunho. Uma nova aprovação do mentor é obrigatória.
- Os controles permanecem indisponíveis para o perfil de participante.

### Evidência e limites
- Chan & Tagkopoulos (2026), PLOS Digital Health, avaliaram substituições de um a três ingredientes e ajuste de porções em refeições reais/modeladas; os resultados apoiam a abordagem de mudanças pequenas, adequação nutricional e consideração de custo, mas não validam clinicamente este motor específico. https://doi.org/10.1371/journal.pdig.0001367
- A composição alimentar continua baseada na TACO ou em rótulo/fonte informada para alimentos personalizados. Valores médios de tabelas não garantem a composição exata de cada preparação.
- O algoritmo compara nutrientes disponíveis no catálogo; não estima biodisponibilidade, resposta glicêmica, digestibilidade, contaminação cruzada, qualidade sensorial ou estoque de mercado não cadastrado.
- A equivalência é uma aproximação matemática para apoiar a revisão do mentor, não uma prescrição clínica automática.
- Nenhuma migração Supabase foi necessária; o histórico permanece no JSONB existente program_state.data.


## REV 0.9 — Otimizador global de cardápios em sete dias

### Otimização conjunta
- O gerador executa uma segunda etapa após otimizar cada dia: avalia o cardápio completo de sete dias, em vez de tratar os dias como problemas isolados.
- Para cada componente elegível, considera até 14 candidatos do mesmo grupo nutricional, respeitando exclusões, disponibilidade, estoque informado e duplicidade dentro da refeição.
- Testa porções em incrementos de 5 g, numa faixa de 70% a 130% da porção atual, limitada a 5–500 g e ao estoque cadastrado.
- A função objetivo considera desvios de energia diária, insuficiência/excesso de proteína, aderência energética por refeição, repetição do mesmo alimento e concentração excessiva na mesma família proteica.
- A penalidade operacional é de 7,5 pontos por ocorrência do mesmo alimento além da primeira e 3,5 pontos por ocorrência de uma família proteica além da segunda. Os pesos são parâmetros heurísticos, não limites clínicos.
- Preferências alimentares e custo informado por 100 g influenciam a seleção preliminar de candidatos. O custo só é considerado quando efetivamente cadastrado; não há preço presumido para TACO.
- A busca é uma heurística gulosa de melhoria local. Ela mantém uma alteração somente quando reduz o objetivo global; não garante ótimo matemático global.

### Variedade, custo e disponibilidade
- O relatório semanal mostra alimentos distintos, alimentos repetidos, famílias proteicas distintas, ajustes aplicados e evolução do objetivo.
- O custo apresentado é somente o subtotal dos componentes com preço cadastrado, acompanhado da quantidade de itens cobertos. Não representa o custo total quando faltam preços.
- Alimentos personalizados indisponíveis ou sem estoque suficiente não entram como candidatos. Se um alimento já presente no cardápio passar a indisponível, o otimizador tenta substituí-lo por alternativa elegível.
- A busca permanece dentro do mesmo grupo nutricional do componente original; não transforma automaticamente fruta em cereal, vegetal em proteína ou equivalentes entre grupos.

### Aplicação e aprovação
- A geração do cardápio executa automaticamente a otimização semanal após a otimização diária.
- O mentor pode executar novamente pelo controle “Reotimizar os sete dias”, disponível na aba Alimentação e no resumo da aba Cardápios.
- Se o plano estava aprovado, a versão anterior é arquivada antes da reotimização. A versão alterada retorna a rascunho e exige nova aprovação.
- Os indicadores e o registro das alterações ficam no próprio objeto do plano, dentro de program_state.data. Nenhuma migração Supabase foi necessária.

### Limites
- A função objetivo é uma heurística de organização, variedade e aproximação das metas já calculadas pelo motor anterior; não substitui avaliação clínica nem prova adequação nutricional.
- A variedade é limitada pelo catálogo e pelas restrições da avaliação. A base TACO não contém preços comerciais, estoque de mercado ou disponibilidade regional em tempo real.
- O otimizador não estima biodisponibilidade, resposta glicêmica, digestibilidade, preparo, desperdício, sazonalidade ou preferências sensoriais além dos campos existentes.
- A composição alimentar continua sujeita à variabilidade de alimentos, marcas, cortes e métodos de preparo.

### Referências de dados
- NEPA/UNICAMP. Tabela Brasileira de Composição de Alimentos — TACO, 4ª edição. https://nepa.unicamp.br/tabela-brasileira-de-composicao-de-alimentos-4a-edicao/
- FAO/INFOODS. Food composition data — uso e limitações de dados de composição. https://www.fao.org/infoods/infoods/tables-and-databases/en/


## REV 1.0 — Ciclo adaptativo de execução

A REV 1.0 compara médias dos registros alimentares reais dos últimos sete dias com o cardápio semanal, mede cobertura dos dados, identifica desvios de energia/proteína e interpreta sinais registrados de fome/saciedade. A análise é armazenada no plano e aguarda revisão do mentor. Registros incompletos não são tratados como zero; nenhuma meta, porção ou plano aprovado é alterado automaticamente. Reutiliza a recalibração semanal existente e não exige migração do Supabase.


## REV 1.1 — Recalibração aprovada pelo mentor

A análise da REV 1.0 passa a persistir a decisão numérica da tendência semanal. O mentor pode manter o plano atual ou aprovar explicitamente um ajuste energético conservador (limite operacional de ±5%) quando houver recomendação válida. A aprovação arquiva a versão aprovada de origem, clona o plano, recalcula a distribuição diária de energia e metas por refeição usando `distributeMealTargets` e `optimizeMenuDayPortions`, reaplica o otimizador global de sete dias e grava uma nova versão como rascunho. A meta proteica e as regras de açúcar/refinados, teto de frutas e fibras permanecem preservadas. O participante só recebe a nova versão após aprovação posterior do mentor. Sem migração de banco; histórico e decisões ficam no JSONB existente.
