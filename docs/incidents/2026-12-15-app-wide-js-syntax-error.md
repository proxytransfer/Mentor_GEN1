# Incident: aplicação inteira interrompida por erro de sintaxe JavaScript

- Data: 2026-12-15
- Arquivo afetado: `index.html`
- Sintoma: abas selecionavam visualmente, mas o conteúdo não abria; inicialização geral não executava.
- Causa raiz: em `renderMyEvolution()`, o SVG da ilustração de mobilidade foi concatenado como markup HTML cru, fora de uma string/template literal. O parser JavaScript encontrou o primeiro elemento SVG e lançou `SyntaxError: Invalid or unexpected token`. Como o app usa um único script inline, o navegador descartou o script inteiro — não apenas a função da ilustração.
- Correção: encapsular todo o markup do painel em template literal válido, preservando SVG, atributos, conteúdo dinâmico e ação de salvar.
- Commit corretivo: `683b3ada9d304b1f04d4674a53c84f0ca143f2d4`.
- PR: [#35](https://github.com/proxytransfer/Mentor_GEN1/pull/35).
- Deploy Render: `dep-dcgoe1142hec739b8fm0` (`live`).

## Prevenção obrigatória

1. Antes de abrir/mesclar qualquer PR que altere `index.html`, extrair e compilar o script inline completo com `new Function(script)` ou executar `node scripts/validate-inline-js.mjs`.
2. Não validar somente funções isoladas: erro de sintaxe em qualquer trecho invalida o script inteiro.
3. Depois do deploy, confirmar a revisão publicada e testar a navegação real.

## Como diagnosticar novamente

1. Buscar o primeiro erro vermelho no console do navegador, não começar alterando listeners de clique.
2. Baixar a versão exata da branch/commit que falha.
3. Compilar o script inline inteiro; se falhar, localizar a função/linha inválida.
4. Corrigir a origem, compilar novamente e só então publicar.

## Lição técnica

Quando várias funções aparentemente independentes deixam de funcionar ao mesmo tempo, verificar primeiro se o script compartilhado foi parseado. Uma falha de sintaxe no script global explica sintomas simultâneos de navegação, inicialização e renderização.
