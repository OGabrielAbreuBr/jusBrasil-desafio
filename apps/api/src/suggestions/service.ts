import type { SuggestionRepository } from "./repository.js";

export const MIN_QUERY_LENGTH = 4;
export const MAX_SUGGESTIONS = 20;

export function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLocaleLowerCase("pt-BR")
    .trim();
}

function rank(candidate: string, query: string): number {
  if (candidate.startsWith(query)) return 0;
  if (candidate.split(/\s+/).some((word) => word.startsWith(query))) return 1;
  return 2;
}

export class SuggestionService {
  constructor(private readonly repository: SuggestionRepository) {}

  search(rawQuery: string, requestedLimit = MAX_SUGGESTIONS): string[] {
    const query = normalize(rawQuery);

    if (query.length < MIN_QUERY_LENGTH) return [];

    const limit = Math.min(
      MAX_SUGGESTIONS,
      Math.max(0, Math.trunc(requestedLimit)),
    );

    return this.repository
      .all()
      .map((value) => ({ value, normalized: normalize(value) }))
      .filter(({ normalized }) => normalized.includes(query))
      .sort(
        (left, right) =>
          rank(left.normalized, query) - rank(right.normalized, query) ||
          left.value.localeCompare(right.value, "pt-BR"),
      )
      .slice(0, limit)
      .map(({ value }) => value);
  }
}

