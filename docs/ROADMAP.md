# MEDCID — Roadmap técnico e acadêmico (2026–2027)

## Diretriz atual

Preparar **uma plataforma com dois modelos**, para **ingressantes do 1º período** e **alunos do 8º período**, antes de qualquer avaliação com estudantes. Não iniciar recrutamento, coleta de dados nem teste com participantes reais agora. Testes automatizados, uso de dados fictícios e contas técnicas controladas continuam autorizados no desenvolvimento.

O estudo com o 8º período, discutido com a professora Milene, tem foco preliminar em aceitação, usabilidade e utilidade percebida. As decisões metodológicas e uma possível inclusão do 1º período ainda precisam ser discutidas com ela. **Não interpretar esta roadmap como aprovação ética ou institucional.**

Detalhes: [DUAS_TRILHAS_2027.md](DUAS_TRILHAS_2027.md).

## Entregas concluídas

- [x] Repositório comercial privado e CI de build.
- [x] Frontend React/TypeScript com landing e simulador.
- [x] Supabase conectado: cinco migrations e dez tabelas com RLS.
- [x] Verificação estrutural 25/25 e correção da função privilegiada exposta.
- [x] Prioridades com prazos, dificuldades, domínio, revisões e questões.
- [x] Plano semanal transacional no backend (ainda sem E2E com duas contas).
- [x] Perfil acadêmico, disciplinas, assuntos, provas, revisões e registros de questões no frontend.
- [x] Protótipo de mensagens de onboarding por período 1/8.
- [x] Prévia protegida da landing na Vercel; app autenticado NÃO publicado.
- [x] Variáveis públicas Supabase na Vercel.

## Novembro e dezembro de 2026 — desenvolvimento sem participantes

- [ ] Dados sintéticos distintos para as duas trilhas (sem simular grade oficial da UEA).
- [ ] Tornar o tempo diário do plano configurável.
- [ ] Percorrer fluxos de configuração da semana e da primeira tarefa em cada modelo.
- [ ] Permitir edição clara do plano e justificativas de prioridade.
- [ ] Automatizar fluxos de login e recuperação em ambiente técnico isolado.
- [ ] Validar isolamentos RLS, relações disciplina/assunto, concorrência e falhas do planner.
- [ ] Implantar exclusão de conta e verificar exportação completa.
- [ ] Verificar dados salvos após recarregar a página e encerramento de sessão.
- [ ] Auditar privacidade, compatibilidade mobile e WCAG 2.2 AA.
- [ ] Mapear conteúdos a planos oficiais autorizados; não inventar disciplinas.

## Janeiro de 2027 — versão candidata técnica

- [ ] Testes E2E verdes para as duas trilhas, com dados inteiramente fictícios.
- [ ] Nenhuma falha crítica de segurança ou perda de dados conhecida.
- [ ] Processo de backup/restore verificado.
- [ ] Monitoramento de erros e suporte definidos.
- [ ] Publicar versão candidata protegida com acesso interno, sem recrutamento.
- [ ] Documentar o que está estável e o que segue experimental.

## Pesquisa e avaliação em 2027 — somente quando autorizadas

- [ ] Conversar com a professora Milene e definir a versão do protocolo.
- [ ] Verificar exigências do CEP/Plataforma Brasil e autorizações institucionais aplicáveis.
- [ ] Definir instrumentos, objetivos, amostra, duração, riscos, consentimento, telemetria e retenção no protocolo.
- [ ] Decidir se o grupo de ingressantes pertence a estudo separado ou alteração do protocolo.
- [ ] Conferir o calendário oficial da UEA antes de agendar participantes.

A janela agosto–dezembro/2027 para o 8º período é **preliminar**, não um compromisso confirmado. O início do 1º período também depende do calendário oficial.

## Itens comerciais adiados

Recrutamento amplo, metas de D7/W4 com participantes, monetização, cobrança e app store NÃO são gates para construir estes dois protótipos acadêmicos. Reavaliar após os testes autorizados e decisão de produto.

## Fontes técnicas e éticas

- Supabase RLS: https://supabase.com/docs/guides/database/postgres/row-level-security
- Resolução CNS 510/2016: https://www.gov.br/conselho-nacional-de-saude/pt-br/atos-normativos/resolucoes/2016/resolucao-no-510.pdf/view
- ANPD pesquisas: https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia-orientativo-tratamento-de-dados-pessoais-para-fins-academicos-e-para-a-realizacao-de-estudos-e-pesquisas
