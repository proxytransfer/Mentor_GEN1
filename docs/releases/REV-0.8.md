# REV 0.8 — Motor inteligente de substituição alimentar

## Objetivo
Evoluir a substituição simples existente para um motor de alternativas ranqueadas, com equivalência multidimensional de nutrientes, ajuste de porção, variedade semanal, filtros de disponibilidade e custo cadastrado.

## PRESERVADO
- REV 0.5: cálculo estimado de metas, objetivos de redução/manutenção/ganho, progressão proteica, otimização de porções e catálogo TACO.
- REV 0.6: check-ins, recalibração assistida e aprovação explícita do mentor.
- REV 0.7: metas por refeição, horários, proximidade do treino e sinais de fome/saciedade.
- Dados de avaliação, preferências, alergias, intolerâncias, cardápios, histórico, ajustes e sincronização existentes.
- Regra Nível 2: açúcar adicionado e carboidratos refinados separados; sem corte automático de carboidratos totais; frutas até 200 g/dia e preservação de vegetais, leguminosas e fibras.
- Nenhuma migração de schema Supabase.

## ADICIONADO
- Lista de até cinco substitutos elegíveis por alimento, apresentada antes da aplicação.
- Busca de porção em incrementos de 5 g, entre 5 e 500 g, com otimização conjunta de energia, proteína, carboidratos, gorduras e fibras.
- Pontuação com pesos: energia 1,15; proteína 1,55; carboidratos 0,85; gorduras 0,65; fibras 0,55.
- Limiar de elegibilidade 1,05, com exibição dos desvios individuais para o mentor.
- Filtro de disponibilidade (available diferente de false) e suporte a limite de estoque (stockGrams) quando informado.
- Campo opcional de custo em R$/100 g para alimentos personalizados; custo só influencia a ordem quando os dados necessários existem.
- Preferência alimentar como fator de ranqueamento e penalidade progressiva para repetição ao longo dos sete dias.
- Histórico detalhado por substituição: versão do motor, alimentos, gramas, pontuação, desvios por macro, repetição e efeito do custo.
- Atualização dos totais da refeição, dia e semana após aplicar a alternativa.

## ALTERADO
- O controle antigo de substituição imediata agora abre um seletor de alternativas ranqueadas.
- A aplicação exige escolha explícita do mentor.
- Planos aprovados continuam sendo arquivados antes da edição e retornam a rascunho, exigindo nova aprovação.
- Cadastro personalizado agora aceita custo opcional e disponibilidade.
- Os dois pontos de edição — visão semanal da aba Alimentação e visão diária da aba Cardápios — usam o mesmo motor.

## REMOVIDO
- Nada.

## Critérios e limites
- Candidatos permanecem na mesma categoria nutricional do alimento original; não há equivalência cruzada automática entre categorias.
- A busca considera apenas os nutrientes existentes na base. Não infere açúcar adicionado, micronutrientes ausentes, digestibilidade, biodisponibilidade ou resposta glicêmica.
- Alimentos TACO não recebem preço, estoque ou disponibilidade comercial inventados.
- Sem preço cadastrado, custo não participa da pontuação. Sem estoque cadastrado, não se presume quantidade disponível.
- A tabela TACO e rótulos fornecem estimativas de composição, não análise laboratorial da preparação individual.
- O limiar é operacional e deve ser revisto pelo mentor; não significa equivalência clínica perfeita.

## Referências técnicas
1. Chan T, Tagkopoulos I. (2026). Translating dietary standards into healthy meals with few-ingredient substitutions. PLOS Digital Health. https://doi.org/10.1371/journal.pdig.0001367
2. FAO. Food Composition Data — variabilidade dos alimentos e limites das tabelas de composição. https://www.fao.org/4/y4705e/Y4705E06.htm
3. NEPA/UNICAMP. Tabela Brasileira de Composição de Alimentos — TACO, 4ª edição. https://nepa.unicamp.br/tabela-brasileira-de-composicao-de-alimentos-4a-edicao/

## Verificação desta revisão
- Compilação de todo o JavaScript inline contra o index.html atual: PASS.
- Execução isolada dos algoritmos extraídos do código real: PASS para ranking de candidatos, faixa e incremento de porção, penalidade de repetição semanal e aplicação com arquivamento de plano aprovado.
- Verificação estática de controles nos dois modos de cardápio, filtros, histórico e custo/estoque: PASS.
- Suíte Node.js do repositório, navegador real, Android e sincronização real Supabase: ainda não executados.
- Nenhuma alteração em tabelas ou colunas Supabase.

## Estado de integração
- Branch: feat/food-substitution-engine-rev-0-8
- PR #45: merged — https://github.com/proxytransfer/Mentor_GEN1/pull/45
- Commit de integração: e69a49dc0ff8e89e3a1abfbe9ed2b219b95a4c98
- Deploy Render do código REV 0.8: dep-dcgve3tbedkc73c5pmu0 — live.
- Deploy do checkpoint documental: dep-dcgve649v7es73efcu70 — live.