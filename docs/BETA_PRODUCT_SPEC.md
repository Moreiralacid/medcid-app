# Beta Product Spec — MEDCID

## Objetivo do beta

Validar se estudantes conseguem configurar o semestre, receber uma prioridade útil, executar um plano e voltar espontaneamente.

## Usuário ativado

Considerar ativado quando, em até 72 horas após o primeiro login, o usuário tiver:

1. salvo perfil acadêmico;
2. criado ao menos 1 disciplina;
3. criado ao menos 1 avaliação;
4. criado ao menos 3 assuntos;
5. gerado ao menos 1 plano;
6. concluído ao menos 1 item do plano.

## Retenção

### D7
Usuário possui ao menos um evento de uso entre o 6º e o 8º dia após signup.

### W4
Usuário possui ao menos um evento de estudo em cada uma de pelo menos 3 das primeiras 4 semanas.

Eventos de estudo:
- study_plan_generated
- study_plan_item_completed
- review_completed
- question_session_logged
- topic_completed

## Métrica principal

**Weekly Active Planners (WAP)**

Usuários únicos que geraram ou executaram um plano MEDCID na semana.

## Métrica de valor

**Planned Study Completion Rate**

itens concluídos / itens planejados.

Usar como comportamento de produto, não como medida de aprendizado clínico.

## Perguntas do beta

1. O onboarding é concluído sem ajuda?
2. A recomendação "Hoje" parece plausível?
3. O aluno executa o que foi recomendado?
4. Ele volta na semana seguinte?
5. O desempenho em questões muda a prioridade de maneira compreensível?
6. Qual feature faria o usuário pagar?

## Free durante o beta

Liberado:
- nuvem;
- disciplinas;
- provas;
- assuntos;
- revisões;
- questões;
- motor de prioridade;
- plano adaptativo;
- importação do legado.

Razão: não bloquear antes de descobrir quais recursos realmente sustentam retenção.

## Hipótese de Pro após o beta

Candidatos:
- analytics avançado;
- histórico ilimitado;
- automações;
- integrações;
- importação automática de cronogramas;
- recursos de IA;
- relatórios avançados.

## Regra de paywall

Não implementar um limite apenas porque parece monetizável.

Uma feature entra no Pro quando:
1. há evidência de uso recorrente;
2. usuários atribuem valor a ela;
3. limitar não destrói a ativação;
4. existe alternativa Free suficiente para experimentar o MEDCID.

## Gate para cobrança

Não cobrar em escala antes de:
- isolamento RLS aprovado;
- fluxo principal sem erro crítico;
- pelo menos 20 usuários ativados;
- sinais de retenção D7;
- feedback explícito de disposição a pagar.

## Gate para Play Store

Não publicar como lançamento público antes de:
- beta web funcional;
- crash/error rate aceitável;
- política de privacidade;
- exclusão de conta;
- fluxo de suporte;
- billing compatível com as políticas vigentes da loja.
