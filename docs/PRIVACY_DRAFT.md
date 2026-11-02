# Política de Privacidade — RASCUNHO PRÉ-BETA

**Status:** não publicar sem preencher os campos marcados e revisar a arquitetura implantada.

## 1. Controlador

Controlador: **[PREENCHER — pessoa jurídica ou responsável empresarial]**

Contato de privacidade: **[PREENCHER]**

O MEDCID é uma plataforma de organização e planejamento de estudos.

## 2. Dados tratados

A versão comercial poderá tratar, conforme os recursos utilizados:

- e-mail e identificador de autenticação;
- nome de exibição;
- instituição, curso e período;
- disciplinas, assuntos e datas de avaliações;
- dificuldade e domínio informados pelo usuário;
- revisões e tarefas de estudo;
- sessões de questões e resultados agregados;
- eventos técnicos de uso do produto;
- situação do plano comercial/assinatura.

O MEDCID não deve solicitar dados de saúde do usuário para executar suas funções de organização acadêmica.

## 3. Finalidades

Os dados são utilizados para:

- autenticar e manter a conta;
- sincronizar os dados entre dispositivos;
- gerar prioridades e planos de estudo;
- mostrar progresso e histórico;
- manter segurança e integridade do serviço;
- medir ativação, retenção e funcionamento do produto;
- administrar o plano Free/Pro e cobrança, quando ativada;
- atender solicitações do titular e obrigações legais.

## 4. Minimização

Eventos de analytics não devem incluir:

- conteúdo integral de anotações;
- conteúdo de flashcards;
- texto de materiais enviados;
- nome de arquivos pessoais;
- dados de saúde;
- conteúdo de mensagens privadas.

Os eventos devem privilegiar ações genéricas, como `study_plan_generated`,
`review_completed` e `question_session_logged`.

## 5. Compartilhamento e operadores

Prestadores necessários à operação poderão atuar como operadores, por exemplo:

- infraestrutura de autenticação/banco/hospedagem;
- processamento de pagamentos;
- monitoramento técnico;
- envio de e-mails transacionais.

**[PREENCHER após contratação: fornecedores, países/regiões e finalidades.]**

Nenhum dado acadêmico individual será vendido como base de dados a anunciantes.

## 6. Retenção

Os dados da conta serão mantidos enquanto necessários à prestação do serviço e às finalidades informadas, observadas obrigações legais/contratuais.

Prazos específicos ainda devem ser definidos antes do beta público:

- dados acadêmicos: **[DEFINIR]**;
- logs técnicos: **[DEFINIR]**;
- dados de billing/documentos fiscais: **[DEFINIR conforme obrigação aplicável]**;
- backups: **[DEFINIR]**.

## 7. Direitos do titular

O titular poderá solicitar, conforme a LGPD e a base legal aplicável:

- confirmação e acesso;
- correção;
- informações sobre compartilhamento;
- anonimização, bloqueio ou eliminação quando cabível;
- portabilidade nos termos regulamentares aplicáveis;
- revogação de consentimento quando o tratamento estiver baseado em consentimento;
- eliminação de dados tratados com consentimento, ressalvadas hipóteses legais de conservação.

O MEDCID deverá oferecer exportação dos dados acadêmicos principais e um fluxo de exclusão de conta.

## 8. Segurança

Medidas previstas:

- HTTPS;
- autenticação gerenciada;
- Row Level Security no banco;
- isolamento por usuário;
- chaves administrativas apenas em ambiente server-side;
- backup e controles de acesso;
- minimização de analytics;
- testes de isolamento antes do beta;
- processo de resposta a incidentes.

## 9. Exclusão da conta

A exclusão autenticada da conta deverá remover o usuário do provedor de autenticação e acionar as exclusões em cascata dos dados acadêmicos vinculados, ressalvados dados que precisem ser mantidos por obrigação legal ou exercício regular de direitos.

A implementação efetiva deve ser testada antes do beta.

## 10. Transferências internacionais

**[PREENCHER após definição dos fornecedores e regiões de processamento.]**

## 11. Alterações

Mudanças materiais nesta política deverão ser comunicadas de forma adequada aos usuários.

## 12. Referências regulatórias usadas para este rascunho

- LGPD — Lei nº 13.709/2018:
  https://www.gov.br/mj/pt-br/acesso-a-informacao/tratamento-de-dados-pessoais/lgpd/
- ANPD — direitos do titular:
  https://www.gov.br/anpd/pt-br/assuntos/titular-de-dados
- ANPD — guia de segurança para agentes de pequeno porte:
  https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia-orientativo-sobre-seguranca-da-informacao-para-agentes-de-tratamento-de-pequeno-porte
- Resolução CD/ANPD nº 2/2022:
  https://www.gov.br/anpd/pt-br/acesso-a-informacao/institucional/atos-normativos/regulamentacoes_anpd/resolucao-cd-anpd-no-2-de-27-de-janeiro-de-2022
