# ADR-001 — Plataforma comercial inicial

**Status:** aceito para Sprint 0  
**Data:** 2026-11-02

## Contexto

O protótipo original do MEDCID é uma aplicação estática persistida em localStorage. Ele provou funções centrais, mas não oferece isolamento multiusuário, autenticação, sincronização ou billing.

## Decisão

Adotar inicialmente:

- React + TypeScript + Vite no frontend;
- Supabase Auth;
- Supabase Postgres;
- Row Level Security em todas as tabelas de dados do usuário;
- variáveis públicas do Supabase somente via ambiente;
- nenhuma service role no frontend;
- PWA e Capacitor após o núcleo web multiusuário estar estável.

## Motivos

1. mantém SPA simples e compatível com futura embalagem Android;
2. reduz infraestrutura própria no Sprint 0;
3. Postgres permite evolução para analytics e regras mais complexas;
4. RLS oferece uma camada de isolamento por usuário no banco;
5. facilita importação gradual do modelo atual.

## Consequências

- toda tabela acadêmica precisa carregar ownership explícito;
- políticas RLS fazem parte do critério de aceite;
- operações administrativas/billing privilegiadas nunca devem confiar apenas no navegador;
- o protótipo legado continua separado.
