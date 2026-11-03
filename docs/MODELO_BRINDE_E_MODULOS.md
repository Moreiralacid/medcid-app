# MEDCID STUDY — 1º período gratuito + biblioteca modular

**Decisão de produto (novembro de 2026):** construir módulos completos e gratuitos para o 1º período como um brinde real de entrada; futuramente oferecer os demais períodos como produtos pagos, se o valor e a demanda forem comprovados. Nenhuma cobrança está ativa.

## Arquitetura: central inspirada no Batcomputador

- O **MEDCID STUDY** reúne navegação por período, disciplinas e acesso a conteúdos. O **MEDCID Planner** opera separadamente, em outro repositório.
- Cada **módulo de matéria** pode continuar tendo seu próprio repositório GitHub. Registrar ID, período, título, recursos, versão, origem, status, licença e rota de acesso.
- Primeiro integrar por **links de lançamento**. Iframe/microfrontend só depois de estudar CSP, origens permitidas e autenticação.
- Visual do Planner original: roxo #6d28d9, violeta #8b5cf6, ciano #06b6d4, fundo #f6f7fb e cards brancos.
- No futuro, uma conta e dados centralizados no STUDY com controles de acesso por usuário; o MEDCID Planner continua independente. Login único e interoperabilidade são opcionais e ainda não foram implementados.
- A central funciona como registro de módulos, não precisa duplicar todos os sites em um monólito.

## Modelo de negócio

| Oferta | Preço | Status |
|---|---|---|
| Conteúdo completo do 1º período, por disciplina | Gratuito | Somente catálogo STUDY está pronto; módulos disciplinares planejados |
| Módulos do 2º ao 12º períodos | Pago futuramente, preço e modelo a definir | Planejado; sem checkout |
| Sites públicos existentes no GitHub | Livres no endereço público existente | Referência de integração, não conteúdo premium |

**Risco crítico:** uma área com cadeado no MEDCID não protege um site público hospedado no GitHub Pages. Os sites do GitHub Pages são públicos por padrão. Publicação privada depende de condições específicas de GitHub Enterprise Cloud e não funciona como controle de assinatura para alunos.

## Contrato futuro de acesso

- Não confundir **semestre cursado** (campo acadêmico editável) com **direito de acesso a conteúdo**. Alguém não pode desbloquear premium mudando o semestre no navegador.
- Conteúdo gratuito do 1º período poderá permanecer disponível após o aluno avançar no curso.
- Para o premium, o servidor deve verificar se o aluno adquiriu determinado período, por autorização persistente, e servir somente o conteúdo permitido.
- Pagamentos, reembolsos, vouchers, cancelamento e expiração devem ser especificados antes de cobrar. Nada de service-role key, verificação de pagamento ou arquivo premium no navegador.
- Sem usuários reais, banco de pagamentos ou inscrição para pesquisa nesta etapa.

## Currículo e licenciamento

Os nomes das disciplinas apresentados na central são exemplos provisórios de uma matriz antiga, NÃO confirmação do primeiro período em 2027. Conferir planos de ensino aplicáveis, fontes, objetivos e direitos de uso. Nunca redistribuir atlas e questões de terceiros sem verificar a licença. Não incluir dados de pacientes.

## Progresso técnico

- [x] Catálogo gratuito do 1º período, sem fingir que os módulos já estão prontos.
- [x] Períodos seguintes com indicação de acesso futuro, sem bloqueio apenas cosmético de conteúdos existentes.
- [x] Lista de projetos GitHub públicos existentes na área técnica.
- [x] Rota /central para MEDCID STUDY, com link externo para o MEDCID Planner.
- [x] Separar as marcas, rotas e repositórios de MEDCID Planner e MEDCID STUDY.
- [ ] Conferir currículo de 2027 com documentos oficiais.
- [ ] Criar um módulo disciplinar completo como modelo replicável.
- [ ] Definir comunicação de módulos e sincronização segura de progresso.
- [ ] Testar responsividade e acessibilidade manualmente.
- [ ] Projetar futura autorização de módulos premium no servidor e testar com contas técnicas.
- [ ] Alinhar com a professora Milene os protocolos antes de testar com estudantes.

## Referências oficiais

- https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site
- https://docs.github.com/en/enterprise-cloud@latest/pages/getting-started-with-github-pages/changing-the-visibility-of-your-github-pages-site
- https://supabase.com/docs/guides/database/postgres/row-level-security
- https://www.gov.br/conselho-nacional-de-saude/pt-br/atos-normativos/resolucoes/2016/resolucao-no-510.pdf/view

Veja também [Fronteira entre os dois ecossistemas](DOIS_ECOSSISTEMAS_MEDCID.md).
