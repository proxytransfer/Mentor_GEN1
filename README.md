# Gessica Marques | Nível 2

Aplicativo mobile-first de acompanhamento de alimentação, treino, cardio, recuperação e evolução, preparado para uma conta de mentor gerenciar vários mentorados.

## Stack
- Frontend estático: HTML, CSS e JavaScript.
- Backend: Supabase Auth (sessão anônima), PostgreSQL, RPC e Row Level Security.
- Persistência local: `localStorage`, com sincronização remota após conectar.

## Configuração e estado do Supabase
O projeto conectado é `veuweoomdwycpgxmarjy`. O schema multi-mentorado, as migrations de avaliação durável e as migrations de sincronização atômica/delta foram aplicados e verificados no banco conectado. **Não execute novamente migrations antigas manualmente** nem reaplique scripts de bootstrap sobre um banco já inicializado. Para novas revisões, aplique somente migrations incrementais ainda não executadas, na ordem cronológica.

A autenticação anônima e as políticas RLS fazem parte do fluxo existente. Não habilite ou altere provedores sem necessidade operacional confirmada.

## Modelo multi-mentorado incluído no banco
- Um mentor pode ter vários participantes, sem limite artificial definido por SQL.
- Cada participante tem identificador, histórico e estado JSONB independentes.
- Códigos de acesso são individuais; o banco armazena somente SHA-256.
- RPCs: `join_program`, `list_mentees`, `create_mentee` e `delete_mentee`.
- A criação gera um código individual para o novo mentorado, retornado uma única vez pela RPC.
- A exclusão remove participante, registros, vínculos e convites associados por cascata.
- RLS limita o acesso ao mentor responsável e ao próprio participante.

## Códigos iniciais
Os códigos iniciais do mentor e da Gessica permanecem válidos. Não publique códigos em texto puro em repositórios ou documentação pública.

## Plano e capacidade
A aplicação não impõe um teto de quantidade de mentorados. No Supabase Free, a capacidade prática depende do consumo de banco, tráfego e demais cotas do projeto. O banco usa JSONB por participante; monitore o uso em **Project → Usage**.

## Estado real da entrega
- [x] Estrutura SQL multi-mentorado e RPCs versionadas e aplicadas.
- [x] Separação de dados por participante e políticas RLS verificadas.
- [x] Painel Mentor integrado às RPCs de gestão de mentorados.
- [x] Persistência independente da avaliação inicial em `program_assessments`.
- [x] Sincronização delta em três vias, checkpoint local e leitura de confirmação.
- [x] Testes SQL de autorização, isolamento e merge executados em transações revertidas.
- [ ] Teste real do usuário em celular e entre sessões/dispositivos independentes.
- [ ] Confirmar publicação do frontend e validar a versão servida pelo domínio de produção.
- [ ] Recuperar uma execução válida do GitHub Actions; a execução registrada para o commit `bc29259` terminou em `startup_failure` antes de criar jobs.

## Persistência obrigatória da avaliação inicial

- Ao salvar, as respostas são gravadas imediatamente no armazenamento local como cópia de contingência.
- Com o vínculo da mentorada ativo, o frontend grava a avaliação em `public.program_assessments`, tabela independente do documento geral, e lê o registro de volta para confirmar o conteúdo persistido.
- A avaliação também é espelhada em `public.program_state.data` para manter compatibilidade com o histórico e o mecanismo atual do aplicativo.
- O painel do mentor consulta a tabela independente da avaliação; portanto, a visualização não depende exclusivamente do espelhamento do JSON geral.
- A tabela usa RLS e restringe leitura/gravação aos membros vinculados ao participante (mentorada e mentor).
- Se estiver offline ou sem sessão, a avaliação permanece no aparelho com indicação explícita de sincronização pendente. Ao reconectar, o aplicativo tenta enviar novamente. Nunca exibe confirmação de nuvem antes da leitura de confirmação do Supabase.

Migration: `supabase/migrations/20261209155217_assessment_durable_storage.sql`.

## Sincronização e limites operacionais
- A migration de avaliação inicial e a migration de sincronização atômica estão aplicadas no projeto Supabase conectado.
- O painel do Mentor usa as RPCs de gestão de mentorados; a experiência de atualização também consulta o estado remoto.
- A sincronização de `program_state` usa a RPC `public.sync_program_state_delta` e mesclagem JSONB em três vias no PostgreSQL, leitura de confirmação, fila serial no navegador, checkpoint local do último estado confirmado e reconciliação automática periódica.
- Somente campos alterados localmente desde o checkpoint são enviados como mudanças; campos remotos não alterados localmente são preservados. Se as duas sessões alterarem o mesmo campo escalar desde o checkpoint, prevalece a alteração local enviada naquela sincronização. Registros adicionados em listas são mesclados por multiplicidade.
- Sem conexão, o aparelho mantém os dados localmente e informa a falha; a confirmação de sincronização só aparece após leitura de retorno do banco.


## Minha Evolução — revisão visual

A aba **Minha Evolução** reúne nutrição de sete dias, distribuição visual de macronutrientes por porção, caminhada, mobilidade, musculação adaptada aos equipamentos da academia de cada perfil e conquistas. A alimentação é acompanhada nos sete dias; os dias de musculação, cardio e mobilidade são configurados pelo Mentor conforme a academia e a rotina de cada participante. Os novos campos são persistidos no estado JSONB existente, sem tabela paralela; a migration adiciona a rotina de mesclagem atômica e a RPC de sincronização.

Especificação e regras: [`docs/REV_MINHA_EVOLUCAO.md`](docs/REV_MINHA_EVOLUCAO.md).

**Estado desta revisão:** `Minha Evolução` e sincronização atômica estão na `main`. As migrations `20261210142240`, `20261210143515` e `20261210143558` foram aplicadas ao Supabase; a RPC de três vias foi exercitada com papel `authenticated`, leitura de confirmação e bloqueio de outro participante em transações revertidas. O navegador/celular e a sincronização entre sessões reais ainda precisam do teste do usuário; a publicação do frontend não foi comprovada.
