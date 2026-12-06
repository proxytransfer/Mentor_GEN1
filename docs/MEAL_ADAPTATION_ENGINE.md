# Motor de adaptação alimentar — 6 semanas

## Estado desta implementação

O motor é executado no navegador, integrado ao index.html, e grava os planos no JSON individual de program_state. Não exige migração de banco: os novos campos são aditivos e mantêm os dados antigos.

## Metas por fase

As metas usam a linha de base original:
- Semanas 1–2: 50% de carboidratos totais e açúcar adicionado.
- Semanas 3–4: 25%.
- Semanas 5–6: 10%.
- Frutas: teto de 200 g/dia desde o início.

Carboidratos totais incluem arroz, feijão, massas, pães, frutas e outras fontes. Açúcar adicionado é medido separadamente. O campo legado de carboidratos refinados continua preservado para não quebrar dados antigos.

## Proteína

O mentor registra a proteína habitual da linha de base (g/dia) e a meta final definida pelo profissional responsável. O motor interpola progressivamente entre os dois valores ao longo das seis semanas e distribui a meta diária pelo número de refeições configurado. O aplicativo não determina autonomamente uma meta clínica de proteína.

## Jejum

- Já pratica: 12 h na semana 1; até 15 h a partir da semana 2.
- Não pratica, mas deseja iniciar: 8 h na semana 1; até 10 h a partir da semana 2.
- Não deseja jejum: nenhum jejum incluído.

A inclusão exige que o mentor marque a revisão de segurança. A duração é um limite de configuração, não uma obrigação diária ou indicação para pessoas com contraindicações.

## Gordura animal

A partir da semana 3, a progressão chega ao teto configurado gradualmente: semana 3 = 25%; semana 4 = 50%; semana 5 = 75%; semana 6 = 100%.

O mentor deve escolher uma interpretação antes de gerar:
1. 35 g de gordura para cada 100 g de proteína nutricional; ou
2. gordura equivalente a 35% do peso combinado de proteína + gordura.

Essas interpretações não são equivalentes. O valor é apresentado como teto matemático configurado, não como obrigação de consumo.

## Geração e aprovação

O gerador cria sete dias com a quantidade de refeições definida, distribui a meta progressiva de proteína por refeição e sugere alimentos proteicos já registrados ou citados nas preferências do questionário. O resultado fica como rascunho até aprovação do mentor.

A aplicação não converte descrições livres como “um bife médio” em composição nutricional precisa. Para cálculo exato de porções e macros por alimento, os registros precisam conter quantidades e valores nutricionais estruturados. Os planos anteriores são preservados em mealPlanHistory quando uma semana é regenerada.

## Persistência e compatibilidade

Novos dados: baseline.carbsTotal, baseline.protein, campos de alimento carbsTotal/fat/fruitGrams, mealPlanSettings, mealPlans e mealPlanHistory.

Os campos existentes (baseline.refined, food.refined, questionários, registros diários, treinos, recuperação, notas e sincronização) são mantidos.
## Base nutricional e calculadora de porções

- Catálogo embarcado e versionado em NUTRITION_DB_VERSION, sem dependência de serviço externo em tempo de execução.
- Valores de referência por 100 g de parte comestível, escalados linearmente: nutriente da porção = valor por 100 g × gramas / 100.
- O catálogo inicial contém 13 itens, identificados pelo número do alimento na TACO 4ª edição revisada e ampliada (NEPA/UNICAMP, 2011).
- Campos: energia (kcal), proteína, carboidratos da tabela, lipídeos e fibra alimentar.
- O açúcar adicionado não é inferido da composição natural. É mantido como campo separado; quando não informado, a interface o apresenta como desconhecido/parcial, não como zero confirmado.
- Registros antigos permanecem intactos. Alimentos anteriores sem carbsTotal são identificados como legado sem carboidratos totais estruturados; o campo histórico refined não é reinterpretado como carboidratos totais.
- Alimentos personalizados ficam em customNutritionFoods no JSON do participante e são sincronizados pela persistência existente.
- A base é curada e não é uma cópia integral dos 597 alimentos TACO. Próxima expansão pode importar o conjunto completo com metadados de origem e versão.

### Fontes de composição

- TACO 4ª edição revisada e ampliada, NEPA/UNICAMP (2011): https://nepa.unicamp.br/wp-content/uploads/sites/27/2023/10/taco_4_edicao_ampliada_e_revisada.pdf
- Página oficial NEPA/UNICAMP: https://nepa.unicamp.br/tabela-brasileira-de-composicao-de-alimentos-4a-edicao/
- A TBCA/USP explica a distinção entre carboidratos totais (incluem fibra) e disponíveis (excluem fibra): https://fcf.usp.br/tbca/

### Casos de cálculo de referência

- Frango grelhado, 150 g: 238,5 kcal; 48,0 g proteína; 3,75 g lipídeos; 0 g carboidratos.
- Banana prata, 100 g: 98 kcal; 1,3 g proteína; 26,0 g carboidratos; 0,1 g lipídeos; 2,0 g fibras.
- Patinho grelhado, 150 g: 328,5 kcal; 53,85 g proteína; 10,95 g lipídeos; 0 g carboidratos.

Os cálculos são proporcionais aos valores da tabela. O peso informado deve corresponder à parte comestível e ao estado de preparo descrito no alimento (cru/cozido/grelhado).