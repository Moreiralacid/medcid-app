# MEDCID — Checklist pré-beta do Supabase

Estado: banco real ainda não conectado; não considerar migrations como aplicadas.

## Ordem de implantação

1. Criar projeto Supabase para o MEDCID.
2. Revisar e aplicar, em sequência:
   - `supabase/migrations/0001_initial.sql`
   - `supabase/migrations/0002_auth_and_timestamps.sql`
   - `supabase/migrations/0003_data_integrity.sql`
   - `supabase/migrations/0004_atomic_plans_and_relations.sql`
3. Manter acesso exclusivamente por convite durante o beta.
4. Configurar Auth redirect para a rota `/app`.
5. Configurar no host somente variáveis públicas do frontend.
6. Implantar e testar a função de exclusão de conta em ambiente protegido.

## Testes obrigatórios

- Contas A e B isoladas em disciplinas, provas, assuntos e planos.
- Uma conta não acessa ou modifica dados acadêmicos da outra.
- Um assunto só pode ser vinculado à sua própria disciplina.
- Erro em um item de plano deve cancelar a operação inteira e preservar o plano anterior.
- Duas gerações simultâneas não podem produzir dois planos ativos.
- Usuário não convidado não consegue criar conta.
- Testar login, cadastro acadêmico, questões, revisões e planejamento.
- Testar exportação e exclusão dos dados acadêmicos.

## Segurança

Não colocar chaves administrativas em variáveis VITE nem no repositório.
A prévia atualmente publicada é uma apresentação, sem backend acadêmico real.
A aprovação do build não substitui testes com duas contas.

## Referências

- https://supabase.com/docs/guides/database/postgres/row-level-security
- https://supabase.com/docs/guides/deployment/database-migrations
- https://www.postgresql.org/docs/current/tutorial-transactions.html
