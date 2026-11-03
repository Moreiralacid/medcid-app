# MEDCID 2027 — duas trilhas acadêmicas, uma plataforma

**Decisão de produto (2026-11-02):** preparar a plataforma tecnicamente em 2026/2027 sem testar com estudantes reais agora. A futura avaliação deve considerar dois modelos, para ingressantes no 1º período e alunos do 8º período. Essa divisão de produto não modifica automaticamente o protocolo de pesquisa da professora Milene.

## 1. Limites não negociáveis até o início dos estudos autorizados

- Não recrutar alunos, abrir inscrições, cadastrar participantes ou coletar dados de estudantes para teste agora.
- Não executar avaliações com pessoas nem registrar telemetria de pesquisa sem definição das responsabilidades e permissões necessárias.
- Usar apenas dados fictícios, contas técnicas controladas e testes automatizados para desenvolvimento.
- Não inserir informações de pacientes nem prontuários no MEDCID.
- Não prometer melhora de notas ou de desempenho clínico por usar uma heurística de prioridades.
- Manter o site de apresentação separado da área autenticada até cumprir os gates técnicos.

## 2. Modelo compartilhado

**Uma base React/TypeScript + Supabase, com configuração por período e módulos ativados por perfil.** Não criar dois produtos, dois bancos, nem duas plataformas independentes. Os dados acadêmicos são sempre isolados por usuário via RLS.

Fluxo comum: entrada orientada -> informações do semestre -> disciplinas/atividades -> provas/prazos -> prioridades explicadas -> plano semanal -> revisões/questões -> acompanhamento.

**A matriz oficial dos assuntos deve vir dos planos de ensino da UEA ou de material autorizado.** Não presumir disciplinas, carga horária, regras de prova ou calendário de qualquer uma das turmas.

## 3. Protótipo A — ingressantes do 1º período

Hipótese de produto, a validar futuramente:
- Introdução curta e em etapas; reduzir campos opcionais no primeiro acesso.
- Organização básica de aulas, prazos, primeiras avaliações e hábitos de estudo.
- Prioridade de hoje explicada em linguagem simples, com possibilidade de correção pelo aluno.
- Plano de sete dias editável, com carga de estudo ajustável e lembretes opcionais.
- Acompanhamento de revisões e prática de questões somente quando existir conteúdo autorizado.

**Resultado técnico a demonstrar em dados fictícios:** o sistema permite configurar um semestre e chegar à primeira tarefa recomendada sem depender de um operador.

## 4. Protótipo B — 8º período

Hipótese de produto, a validar futuramente:
- Entrada mais direta para usuários familiarizados com a graduação.
- Suporte a múltiplas disciplinas, unidades/práticas e avaliações de características distintas, se confirmadas no plano de ensino.
- Priorização rastreável por prazo, dificuldade declarada, domínio, pendências, revisão e resultados de questões.
- Planejamento semanal editável, que diferencia revisões, teoria e prática de questões.
- Histórico de erros, execução de tarefas e relatório para o próprio estudante; nada de decisões clínicas reais.

**Resultado técnico a demonstrar em dados fictícios:** mudanças de prazo, desempenho ou domínio alteram as prioridades explicavelmente, sem quebrar o cronograma ou perder dados.

## 5. Gates de prontidão técnica (sem participantes humanos)

- [ ] Dois conjuntos separados de dados inteiramente fictícios, um por período, sem alegação de representar a grade real.
- [ ] Onboarding por período funcional, incluindo fallback para períodos diferentes.
- [ ] Carga de estudo configurável, não impor 90 min/dia a todos.
- [ ] E2E automatizado de login com contas técnicas sob controle do projeto.
- [ ] E2E de disciplinas, provas, assuntos, revisões, questões, plano semanal, conclusão e recarga.
- [ ] Testes de isolamento RLS entre duas contas técnicas e tentativas de escrita cruzada.
- [ ] Testes de falhas e concorrência na geração de planos: plano anterior preservado.
- [ ] Exportação completa, exclusão de conta, controle de acesso, tratamento de erros e recuperação.
- [ ] Testes mobile, teclado, contraste e acessibilidade básica WCAG 2.2 AA.
- [ ] Backup/restore e monitoramento de falhas testados.
- [ ] Conteúdo curricular baseado em fonte oficial autorizada e versão rastreável.
- [ ] Definir política de privacidade, documentação, suporte e controles de retenção.
- [ ] Validar redirecionamentos de login antes da abertura da área autenticada.

## 6. Marco temporal proposto (datas-alvo internas, não calendário oficial)

| Quando | Entrega | Critério de saída |
|---|---|---|
| Novembro/2026 | Núcleo comum seguro; configuração dos dois perfis; base de testes sintéticos | Fluxos principais especificados e cenários de dados fictícios definidos |
| Dezembro/2026 | Protótipos navegáveis do 1º e 8º períodos | Ambos completam as jornadas de demonstração sem dados reais |
| Janeiro/2027 | Correção de defeitos, acessibilidade, mobile, testes automatizados, restauração de dados | Release candidate reproduzível e sem falhas críticas conhecidas |
| Antes de qualquer avaliação com alunos | Conversa com professora Milene, protocolo/CEP e eventual autorização institucional conforme enquadramento | Aprovações e condições formalmente definidas |
| 2027, de acordo com calendário da UEA e autorizações | Futuras avaliações com estudantes | Critérios de pesquisa e consentimento definidos previamente |

**Nota:** a proposta acadêmica anterior da professora Milene descrevia um piloto de aceitação, usabilidade e utilidade percebida com o 8º período, com agosto–dezembro/2027 como janela preliminar. Ela não autoriza por si só incluir o 1º período no mesmo estudo. Amostra, duração, instrumentos, telemetria, desfechos, riscos, armazenamento e termos devem ser discutidos com a orientadora antes da pesquisa. Não adotar datas de início das aulas de 2027 sem verificar calendário oficial.

## 7. Separar produto e pesquisa

**Produto:** pode ser construído, inspecionado e testado com dados sintéticos. Seu objetivo é funcionar de maneira segura e útil.

**Pesquisa:** avaliar a interação com estudantes; somente iniciar após as providências éticas e institucionais pertinentes. Preservar o projeto originalmente preparado com a professora Milene sobre 8º período até a conversa de metodologia. Decidir com ela se os ingressantes exigirão estudo distinto ou aditamento.

**Métricas científicas ainda não aprovadas:** SUS, TAM, tempo de uso, taxa de conclusão, duração, amostragem, coleta de eventos. Não habilitar coleta para pesquisa no backend antes de decidir e documentar finalidade e consentimento. Não usar notas como desfecho automaticamente.

## Fontes

- Conselho Nacional de Saúde, Resolução 510/2016: https://www.gov.br/conselho-nacional-de-saude/pt-br/atos-normativos/resolucoes/2016/resolucao-no-510.pdf/view
- ANPD, guia para tratamento de dados pessoais em pesquisa: https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia-orientativo-tratamento-de-dados-pessoais-para-fins-academicos-e-para-a-realizacao-de-estudos-e-pesquisas
- Supabase RLS: https://supabase.com/docs/guides/database/postgres/row-level-security
- W3C, WCAG 2.2: https://www.w3.org/TR/WCAG22/
