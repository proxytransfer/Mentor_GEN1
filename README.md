# Gessica Marques | Nível 2

Aplicativo mobile-first de acompanhamento de alimentação, treino, cardio, recuperação e evolução, com sincronização compartilhada entre participante e mentor.

## Stack
- Frontend estático: HTML, CSS e JavaScript.
- Backend: Supabase Auth (sessão anônima), PostgreSQL, RPC e Row Level Security.
- Persistência local: `localStorage`, com sincronização remota após conectar.

## Configuração inicial
1. No Supabase do projeto `veuweoomdwycpgxmarjy`, abra **SQL Editor**.
2. Execute integralmente `supabase/migrations/202612050001_nivel2_shared_sync.sql`.
3. Em **Authentication → Providers → Anonymous**, habilite sign-ins anônimos.
4. Publique o conteúdo deste repositório como site estático (por exemplo, GitHub Pages ou outro host estático).
5. Abra o app nos dois aparelhos e use os códigos de acesso correspondentes. O app mantém os dados locais e sincroniza a estrutura completa do acompanhamento no registro `program_state`.

## Códigos
Os códigos em texto puro são entregues ao responsável pelo programa fora do repositório. O banco armazena somente seus hashes SHA-256.

## Dados e privacidade
O acesso ao estado do programa exige sessão autenticada e vínculo criado por `join_program`. As tabelas de convites e vínculos não têm leitura direta para usuários do app. As políticas RLS limitam leitura e gravação ao participante autorizado.

## Limitações desta entrega
- O frontend usa a biblioteca Supabase JS v2 por CDN; requer conexão com a internet.
- A migration precisa ser executada no projeto Supabase antes da sincronização funcionar.
- A publicação do site estático ainda precisa ser habilitada no GitHub/host.
- A sincronização atual grava o documento completo do programa como JSONB; não há resolução sofisticada de conflitos entre alterações simultâneas.