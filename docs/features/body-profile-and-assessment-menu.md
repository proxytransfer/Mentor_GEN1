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
