# REV 0.9 — Otimizador semanal inteligente de cardápios

## Objetivo
Passar da otimização isolada de cada dia para uma segunda etapa que avalia e melhora o conjunto dos sete dias, equilibrando metas existentes, variedade, repetição, famílias proteicas, preferências, preço informado e disponibilidade.

## PRESERVADO
- REV 0.5: metas energéticas e proteicas, objetivos de redução/manutenção/ganho, TACO e otimizador diário de porções.
- REV 0.6: check-ins, evolução e recalibração assistida com aprovação do mentor.
- REV 0.7: distribuição por refeição, horários, proximidade do treino e sinais de fome/saciedade.
- REV 0.8: substituições ranqueadas, filtros de alergia/intolerância, custo/estoque cadastrados e histórico de substituição.
- Dados dos participantes, avaliações, cardápios, histórico, sincronização e regras nutricionais Nível 2.
- Nenhuma migração de schema Supabase.

## ADICIONADO
- Otimizador global de sete dias executado automaticamente após a otimização individual de cada dia.
- Até 14 candidatos do mesmo grupo nutricional por componente, filtrados por restrições, disponibilidade, estoque e duplicidade na refeição.
- Teste de porções de 70% a 130% da porção atual, em passos de 5 g, limitado a 5–500 g e ao estoque informado.
- Objetivo conjunto: erro energético diário, insuficiência/excesso proteico, aderência às metas energéticas por refeição, repetição de alimentos e concentração por família proteica.
- Penalidade de 7,5 pontos por ocorrência de alimento além da primeira e 3,5 pontos por ocorrência de família proteica além da segunda.
- Preferências e custo cadastrado usados para ordenar candidatos; nenhum preço é presumido para alimentos TACO.
- Relatório com alimentos distintos, repetição, famílias proteicas, mudanças, evolução do objetivo e cobertura de preços cadastrados.
- Controle manual para reotimizar os sete dias, presente na visão semanal e no resumo da visão diária.
- Histórico de mudanças com dia, refeição, alimento anterior/novo e porções.
- Substituição de alimentos existentes que tenham sido marcados indisponíveis, quando houver alternativa elegível.

## ALTERADO
- Geração passa a executar otimização diária seguida da otimização semanal.
- A reotimização de um plano aprovado arquiva primeiro a versão aprovada, altera o plano e retorna seu estado para rascunho.
- O painel de custo identifica explicitamente que exibe apenas subtotal dos itens com preço informado, não custo integral quando a cobertura é parcial.

## REMOVIDO
- Nada.

## Método e limites
- Heurística gulosa de melhoria local: cada alteração é mantida somente quando reduz o objetivo global; não garante ótimo matemático global.
- A busca permanece no mesmo grupo nutricional e não faz equivalência cruzada entre categorias.
- Os pesos de variedade são parâmetros de engenharia, não limiares clínicos.
- Disponibilidade e estoque são considerados somente quando informados no cadastro; não há consulta a estoque comercial em tempo real.
- Custo é considerado somente para alimentos com preço cadastrado. Alimentos sem preço não são tratados como gratuitos.
- Não estima biodisponibilidade, resposta glicêmica, digestibilidade, preparo, sazonalidade ou qualidade sensorial.
- A composição alimentar continua baseada na TACO e nos dados de rótulos/cadastros personalizados, sujeitos à variabilidade real.

## Verificação desta revisão
- Compilação do JavaScript inline do index.html: PASS.
- Sintaxe dos scripts de teste e validação: PASS.
- Execução isolada do otimizador usando as funções extraídas do código real: PASS.
- Fixture de sete dias com alimento repetido: diversidade de 1 para 4 alimentos, famílias proteicas de 1 para 3; objetivo caiu de 1.022,633 para 701,598; 7 componentes ajustados.
- Alimentos existentes marcados indisponíveis foram substituídos quando havia alternativas elegíveis: PASS.
- Geração integrada de sete dias, com três refeições e três dias de treino: PASS; 19 componentes ajustados; diversidade subiu de 34 para 39; média energética semanal calculada em 1.821,8 kcal/dia e proteína em 127,5 g/dia para a fixture de teste.
- IDs HTML fixos duplicados: nenhum.
- Node.js real executando a suíte completa, navegador/Android e sincronização real Supabase: ainda não executados.

## Estado de integração
- Branch: feat/weekly-menu-optimizer-rev-0-9
- PR #46: merged — https://github.com/proxytransfer/Mentor_GEN1/pull/46
- Commit de integração: 4a843ca52042af667eb2828c8a9854ab34935e00
- Deploy Render do código REV 0.9: dep-dcgvmuek1f9s73ba3000 — live.
- URL publicada: https://mentor-gen1-nivel2.onrender.com