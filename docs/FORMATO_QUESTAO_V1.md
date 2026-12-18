# Formato de questão MEDCID v1 (`medcid-questoes/v1`)

**Status:** proposta, 18/12/2026. Arquivos: `schema/medcid-questoes.v1.schema.json` (JSON Schema 2020-12), `supabase/migrations/0006_banco_de_questoes.sql`, exemplo real em `schema/exemplos/urologia-ap2-uro90.v1.json`.

## Princípio

Duas bases que nunca se misturam:

| Base de conhecimento (`content_*`) | Base de aprendizagem (`question_attempts`) |
|---|---|
| Disciplinas, assuntos, fontes, questões, alternativas, imagens, pendências, avaliações | Tentativas: resposta, acerto, confiança, tempo, causa do erro, anotação |
| Sem dados pessoais. Leitura para qualquer usuário autenticado; escrita só para `content_editors` | Privada por usuário (RLS `auth.uid() = user_id`) |
| Pode ser aberta a colegas no futuro | Nunca sai da conta |

## A questão

```json
{
  "id": "urologia.ap2-m1-03",
  "version": 1,
  "subject": "urologia",
  "type": "objetiva",
  "topics": ["urologia.fun.fun-14"],
  "origin": { "kind": "historica", "source": "uea.uro.med42-ap2-2024-2", "original_number": "Q3", "label": "MED42 · AP2 2024.2 · Q3" },
  "stem": "O exame que melhor avalia a fisiologia vesical ...",
  "options": [ { "key": "A", "text": "...", "is_correct": false }, { "key": "C", "text": "Estudo urodinâmico.", "is_correct": true } ],
  "answer": { "key": "C", "status": "oficial" },
  "explanation": { "text": "...", "authorship": "ia", "update_note": "Atualização 2026: EAU ..." },
  "difficulty": 1,
  "status": "revisada"
}
```

### Regras

1. **`id` é permanente.** Corrigiu o enunciado ou o gabarito? Sobe `version`; o id não muda. Tentativas guardam a versão respondida.
2. **Rastreabilidade obrigatória.** Questão `historica` ou `adaptada` exige `origin.source`, que aponta para uma fonte com turma, semestre, avaliação, arquivo do Drive e página.
3. **Gabarito tem status.** `oficial` (banca), `fundamentado` (sem gabarito, sustentado por fonte), `inferido` (resumo ou colegas), `divergente` (fontes discordam; exige pendência), `sem_gabarito`.
4. **Gabarito da banca × resposta atual.** Se a diretriz mudou, o gabarito histórico fica em `answer.key` e a atualização vai em `explanation.update_note`. Se a banca errou, a resposta adotada vai em `answer.key` e a da banca em `answer.historical_key`, com pendência.
5. **Autoria do comentário.** `humano`, `ia` ou `ia_revisada`. Comentários gerados com IA ficam marcados até alguém revisar.
6. **Letras originais.** `options[].key` é a letra impressa na prova. O embaralhamento acontece na tela, nunca nos dados.
7. **Pendências registradas, não apagadas.** Duplicata, numeração divergente, comentário que não bate com o gabarito, imagem ausente: vão para `issues` com status `aberta/resolvida/aceita`.
8. **Assunto uma vez só.** Avaliações (`assessments`) apontam para assuntos. O mesmo assunto aparece na AP2, na PF e na revisão sem duplicar questões.

### Tentativas e a regra de Ortopedia

`mode`: `original`, `recuperacao`, `revisao`, `simulado`.

- Existe no máximo **uma** tentativa `original` por usuário e questão (índice único).
- A tentativa original **não pode ser alterada nem apagada** (trigger). Acertar na recuperação gera outra linha.
- `question_performance` mostra `original_correct` e `last_correct` separados.
- Erro exige `error_cause` (`conhecimento`, `leitura`, `raciocinio`, `distrator`, `memoria`, `chute`, `tempo`), salvo em tentativas importadas de plataformas antigas.
- Excluir a conta apaga tudo, inclusive originais (LGPD).

## Garantias testadas (Postgres 16 local, 18/12/2026)

| Teste | Resultado |
|---|---|
| Migrations 0001–0006 aplicam em sequência | ok |
| 36 questões reais de Uro AP2 (Uro90) importadas: 168 alternativas, 8 pendências | ok |
| `answer_key` diferente da alternativa correta é rejeitado no commit | ok |
| Gabarito `divergente` sem pendência é rejeitado | ok |
| Usuário comum lê questões e não consegue escrever conteúdo | ok |
| Segunda tentativa `original` na mesma questão é rejeitada | ok |
| Alterar ou apagar tentativa original é rejeitado | ok |
| Usuário não vê tentativas de outro usuário | ok |
| Exclusão da conta remove as tentativas | ok |

Não testado ainda: Supabase real (auth, grants padrão), Storage para imagens, desempenho com milhares de questões.

## Achados da primeira extração (Uro90 → v1)

- A mesma prova aparece como "MED42 · AP2 2024" e "MED42 · AP2 2024.2": foram registradas como fontes diferentes e com pendência "semestre incompleto". Conferir no PDF e unificar.
- 11 questões têm atualização de diretriz que não muda o gabarito; 1 tem gabarito histórico divergente da conduta atual (trauma renal grau V).
- Os comentários do Uro90 foram gerados com IA: entram como `authorship: "ia"`.

## Fontes

- JSON Schema 2020-12: https://json-schema.org/draft/2020-12
- Supabase, Row Level Security: https://supabase.com/docs/guides/database/postgres/row-level-security
- PostgreSQL 16, constraint triggers: https://www.postgresql.org/docs/16/sql-createtrigger.html
- PostgreSQL 16, índices parciais únicos: https://www.postgresql.org/docs/16/indexes-partial.html
- LGPD, Lei 13.709/2018, art. 18 (eliminação de dados): https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm
