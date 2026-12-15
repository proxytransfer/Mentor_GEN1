# REV 0.4 — Metas clínicas e adaptação do cardápio

## Base
- Repositório: `proxytransfer/Mentor_GEN1`
- Base de desenvolvimento: `main` em `3e2f9b11bce4a9db19122ddbf9baaacb769aca79`
- Branch: `feat/clinical-goals-variety-rev-0-4`
- Persistência: estado JSONB existente em `program_state.data`; sem migração Supabase.

## PRESERVADO
- Navegação, acompanhamento diário, avaliação inicial, check-ins, treino, evolução, recompensas e sincronização.
- Cardápio de sete dias, catálogo TACO curado, preferências, alergias/intolerâncias e exclusões.
- Redução separada de açúcar adicionado e carboidratos refinados; carboidratos totais seguem informativos; frutas até 200 g/dia; vegetais, leguminosas e fibras continuam no motor.
- Ajuste de porções, histórico imutável de versões aprovadas e aprovação obrigatória do mentor.

## ADICIONADO
1. **Estimativa de metas clínicas**
   - Mifflin–St Jeor para gasto de repouso; idade limitada à faixa de validação original de 19–78 anos.
   - Fatores de atividade selecionáveis: 1,20 / 1,40 / 1,60 / 1,90.
   - Ritmo de redução de 0,25 ou 0,50 kg/semana, ou manutenção.
   - Déficit teórico limitado ao menor valor entre 500 kcal/dia e 20% do gasto energético total estimado.
   - Proteína inicial de 1,4 g/kg do menor entre peso atual e meta de peso; exibe faixa de 1,2–1,6 g/kg.
   - Dados, equação, gasto de repouso, gasto total, déficit aplicado, meta energética, referência proteica e avisos são preservados no snapshot do plano.
   - Condição clínica especial marcada bloqueia o cálculo automático. O mentor precisa confirmar a revisão antes de gerar o cardápio.
   - Metas manuais continuam possíveis; mudanças nas entradas/metas invalidam a confirmação de cálculo anterior.

2. **Substituição de alimentos**
   - Botão de substituição equivalente para o mentor.
   - Busca alternativa na mesma categoria, respeitando restrições alimentares e evitando repetição no dia.
   - Ajusta a porção para aproximar a energia e compara energia, proteína, carboidratos, gordura e fibras.
   - Recalcula macros e totais; registra alimento/porção anterior e nova, refeição, data e distância calculada.
   - Substituição em plano aprovado arquiva a versão anterior e retorna a atual para rascunho.

## ALTERADO
- Campo de energia passou a aceitar meta calculada ou informada manualmente.
- Geração de cardápio passa a exigir confirmação do mentor quando utiliza metas clínicas calculadas.
- Alterações de dados clínicos ou valores energéticos/proteicos invalidam a confirmação anterior.

## REMOVIDO
- Nenhum componente ou dado removido.

## Verificação executada
- JavaScript inline completo compilado com `new Function`.
- Testes funcionais executados em ambiente JavaScript isolado contra as funções reais extraídas do `index.html`:
  - geração de 7 dias e 3 refeições/dia;
  - macros finitos;
  - limite de frutas;
  - presença de vegetais e leguminosas;
  - fases independentes de açúcar e refinados;
  - ausência de corte automático de carboidratos totais;
  - exclusão por alergia;
  - classificação de família proteica;
  - cálculo Mifflin–St Jeor, gasto total, teto de déficit e meta proteica;
  - bloqueio por condição clínica especial;
  - seleção de substituição equivalente;
  - ajuste de porção, arquivamento e retorno a rascunho.
- **Não executado:** Node.js no repositório, testes em dispositivo Android, sincronização real com Supabase, deploy Render ou smoke test de produção.
- Nenhuma alteração de schema Supabase.

## Referências técnicas
- Mifflin et al. (1990), DOI: https://doi.org/10.1093/ajcn/51.2.241
- ABESO (2022): https://pmc.ncbi.nlm.nih.gov/articles/PMC10251611/
- VA/DoD Obesity CPG (2025): https://www.healthquality.va.gov/HEALTHQUALITY/guidelines/CD/obesity/OBE-CPG_2025-Guideline_final_20251105.pdf
- NICE NG246 (2025): https://www.nice.org.uk/guidance/ng246/chapter/Physical-activity-and-diet

## Estado de entrega
Implementação na branch, aguardando revisão do diff e validação final do PR. Ainda não integrada ao `main` nem publicada no Render.
