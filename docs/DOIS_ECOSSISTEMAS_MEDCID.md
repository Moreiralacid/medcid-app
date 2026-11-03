# Arquitetura dos dois ecossistemas MEDCID — 03/11/2026

## Decisão confirmada

**MEDCID Planner** e **MEDCID STUDY** são produtos diferentes da família MEDCID. Compartilham identidade visual (roxo, violeta e ciano), mas não precisam ter o mesmo banco, o mesmo código, o mesmo preço ou o mesmo lançamento.

### MEDCID Planner — ORGANIZAR

Repositório já existente: https://github.com/Moreiralacid/medcid-plano-de-estudos

Endereço previsto pela convenção GitHub Pages: https://moreiralacid.github.io/medcid-plano-de-estudos/ (confirmar disponibilidade em navegador).

Proposta: agenda, planejamento diário/semanal, calendário de provas e tarefas, hábitos de estudo, revisões por prazo e acompanhamento da rotina. Código atualmente é HTML/JS com localStorage e funcionalidades adicionais legadas. **Não remover ferramentas antigas precipitadamente**: fazer inventário, backup, migração e testes antes de tirar conteúdos ou funcionalidades.

O Planner continua independente e utilizável sem subscrever ao STUDY. A versão estudantil antiga permanece sem alteração de dados ou migração de storage; somente o rótulo na inicialização foi ajustado.

### MEDCID STUDY — APRENDER

Código privado em: https://github.com/Moreiralacid/medcid-app

Prévia na Vercel: projeto medcid-app (acesso protegido). Rotas / e /central mostram a Central STUDY; /app e /beta permanecem fechados; /demo/primeiro-periodo é página de encaminhamento ao Planner para compatibilidade, não um módulo de disciplina.

Proposta: matérias e objetivos de aprendizagem, módulos teóricos MEDCID, provas comentadas, questões, flashcards, simulados, desempenho por tópico. Cada matéria pode vir de repositório independente, registrada no catálogo e aberta pela central após validação técnica e curricular.

**Oferta prevista:** 1º período gratuito com conteúdos completos quando produzidos e revisados. Períodos 2 a 12 poderão ser pagos depois, sem preços ou planos definidos hoje. Conteúdo gratuito é de STUDY e **não inclui implicitamente assinatura do Planner**. No momento só o catálogo e a navegação do STUDY estão prontos, não os módulos disciplinares.

## Esquema de integração futura

- Dois produtos operam separados, com deploy/versões independentes.
- Navegação por links HTTPS no início. O STUDY tem ligação externa explícita para o Planner.
- Login único, sincronização entre produtos e dados compartilhados são **opcionais e futuros**, sujeitos a desenho de privacidade e autorização.
- O banco Supabase do repositório medcid-app já contém estruturas históricas voltadas à organização pessoal. **Não migrar nem excluir** sem decisão de qual produto assumirá a responsabilidade.
- Guardar código do catálogo no STUDY; manter a rotina de agenda no Planner. Evitar duplicar telas do Planner dentro do STUDY.
- Módulos premium exigem autorização **no servidor** e conteúdo realmente não público. GitHub Pages público NÃO funciona como proteção de material pago.
- Projetos existentes de Cardiologia, Pneumologia, Psiquiatria e Urologia entram no catálogo técnico de repositórios; por serem públicos, não são apresentados como conteúdo pago exclusivo.
- Nomes de matérias do 1º período ainda são referência de matriz anterior, não grade curricular confirmada para 2027.
- Não envolver estudantes reais, cobrança, recrutamento ou pesquisa até critérios acadêmicos, éticos, jurídicos e técnicos serem satisfeitos.

## Próximas entregas

1. Inventário das funcionalidades históricas do Planner e definição de fronteira de funcionalidades, sem perda de dados.
2. Confirmar a matriz de 2027 e planos de ensino oficiais antes de escrever a trilha do 1º período.
3. Construir um módulo de disciplina **MEDCID STUDY** completo com conteúdo autoral e referências.
4. Criar contrato de plugin/módulo (manifest, origem, permissões, eventos, progresso) para integrar os sites existentes.
5. Testar autenticação, RLS e autorização com contas técnicas e dados sintéticos, antes de abrir acesso.
6. Definir políticas e preços somente depois de validação legítima da proposta de valor.

## Fontes

- https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages
- https://supabase.com/docs/guides/database/postgres/row-level-security
- https://www.w3.org/TR/WCAG22/
- https://www.gov.br/conselho-nacional-de-saude/pt-br/atos-normativos/resolucoes/2016/resolucao-no-510.pdf/view
