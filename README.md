# MEDCID STUDY — Central de disciplinas

Repositório privado do **MEDCID STUDY**, biblioteca acadêmica modular de Medicina. O produto é **separado** do [MEDCID Planner](https://github.com/Moreiralacid/medcid-plano-de-estudos), que continua sendo a ferramenta de organização pessoal.

## Dois ecossistemas

| Produto | Para quê? | Repositório |
|---|---|---|
| MEDCID Planner | Planejar rotina, tarefas, calendário e organização do estudo | [medcid-plano-de-estudos](https://github.com/Moreiralacid/medcid-plano-de-estudos) |
| MEDCID STUDY | Aprender disciplinas, teoria, questões, simulados e flashcards | Este repositório (medcid-app) |

O STUDY está planejado para oferecer **1º período gratuitamente** e outros períodos sob modelo comercial futuro, ainda sem cobrança. Os módulos disciplinares do 1º período **não estão prontos**. O catálogo usa títulos provisórios até a confirmação do currículo da UEA.

## Status atual

- Rotas `/` e `/central`: central MEDCID STUDY.
- `/demo/primeiro-periodo`: aviso de migração para o produto Planner separado.
- `/app` e `/beta`: fechadas ao público. Sem alunos, recrutamento, pagamento ou login.
- Catálogo de matérias do 1º período (em preparação), períodos 2–12 futuros e seção técnica de repositórios existentes.
- Supabase, migrations e componentes de um protótipo anterior ainda permanecem no repositório; **não estão integrados à experiência STUDY publicada**. Não apagar ou migrar dados sem inventário.

## Stack

React + TypeScript + Vite. Estrutura histórica de Supabase Auth, Postgres e RLS ainda presente para avaliação futura. O preview de desenvolvimento utiliza Vercel com acesso protegido.

Para executar localmente:

```bash
npm install
npm test
npm run build
npm run dev
```

## Privacidade e autorização

Projetos GitHub Pages públicos não se tornam premium apenas por aparecerem com cadeado no catálogo. Conteúdo pago exigirá autenticação e autorização no servidor, além de armazenamento protegido. Sem dados reais de alunos durante o desenvolvimento técnico.

Não versionar variáveis de ambiente privadas, service_role keys ou segredos de cobrança.

## Documentação

- [Fronteiras dos dois produtos](docs/DOIS_ECOSSISTEMAS_MEDCID.md)
- [1º período gratuito e módulos](docs/MODELO_BRINDE_E_MODULOS.md)
- [Roadmap legado, a revisar](docs/ROADMAP.md)

Fontes: https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages · https://supabase.com/docs/guides/database/postgres/row-level-security
