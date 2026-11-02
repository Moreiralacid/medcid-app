# MEDCID — Preparação do beta fechado

**Status:** preparação. Não há envio de inscrições pela página pública enquanto VITE_BETA_FORM_URL estiver vazio. A hospedagem pode gerar logs técnicos de acesso.

## Objetivo

Validar a tese: estudantes de Medicina conseguem chegar à primeira recomendação útil, executar um plano de estudo e voltar espontaneamente.

## Público inicial

- Acadêmicos de Medicina, prioritariamente do ciclo clínico.
- Acesso a navegador atualizado em celular ou computador.
- Disponibilidade para utilizar o sistema por algumas semanas.
- Participação voluntária, sem promessas de desempenho acadêmico.

**Meta operacional:** 20–50 estudantes elegíveis, recrutados progressivamente depois dos testes de autenticação, segurança e exclusão.

## Como preparar inscrições

1. Definir responsável comercial/controlador e contato de privacidade.
2. Revisar e publicar Política de Privacidade e Termos de Uso definitivos.
3. Configurar o Supabase Auth para aceitar somente participantes convidados (bloquear cadastro irrestrito).
4. Concluir testes A/B de isolamento RLS.
5. Implantar e testar exclusão de conta e exportação.
6. Criar formulário externo HTTPS com aviso de privacidade e finalidade.
7. Configurar no deploy: `VITE_BETA_FORM_URL=https://...`.
8. Fazer inscrição-teste, confirmar quem recebe respostas e como são excluídas.
9. Só então divulgar o endereço `/beta`.

## Campos sugeridos para o formulário

Coletar apenas o necessário para selecionar e contatar participantes:

- E-mail de contato (obrigatório);
- Curso de Medicina: confirmação simples (obrigatório);
- Período atual: faixa/categoria (opcional);
- Interesse principal: organizar provas / revisões / questões / planejamento (opcional);
- Disponibilidade para feedback: sim/não (obrigatório);
- Confirmação de ciência de que a ferramenta está em beta (obrigatório).

**Não pedir:** matrícula, CPF, nota individual, dados de saúde, documentos acadêmicos, senhas ou dados de terceiros.

## Mensagem de convite para adaptar

> Você também perde tempo decidindo o que estudar quando várias provas se acumulam? Estou desenvolvendo o MEDCID, uma ferramenta de organização de estudos voltada à rotina da Medicina. O primeiro beta será fechado, com participantes voluntários, para testar se a recomendação de prioridade e o plano de 7 dias fazem sentido. Quando as inscrições estiverem abertas, divulgarei o formulário oficial com os detalhes de participação e privacidade.

Evitar comunicar vínculo oficial ou endosso da UEA sem autorização.

## Onboarding de teste

1. Acessar `/app` com convite.
2. Criar sessão por e-mail.
3. Cadastrar pelo menos 1 disciplina.
4. Cadastrar uma prova.
5. Cadastrar 3 assuntos com domínio e dificuldade.
6. Gerar plano semanal.
7. Concluir um item.
8. Registrar questões/revisões conforme necessidade.

**Ativação:** ver `docs/BETA_PRODUCT_SPEC.md`.

## Feedback após sete dias

Perguntas de entrevista, abertas e opcionais:

- Qual foi a primeira dificuldade ao configurar seu semestre?
- A prioridade sugerida foi plausível? O que faltou?
- O que levou você a voltar ou a abandonar?
- Que recurso realmente economizou seu tempo?
- Você recomendaria para outra pessoa da turma? Por quê?
- Em quais condições consideraria pagar, se o produto continuasse útil?

Usar as respostas para decidir melhorias. Não tratar intenção de pagar como pagamento.

## Links e deployment

- `/`: apresentação pública e simulador local sem cadastro.
- `/beta`: critérios/checklist, sem captura de dados até ativação do formulário.
- `/app`: experiência autenticada, indisponível enquanto o Supabase não estiver configurado.

A landing pode ser publicada antes de abrir o beta; isso **não significa** que o produto esteja pronto para receber usuários reais.

## Gates

- Banco real + Auth;
- migrações aplicadas;
- isolamento RLS comprovado;
- fluxo de exclusão testado;
- aviso de privacidade publicado;
- formulário seguro;
- rastreabilidade de problemas;
- revisão da marca antes de campanha paga.
