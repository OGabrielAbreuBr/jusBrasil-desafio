import { createSchema } from "graphql-yoga";
import type { SuggestionService } from "../suggestions/service.js";

export interface GraphQLContext {
  suggestionService: SuggestionService;
}

export const schema = createSchema<GraphQLContext>({
  typeDefs: /* GraphQL */ `
    type Query {
      suggestions(query: String!, limit: Int = 20): [String!]!
    }
  `,
  resolvers: {
    Query: {
      suggestions: (
        _parent: unknown,
        args: { query: string; limit?: number },
        context,
      ) => context.suggestionService.search(args.query, args.limit),
    },
  },
});

