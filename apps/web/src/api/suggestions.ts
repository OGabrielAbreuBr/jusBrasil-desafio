const SUGGESTIONS_QUERY = `
  query Suggestions($query: String!, $limit: Int!) {
    suggestions(query: $query, limit: $limit)
  }
`;

interface SuggestionsResponse {
  data?: { suggestions: string[] };
  errors?: Array<{ message: string }>;
}

export async function fetchSuggestions(
  query: string,
  signal?: AbortSignal,
): Promise<string[]> {
  const response = await fetch("/graphql", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      query: SUGGESTIONS_QUERY,
      variables: { query, limit: 20 },
    }),
    signal,
  });

  if (!response.ok) {
    throw new Error("Não foi possível consultar as sugestões.");
  }

  const payload = (await response.json()) as SuggestionsResponse;

  if (payload.errors?.length || !payload.data) {
    throw new Error(
      payload.errors?.[0]?.message ?? "A resposta da busca é inválida.",
    );
  }

  return payload.data.suggestions;
}

