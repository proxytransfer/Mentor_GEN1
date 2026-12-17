# REV — Programação semanal PãoFit: cinco dias completos

## PRESERVADO
- Navegação e estrutura das abas existentes.
- Dados salvos em `db.trainingProgram`, `db.workouts` e demais registros.
- Identificadores antigos de treino não foram apagados nem reutilizados para movimentos diferentes.
- Estética PãoFit: cores suaves, cartões arredondados, ilustrações de fallback e layout responsivo.

## ADICIONADO
- Segunda a sexta com cinco blocos de supersérie por dia.
- Dois movimentos independentes por bloco: 50 exercícios emparelhados.
- Finalização abdominal diária: cinco exercícios adicionais.
- Foto com crédito/fonte por movimento; se a imagem remota falhar, aparece a arte vetorial local.
- Detalhes de foco muscular, execução, cadência, séries, repetições, descanso, carga e observações.
- 220 caixas de séries independentes (44 por dia), com persistência em `db.trainingProgram`.
- Finalização diária: 20 minutos de esteira e 20 minutos de bicicleta.

## ALTERADO
- Segunda e terça substituídas pela prescrição mais recente enviada.
- Quarta, quinta e sexta deixaram de ser placeholders e receberam a prescrição completa.
- Renderização dos cinco painéis passou a usar uma única estrutura de dados, reduzindo divergência entre dias.
- Progresso por dia agora é calculado pelas 44 séries daquele painel.

## REMOVIDO
- Apenas o HTML antigo/obsoleto da programação de segunda e terça e os placeholders de quarta a sexta. Os dados persistidos e o histórico não foram removidos.

## VALIDAÇÃO
- Compilação sintática dos scripts inline.
- Renderização isolada da semana: cinco dias, cinco superséries por dia, 55 cartões de movimento.
- 220 identificadores de séries únicos e independentes.
- Cinco finalizações de cardio.
- Verificação dos movimentos prescritos pelo usuário.
- Fallback visual quando a imagem externa não carregar.

## PENDENTE
- Teste visual em navegador móvel e confirmação de carregamento das fontes de imagem na rede do dispositivo.
- Persistência Supabase ponta a ponta após a publicação.
