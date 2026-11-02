# Segurança — critérios do beta

## Regra central

Nenhum usuário autenticado pode ler ou alterar linhas pertencentes a outro usuário.

## Teste mínimo antes do beta

Criar dois usuários independentes: A e B.

Para cada tabela de dados acadêmicos:

1. A cria um registro.
2. B tenta selecionar o registro de A.
3. Resultado esperado: zero linhas.
4. B tenta atualizar/excluir o identificador conhecido do registro de A.
5. Resultado esperado: nenhuma linha alterada.
6. B tenta inserir uma linha com `user_id` de A.
7. Resultado esperado: RLS bloqueia a operação.

Tabelas:
- profiles
- subjects
- topics
- exams
- study_plans
- study_plan_items
- reviews
- question_logs

## Assinaturas

O cliente pode ler sua própria assinatura, mas não pode criar ou alterar registros em `subscriptions`.
Mudanças de plano devem ocorrer por função/servidor confiável após confirmação do provedor de pagamentos.

## Chaves

Permitido no frontend:
- URL do projeto;
- publishable key.

Proibido no frontend/repositório:
- service role;
- segredos do provedor de pagamento;
- tokens administrativos.

## Dados

Não registrar em analytics:
- texto de anotações;
- conteúdo de flashcards;
- nomes de arquivos pessoais;
- dados de saúde;
- conteúdo integral de materiais enviados.

Preferir eventos como:
`exam_created`, `study_plan_generated`, `review_completed`.


## Beta fechado por convite

- No Supabase Auth, desabilitar cadastros públicos irrestritos.
- Criar/invitar usuários apenas via fluxo administrativo controlado.
- Testar se um e-mail não convidado recebe acesso indevido.
- Verificar proteção também no backend; avisos visuais na UI não substituem autorização.
