# Perfil corporal e personalização do planejamento alimentar

## Persistência
- Altura, peso inicial e meta de peso ficam em `db.bodyProfile`.
- A pesagem atual continua vindo dos registros diários em `db.days[date].weight`.
- Os dados são salvos pelo fluxo existente em `program_state.data` (JSONB); nenhuma tabela ou coluna nova é necessária.
- Os campos são sincronizados junto do estado do participante e preservados pelo merge existente.

## Evolução
- Exibe altura, peso atual (ou peso de referência quando ainda não há pesagem), peso inicial, meta e distância restante.
- Calcula o progresso entre o peso inicial e a meta, incluindo metas de redução ou aumento.
- Exibe IMC apenas como indicador de referência/triagem, sem utilizá-lo isoladamente para prescrever dieta ou definir a meta.

## Personalização do cardápio
O motor de seis semanas agora consome dados textuais da Avaliação inicial para:
- identificar horários informados nas respostas de refeições, primeira refeição, lanches e jantar;
- sugerir a quantidade de refeições a partir da resposta sobre refeições habituais, como valor inicial editável;
- priorizar proteínas mencionadas e excluir famílias explicitamente recusadas;
- gravar no rascunho quais horários, preferências e exclusões foram interpretados.

As opções de proteína continuam calculadas pela base nutricional existente e pela meta proteica definida pelo mentor. O algoritmo apresenta alternativas, não itens para somar.

## Limite funcional desta revisão
Esta revisão melhora a personalização do motor existente, mas ainda não constitui um cardápio completo com todos os componentes de cada refeição. Para isso, a próxima evolução deve estruturar preferências/recusas, alergias e intolerâncias, alimentos habituais e porções da avaliação, ampliar a base de alimentos e calcular cada refeição respeitando os limites diários da fase.

## Verificação
- JavaScript inline completo compilado.
- Teste de regras: preferência por carne bovina, frango e ovos; exclusão de peixe.
- Teste de extração: 3 refeições às 07:00, 12:30 e 19:00.
- Nenhuma alteração de schema ou escrita no banco de dados durante esta revisão.
