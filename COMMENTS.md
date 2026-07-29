# Histórico, reflexões e decisões

## Arquitetura escolhida

O projeto usa um monorepo npm com dois aplicativos:

1. `apps/web`: React e Vite. O navegador faz uma única chamada HTTP, um `POST /graphql`.
2. `apps/api`: servidor GraphQL Yoga. O resolver delega a regra a
   `SuggestionService`, que consulta `JsonSuggestionRepository`.

Essa separação mantém o GraphQL como porta de entrada do backend sem criar um terceiro
serviço HTTP artificial. O resolver é uma camada de transporte; normalização, ranking e
limites vivem no serviço de domínio e podem ser reutilizados ou testados sem GraphQL.

Escolhi um JSON versionado porque a massa é pequena, somente leitura e precisa subir sem
seed manual. Um banco acrescentaria migração, conexão e estado operacional sem melhorar
este caso. Se o volume crescesse, migraria o repositório para PostgreSQL com índice
trigram/`unaccent`, preservando a interface do serviço.

## Decisões do autocomplete

- O backend aplica tanto o mínimo de 4 caracteres quanto o máximo absoluto de 20. Não
  confio no limite enviado pelo cliente.
- A busca ignora caixa e diacríticos. Resultados que começam com a consulta vêm antes de
  correspondências no início de uma palavra e, por fim, correspondências internas.
- O frontend pede 20 itens. A caixa tem altura máxima exata de 10 linhas; itens adicionais
  ficam disponíveis por rolagem.
- Um debounce de 120 ms reduz chamadas sem dar sensação de atraso. Cada nova consulta
  aborta a anterior, evitando que uma resposta lenta sobrescreva uma mais recente.
- Mantive HTML sem uma biblioteca visual para reduzir peso e tornar os estados de foco,
  hover, touch e responsividade explícitos.
- O combobox oferece setas, Enter e Escape, além de atributos ARIA. Acessibilidade aqui é
  comportamento, não apenas aparência.

## Avaliação de `starter/suggestions.js`

O código de referência acerta ao retornar cedo antes de 4 caracteres, limpar resultados
antigos e limitar o que chega à interface. A função pequena também é fácil de ler.

Eu não o usaria como está porque:

- monta a consulta por interpolação em uma URL sem `encodeURIComponent`;
- chama `/graphql` como se fosse um endpoint REST e não envia uma operação GraphQL;
- corta para 10 no array, impedindo o requisito de acessar até 20 por scroll;
- mistura transporte com atualização de estado (`setSuggestions`), dificultando testes e
  reutilização;
- não verifica `response.ok`, o formato da resposta nem erros GraphQL;
- não cancela respostas antigas, portanto existe uma condição de corrida ao digitar rápido;
- não há debounce, estado de carregamento ou tratamento de falha.

Antes de produção, além dessas correções, eu adicionaria observabilidade de latência/erros,
rate limiting no gateway, cache para prefixos frequentes e testes end-to-end em navegadores
reais.

## Alternativas consideradas

- **Filtrar tudo no navegador:** rejeitado porque quebra o fluxo obrigatório pelo GraphQL,
  expõe toda a base e não escala.
- **Apollo Client:** não adotado. Para uma query pequena, `fetch` com cancelamento mantém
  o bundle e a superfície de configuração menores.
- **Banco PostgreSQL:** adiado pelos motivos descritos acima. A abstração de repositório
  deixa o caminho de evolução aberto.
- **Fuzzy search:** não adotado neste escopo. Autocomplete por trecho é previsível; fuzzy
  pode sugerir assuntos inesperados e exigiria uma regra de relevância validada com produto.

## Uso de inteligência artificial

Ferramenta utilizada: OpenAI Codex.

Usei a IA como apoio para entender melhor o problema, dividir o trabalho e revisar decisões
durante a implementação. Antes de escrever o código, transformei pontos do enunciado em
perguntas menores: qual deveria ser a responsabilidade do GraphQL, onde aplicar os limites
da busca, como conciliar 10 itens visíveis com até 20 resultados e quais comportamentos
caracterizam um autocomplete acessível. Esse processo me ajudou a entender os requisitos e
as consequências de cada escolha, em vez de tratar a resposta da ferramenta como uma
solução fechada.

Durante o desenvolvimento, continuei fazendo perguntas sobre trechos específicos e
conferindo as sugestões no código e nos testes. As interações abaixo são um resumo dos
principais passos.

### Interação 1 — entender o escopo e organizar as tarefas

**Perguntas:** “Quais são os requisitos funcionais e não funcionais do autocomplete?” e
“Como posso dividir a entrega em etapas pequenas e testáveis?”

**Resultado:** separei o trabalho em fundação, backend, experiência web e operação, como
registrado em `TASKS.md`. Também entendi que o objetivo principal era o fluxo de sugestões
via GraphQL; o botão de busca completa não precisava ganhar uma página de resultados fora
do escopo.

**Minha decisão:** mantive web e API no mesmo monorepo, mas como aplicações independentes.
Não criei commits ou PRs fictícios: a IA ajudou a planejar essa divisão, enquanto a
publicação e a revisão dos PRs continuam sendo etapas reais do processo.

### Interação 2 — definir o contrato GraphQL e as camadas do backend

**Perguntas:** “Qual é o menor contrato GraphQL necessário para essa busca?” e “O resolver
deve conter a regra de filtragem ou apenas chamar uma camada de domínio?”

**Resultado:** defini a query `suggestions(query, limit)` e adotei o fluxo
resolver–serviço–repositório. O resolver cuida do transporte, o `SuggestionService`
concentra normalização, ranking e limites, e o repositório fornece os termos.

**Minha decisão:** interpretei “GraphQL deve se comunicar com o back-end” como o resolver
chamando a camada de domínio, sem criar uma segunda API HTTP redundante. Escolhi o JSON
porque a base é pequena e somente leitura, mas preservei uma interface de repositório para
permitir uma futura troca por PostgreSQL.

### Interação 3 — implementar e revisar a regra de sugestões

**Perguntas:** “Como ignorar caixa e acentos sem alterar o texto exibido?” e “Como ordenar
os resultados de maneira simples e determinística?”

**Resultado:** a comparação usa uma versão normalizada dos termos, enquanto a resposta
mantém a grafia original. O ranking prioriza o início da expressão, depois o início de uma
palavra e, por último, ocorrências internas; empates são ordenados alfabeticamente.

**Minha decisão:** apliquei no servidor tanto o mínimo de 4 caracteres quanto o teto de 20
resultados. Mesmo que o frontend valide esses valores, o backend não deve confiar no limite
enviado pelo cliente. Não adotei busca fuzzy porque ela acrescentaria resultados menos
previsíveis sem uma regra de produto que justificasse essa complexidade.

### Interação 4 — tratar digitação rápida e acessibilidade

**Perguntas:** “Debounce sozinho impede respostas fora de ordem?” e “Quais estados e
eventos um combobox acessível precisa controlar?”

**Resultado:** combinei debounce de 120 ms com `AbortController`. O primeiro reduz chamadas;
o segundo cancela a consulta anterior e impede que uma resposta atrasada substitua a mais
recente. Também implementei navegação com setas, Enter e Escape, seleção por ponteiro e os
atributos ARIA do combobox.

**Minha decisão:** ao selecionar uma sugestão, suprimi a requisição causada pela atualização
do próprio campo; sem isso, a lista seria aberta novamente. Mantive até 20 resultados
recebidos e limitei apenas a altura visual a 10 linhas com rolagem. Não incluí cache no
cliente, pois o ganho seria pequeno para a massa atual e adicionaria uma regra de
invalidação desnecessária.

### Interação 5 — validar a entrega e revisar dependências

**Perguntas:** “Quais testes demonstram as regras mais importantes?” e “Os avisos do
`npm audit` afetam o código de produção ou apenas ferramentas de desenvolvimento?”

**Resultado:** criei testes para o mínimo de caracteres, normalização, ranking, limite do
backend, contrato GraphQL, seleção e destaque no componente. Na revisão das dependências,
identifiquei ocorrências em ferramentas de desenvolvimento e atualizei ESLint e Vitest para
versões corrigidas.

**Minha decisão:** declarei Vitest também na raiz para evitar resolução ambígua do
`@testing-library/jest-dom` nos workspaces e repeti lint, testes, build e audit depois das
alterações. Não usei `npm audit fix --force`, pois ele propunha mudanças major sem garantir
que a aplicação continuaria funcionando.

## Validações executadas

Executadas em 28/07/2026 com Node.js 22:

| Comando/verificação | Resultado |
| --- | --- |
| `npm run lint` | passou, sem avisos |
| `npm test` | 8 testes passaram (5 API e 3 Web) |
| `npm run build` | API TypeScript e bundle Vite gerados |
| `npm audit` | 0 vulnerabilidades conhecidas |
| `docker compose config --quiet` | configuração válida |
| API compilada + `POST /graphql` | health check 200 e teto de 20 resultados confirmado |
| preview do bundle Web | HTML e assets de produção servidos com sucesso |

Em 29/07/2026, executei também `docker compose up --build --detach`. As imagens da API e
do frontend foram construídas, o health check da API passou e os dois containers iniciaram.
A página respondeu com HTTP 200 na porta 3000 e uma consulta GraphQL feita pelo proxy do
Nginx retornou as sugestões esperadas.

## O que faria com mais tempo

- Testes E2E com Playwright cobrindo desktop, toque em viewport móvel, teclado e scroll.
- Métricas de p50/p95 da query e testes de carga com critérios objetivos.
- Cache LRU de prefixos no serviço após medir taxa de repetição.
- Destaque de múltiplas ocorrências e estratégia de sinônimos validada com conteúdo.
- Publicação de Storybook e auditoria automatizada com axe/Lighthouse.
