import { describe, expect, it } from "vitest";
import { createApp } from "./app.js";

describe("GraphQL API", () => {
  it("responde sugestões pelo contrato GraphQL", async () => {
    const response = await createApp().fetch("http://localhost/graphql", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        query: "query Suggestions($query: String!) { suggestions(query: $query) }",
        variables: { query: "divó" },
      }),
    });

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({
      data: {
        suggestions: ["Divórcio consensual", "Divórcio litigioso"],
      },
    });
  });
});

