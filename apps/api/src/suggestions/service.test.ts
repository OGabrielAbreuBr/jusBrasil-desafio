import { describe, expect, it } from "vitest";
import type { SuggestionRepository } from "./repository.js";
import {
  MAX_SUGGESTIONS,
  SuggestionService,
  normalize,
} from "./service.js";

class MemoryRepository implements SuggestionRepository {
  constructor(private readonly values: string[]) {}

  all() {
    return this.values;
  }
}

describe("SuggestionService", () => {
  it("não busca antes de quatro caracteres", () => {
    const service = new SuggestionService(
      new MemoryRepository(["Direito civil"]),
    );

    expect(service.search("dir")).toEqual([]);
  });

  it("ignora caixa e acentos", () => {
    const service = new SuggestionService(
      new MemoryRepository(["Pensão alimentícia", "Direito penal"]),
    );

    expect(service.search("PENSA")).toEqual(["Pensão alimentícia"]);
  });

  it("prioriza início do termo e limita o resultado no backend", () => {
    const values = Array.from(
      { length: MAX_SUGGESTIONS + 8 },
      (_, index) => `Direito especial ${index.toString().padStart(2, "0")}`,
    );
    values.push("Estudo do direito");
    const service = new SuggestionService(new MemoryRepository(values));

    const result = service.search("dire", 999);

    expect(result).toHaveLength(MAX_SUGGESTIONS);
    expect(result[0]).toBe("Direito especial 00");
    expect(result).not.toContain("Estudo do direito");
  });

  it("normaliza espaços externos sem alterar a busca", () => {
    expect(normalize("  AÇÃO  ")).toBe("acao");
  });
});

