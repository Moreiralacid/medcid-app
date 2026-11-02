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
