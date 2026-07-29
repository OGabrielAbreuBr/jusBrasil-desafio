import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getHighlightParts, SearchAutocomplete } from "./SearchAutocomplete";

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe("SearchAutocomplete", () => {
  it("não consulta nem exibe lista com menos de quatro caracteres", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch");
    render(<SearchAutocomplete />);

    await userEvent.type(screen.getByRole("combobox"), "dir");

    expect(fetchMock).not.toHaveBeenCalled();
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("exibe sugestões e atualiza o campo ao selecionar", async () => {
    vi.useFakeTimers();
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({ data: { suggestions: ["Direito civil"] } }),
        { status: 200, headers: { "content-type": "application/json" } },
      ),
    );
    render(<SearchAutocomplete />);
    const input = screen.getByRole("combobox");

    fireEvent.change(input, { target: { value: "dire" } });
    await act(async () => vi.advanceTimersByTimeAsync(120));

    expect(screen.getByRole("option")).toHaveTextContent("Direito civil");
    fireEvent.mouseDown(screen.getByRole("option"));
    fireEvent.click(screen.getByRole("option"));

    expect(input).toHaveValue("Direito civil");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });
});

describe("getHighlightParts", () => {
  it("encontra o trecho correspondente sem diferenciar acentos", () => {
    expect(getHighlightParts("Pensão alimentícia", "pensa")).toEqual({
      before: "",
      match: "Pensã",
      after: "o alimentícia",
    });
  });
});
