# Planejamento em microtarefas

Este plano foi escrito antes da implementação e organiza o trabalho em entregas pequenas,
testáveis e que poderiam originar PRs independentes.

## 1. Fundação e contrato

- [x] Definir o fluxo `React → GraphQL → serviço/repositório`.
- [x] Criar o monorepo TypeScript com workspaces para `web` e `api`.
- [x] Definir o contrato GraphQL `suggestions(query, limit)`.
- [x] Preparar a massa de dados do domínio jurídico em JSON.

**PR sugerido:** `chore/project-foundation`.

## 2. Backend de sugestões

- [x] Implementar normalização de caixa e acentos.
- [x] Aplicar mínimo de 4 caracteres e teto de 20 resultados no servidor.
- [x] Ordenar resultados por relevância de forma determinística.
- [x] Integrar serviço e repositório ao resolver GraphQL.
- [x] Cobrir regras e contrato GraphQL com testes.

**PR sugerido:** `feat/graphql-suggestions`.

## 3. Experiência Web

- [x] Criar a página responsiva e o campo de busca.
- [x] Consultar somente o endpoint GraphQL.
- [x] Adicionar debounce e cancelamento de requisições obsoletas.
- [x] Exibir até 10 linhas visíveis e disponibilizar as demais por scroll.
- [x] Destacar o trecho correspondente e os estados de hover/touch.
- [x] Atualizar o campo ao selecionar uma sugestão.
- [x] Implementar navegação por teclado e atributos de combobox acessível.
- [x] Cobrir o fluxo principal com testes de componente.

**PR sugerido:** `feat/autocomplete-interface`.

## 4. Operação e qualidade

- [x] Configurar lint, testes e build em scripts únicos na raiz.
- [x] Criar imagens Docker e `compose.yaml`.
- [x] Adicionar CI para pull requests.
- [x] Documentar execução, decisões, limites e uso de IA.
- [ ] Abrir os PRs reais após publicar o repositório remoto.

**PR sugerido:** `chore/delivery-tooling`.

## Critério de conclusão

Uma tarefa só é concluída após lint, testes e build passarem. O fluxo de PR não pode ser
fabricado localmente: os quatro PRs acima devem ser abertos no provedor escolhido depois
que o repositório remoto existir.

## Fluxo de entrega no GitHub

O repositório remoto foi criado depois da implementação local. Para preservar um histórico
honesto, sem simular datas ou revisões que não aconteceram, as mudanças serão organizadas
em quatro PRs reais seguindo as etapas acima:

1. `chore/project-foundation`: planejamento, configuração do monorepo, contratos iniciais,
   massa de dados e CI;
2. `feat/graphql-suggestions`: API GraphQL, serviço, repositório e testes de backend;
3. `feat/autocomplete-interface`: página React, autocomplete acessível e testes de
   componente;
4. `chore/delivery-tooling`: Docker Compose, documentação e registro das decisões.

A branch `main` será criada com um commit vazio, necessário apenas para que o GitHub tenha
uma branch-base. Nenhum arquivo da solução será enviado diretamente para ela. A CI entra
no primeiro PR e valida somente os workspaces já presentes em cada etapa; após a entrada
do frontend, API e Web passam a executar lint, testes e build em conjunto.
