import suggestionData from "../data/suggestions.json" with { type: "json" };

export interface SuggestionRepository {
  all(): readonly string[];
}

export class JsonSuggestionRepository implements SuggestionRepository {
  private readonly suggestions = Object.freeze([...suggestionData]);

  all(): readonly string[] {
    return this.suggestions;
  }
}

