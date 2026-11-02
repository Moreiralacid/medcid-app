# MEDCID App

Base privada da versão comercial do MEDCID.

## Objetivo

Transformar o protótipo pessoal do MEDCID em um SaaS educacional multiusuário para estudantes de Medicina.

## Stack inicial

- React + TypeScript
- Vite
- Supabase Auth + Postgres
- Row Level Security (RLS)
- PWA/Android em etapa posterior

## Desenvolvimento local

1. Instale Node.js compatível com Vite 8.
2. Copie `.env.example` para `.env.local`.
3. Preencha as variáveis do projeto Supabase.
4. Execute:

```bash
npm install
npm run dev
```

## Segurança

Nunca faça commit de:
- `.env.local`
- chaves privadas
- `service_role`
- segredos de billing

A chave pública/publishable do Supabase pode existir no cliente **somente com RLS corretamente configurado**.

## Estado

Sprint 0 — fundação comercial.

Veja:
- `docs/ADR-001-platform.md`
- `docs/ROADMAP.md`
- `supabase/migrations/0001_initial.sql`

## Rotas

- `/` — landing page pública com simulador interativo, sem formulário de cadastro nem envio das escolhas do simulador; a hospedagem pode gerar logs técnicos.
- `/beta` — informações e critérios do beta. Sem inscrição real enquanto `VITE_BETA_FORM_URL` estiver vazio.
- `/app` — aplicativo autenticado, dependente do Supabase real.

A página pública não carrega a sessão do aplicativo até o usuário entrar em `/app`.

## Publicação do site

O arquivo `vercel.json` define rewrites para abrir diretamente `/app` e `/beta` em um host Vercel, sem erro 404.

Para publicar **somente a landing**:
1. Implantar o repositório como projeto Vite.
2. Build command: `npm run build`.
3. Output directory: `dist`.
4. Deixar as variáveis Supabase vazias até o backend estar validado.
5. Manter `VITE_BETA_FORM_URL` vazio até o formulário ter aviso de privacidade e ser testado.
6. Antes de habilitar `/app` externamente, restringir cadastro do Supabase Auth a convites autorizados; não confiar apenas no frontend.

Para liberar inscrições:
- configurar `VITE_BETA_FORM_URL` com URL HTTPS de um formulário realmente disponível;
- revisar o roteiro em `docs/BETA_RECRUITMENT.md`.

### Atenção

Landing publicada **não significa** beta aberto. A autenticação, migrações SQL, RLS, exclusão de conta e fluxo de onboarding devem ser testados em infraestrutura real antes de receber estudantes.
