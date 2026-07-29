import { createYoga } from "graphql-yoga";
import { schema } from "./graphql/schema.js";
import { JsonSuggestionRepository } from "./suggestions/repository.js";
import { SuggestionService } from "./suggestions/service.js";

export function createApp() {
  const suggestionService = new SuggestionService(
    new JsonSuggestionRepository(),
  );

  return createYoga({
    schema,
    graphqlEndpoint: "/graphql",
    context: { suggestionService },
    graphiql: process.env.NODE_ENV !== "production",
    healthCheckEndpoint: "/health",
    maskedErrors: process.env.NODE_ENV === "production",
  });
}

