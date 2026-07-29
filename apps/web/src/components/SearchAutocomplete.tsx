import { useId } from "react";
import { useAutocomplete } from "../hooks/useAutocomplete";

export function getHighlightParts(value: string, query: string) {
  const normalizedValue = value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLocaleLowerCase("pt-BR");
  const normalizedQuery = query
    .trim()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLocaleLowerCase("pt-BR");
  const start = normalizedValue.indexOf(normalizedQuery);

  if (start < 0 || !normalizedQuery) {
    return { before: value, match: "", after: "" };
  }

  const end = start + normalizedQuery.length;
  return {
    before: value.slice(0, start),
    match: value.slice(start, end),
    after: value.slice(end),
  };
}

function HighlightedText({ value, query }: { value: string; query: string }) {
  const parts = getHighlightParts(value, query);

  return (
    <>
      {parts.before}
      {parts.match && <strong>{parts.match}</strong>}
      {parts.after}
    </>
  );
}

export function SearchAutocomplete() {
  const listboxId = useId();
  const {
    query,
    setQuery,
    suggestions,
    activeIndex,
    setActiveIndex,
    isOpen,
    setIsOpen,
    isLoading,
    error,
    selectSuggestion,
    handleKeyDown,
  } = useAutocomplete();

  return (
    <div className="search-shell">
      <form
        className="search-form"
        role="search"
        onSubmit={(event) => event.preventDefault()}
      >
        <label htmlFor="legal-search">O que você precisa encontrar?</label>
        <div className="input-row">
          <div className="input-wrap">
            <svg
              className="search-icon"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="6.5" />
              <path d="m16 16 4 4" />
            </svg>
            <input
              id="legal-search"
              type="search"
              value={query}
              placeholder="Ex.: direito do consumidor"
              autoComplete="off"
              spellCheck="false"
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={isOpen}
              aria-controls={listboxId}
              aria-activedescendant={
                activeIndex >= 0 ? `${listboxId}-${activeIndex}` : undefined
              }
              aria-describedby="search-hint search-status"
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={handleKeyDown}
              onFocus={() => {
                if (suggestions.length > 0) setIsOpen(true);
              }}
              onBlur={() => window.setTimeout(() => setIsOpen(false), 100)}
            />
            {isLoading && (
              <span className="loader" aria-label="Buscando sugestões" />
            )}
          </div>
          <button className="search-button" type="submit">
            Buscar
          </button>
        </div>

        {isOpen && suggestions.length > 0 && (
          <ul
            id={listboxId}
            className="suggestions"
            role="listbox"
            aria-label="Sugestões de busca"
          >
            {suggestions.map((suggestion, index) => (
              <li
                id={`${listboxId}-${index}`}
                key={suggestion}
                role="option"
                aria-selected={activeIndex === index}
                className={activeIndex === index ? "is-active" : undefined}
                onPointerEnter={() => setActiveIndex(index)}
                onPointerDown={() => setActiveIndex(index)}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => selectSuggestion(suggestion)}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="11" cy="11" r="6.5" />
                  <path d="m16 16 4 4" />
                </svg>
                <span>
                  <HighlightedText value={suggestion} query={query} />
                </span>
              </li>
            ))}
          </ul>
        )}
      </form>

      <div id="search-status" className="search-status" aria-live="polite">
        {error ? <span className="error">{error}</span> : null}
      </div>
      <p id="search-hint" className="hint">
        Digite pelo menos 4 caracteres para ver sugestões.
      </p>
    </div>
  );
}

