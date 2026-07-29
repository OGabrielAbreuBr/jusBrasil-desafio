# Farol Jurídico — autocomplete com React e GraphQL

Página responsiva de busca com sugestões jurídicas em tempo real. O frontend React conversa
exclusivamente com GraphQL; a API delega a consulta a uma camada de serviço e a um
repositório JSON.

## Rodar com Docker

Pré-requisito: Docker com Compose.

```bash
docker compose up --build
```

Acesse [http://localhost:3000](http://localhost:3000). Para usar outra porta:

```bash
WEB_PORT=8080 docker compose up --build
```

## Desenvolvimento local

Pré-requisitos: Node.js 22 e npm 10+.

```bash
npm install
npm run dev
```

- Web: <http://localhost:5173>
- GraphQL/GraphiQL: <http://localhost:4000/graphql>
- Health check: <http://localhost:4000/health>

## Qualidade

```bash
npm run lint
npm test
npm run build
```

A CI executa os três comandos em cada pull request e em pushes para `main`.

## Estrutura

```text
apps/
├── api/  # GraphQL, serviço de domínio, repositório JSON e testes
└── web/  # React, autocomplete, estilos responsivos e testes
```

As microtarefas e a sugestão de divisão em PRs estão em [TASKS.md](TASKS.md). Decisões,
avaliação do código de referência, alternativas e registro de IA estão em
[COMMENTS.md](COMMENTS.md).

## Comportamento

- sugestões a partir de 4 caracteres;
- busca sem diferença entre acentos e caixa;
- até 20 resultados fornecidos pelo backend;
- 10 itens visíveis e os demais acessíveis por scroll;
- destaque do trecho correspondente;
- suporte a mouse, toque, setas, Enter e Escape;
- debounce de 120 ms e cancelamento de requisições antigas.

