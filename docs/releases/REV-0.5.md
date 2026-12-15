# REV 0.5 — Planejador alimentar adaptativo e cardápios diários

## Base
- Repositório: proxytransfer/Mentor_GEN1
- Base: main após REV 0.4 (1b508061f3c34aeb228a7399d709b470addfd1ef)
- Branch: feat/adaptive-meal-planner-rev-0-5
- Persistência: JSONB existente em program_state.data; nenhuma migração Supabase.

## PRESERVADO
- Navegação, avaliação, check-ins, registro alimentar, treino, cardio, recuperação, evolução, recompensas e sincronização.
- Metas clínicas, aprovação do mentor, histórico de versões e auditoria da REV 0.4.
- Nível 2: açúcar adicionado e carboidratos refinados seguem metas separadas; carboidratos totais sem corte automático; frutas até 200 g/dia; vegetais, leguminosas e fibras preservados.
- Participante vê somente plano aprovado e não recebe controles de edição.

## ADICIONADO
1. Objetivo: redução de gordura, manutenção/recomposição ou ganho de massa. Redução exige peso-meta inferior ao atual; ganho aceita peso-meta igual (recomposição) ou superior.
2. Perfil de treino: musculação/resistência, misto, cardio/endurance ou sem treino; sessões semanais.
3. Metas: redução com déficit limitado ao menor entre 500 kcal/dia e 20% do TDEE; manutenção no TDEE; ganho com superávit até 5% do TDEE e limitado a 250 kcal/dia.
4. Proteína inicial: ganho 1,8 g/kg do peso atual; redução com resistência/misto 1,7 g/kg do menor entre peso atual e meta; redução sem resistência 1,4 g/kg. A meta progride da linha de base até a meta clínica ao longo das seis semanas. Faixas visíveis e revisão do mentor mantidas.
5. Periodização semanal: dias de resistência/misto recebem até +5%; cardio até +3%; descanso compensa proporcionalmente, mantendo média semanal.
6. Otimizador de porções por beam search com 120 estados. Ajusta proteína, fontes de carboidrato e azeite; resolução de 5 g para alimentos e 1 g para azeite. Faixas: proteína 30–300 g; carboidratos 20–300 g; azeite 0–10 g. Minimiza desvio energético e mantém proteína próxima da meta. Registra diferença e sinaliza dias fora de ±5%.
7. Catálogo TACO ampliado para 39 alimentos: arroz integral, batata-doce, batata inglesa, mandioca, milho, pão integral e azeite de oliva adicionados.
8. Nova aba Cardápios: seletor semanal, navegação de sete dias, refeições, porções, macros, totais e identificação de treino/descanso. Controles de ajuste e substituição exclusivos do mentor.

## ALTERADO
- Geração semanal otimiza porções pela meta energética, proteica e dias de treino.
- Alimentos variam entre fontes do catálogo TACO.
- Alterar objetivo, treino, frequência, peso ou metas invalida revisão clínica anterior.
- Alterar peso-meta/altura invalida cálculo clínico anterior.

## REMOVIDO
- Nenhuma aba, funcionalidade, registro ou histórico removido.

## Pesquisa — 12 referências
1. Mifflin et al. (1990): https://doi.org/10.1093/ajcn/51.2.241
2. NICE NG246 (2025): https://www.nice.org.uk/guidance/ng246/chapter/Physical-activity-and-diet
3. Diretriz Brasileira de Obesidade (2025): https://doi.org/10.36660/abc.20250621
4. ISSN Protein and Exercise (2017): https://pmc.ncbi.nlm.nih.gov/articles/PMC5477153/
5. ISSN Diets for Body Weight Reduction (2026): https://pmc.ncbi.nlm.nih.gov/articles/PMC13665703/
6. ISSN Diets and Body Composition (2017): https://pubmed.ncbi.nlm.nih.gov/28630601/
7. Larson-Meyer et al. (2022): https://doi.org/10.1007/s13668-022-00395-3
8. ACSM Resistance Training (2025): https://pubmed.ncbi.nlm.nih.gov/41843416/
9. IOC REDs Consensus (2023): https://bjsm.bmj.com/content/57/17/1073
10. NIDDK Body Weight Planner: https://www.niddk.nih.gov/bwp
11. TACO 4ª edição — NEPA/Unicamp: https://nepa.unicamp.br/tabela-brasileira-de-composicao-de-alimentos-4a-edicao/
12. Hall et al. (2015): https://pubmed.ncbi.nlm.nih.gov/25323965/

## Verificação executada
- JavaScript inline completo compilado.
- scripts/test-meal-engine.mjs executado em runtime JavaScript isolado com o index.html da branch: PASS.
- scripts/validate-inline-js.mjs executado no mesmo runtime: PASS.
- Testes funcionais adicionais nas funções reais extraídas: redução, manutenção, ganho, gasto energético, déficit/superávit, proteína por objetivo, sete dias, quatro refeições, quatro dias de treino, três dias de descanso, média semanal preservada, macros finitos e otimização dentro de ±5% no cenário testado.
- IDs HTML sem duplicação.
- Não executado: Node.js instalado no repositório, Android físico, sincronização Supabase real, deploy Render ou smoke test de produção.
- Nenhuma migração Supabase.

## Limitações
- Mifflin–St Jeor e TDEE são estimativas, não calorimetria.
- Catálogo curado ainda é menor que o TACO completo; quando os alimentos não fecham a meta, o motor exibe o desvio.
- Distribuição em dias de treino é periodização da meta semanal, não medição de gasto por sessão.
- Condições clínicas especiais continuam exigindo avaliação individual.

## Estado
Integrado à main pelo PR #42. Commit de integração: e89bd1fac265aa361fe8f978e024a303bfb6a5e6. Render publicou esse commit como live (dep-dcgsjlfb9u1s73bt9630). Ajuste de apresentação pós-merge na main: c54fa4d4df63c8c7b4b9ed96b95afe3655c1a221; novo deploy automático em andamento.
