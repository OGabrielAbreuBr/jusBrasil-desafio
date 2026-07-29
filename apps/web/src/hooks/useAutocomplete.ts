import { useEffect, useRef, useState } from "react";
import { fetchSuggestions } from "../api/suggestions";

const MIN_QUERY_LENGTH = 4;
const DEBOUNCE_MS = 120;

export function useAutocomplete() {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const skipNextRequest = useRef(false);

  useEffect(() => {
    if (skipNextRequest.current) {
      skipNextRequest.current = false;
      return;
    }

    const trimmedQuery = query.trim();
    if (trimmedQuery.length < MIN_QUERY_LENGTH) {
      setSuggestions([]);
      setActiveIndex(-1);
      setIsOpen(false);
      setIsLoading(false);
      setError("");
      return;
    }

    const controller = new AbortController();
    setSuggestions([]);
    setActiveIndex(-1);
    setIsLoading(true);
    setError("");

    const timer = window.setTimeout(async () => {
      try {
        const result = await fetchSuggestions(trimmedQuery, controller.signal);
        setSuggestions(result);
        setIsOpen(result.length > 0);
      } catch (requestError) {
        if (requestError instanceof DOMException && requestError.name === "AbortError") {
          return;
        }
        setError("A busca está indisponível. Tente novamente.");
        setIsOpen(false);
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }, DEBOUNCE_MS);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  function selectSuggestion(suggestion: string) {
    skipNextRequest.current = true;
    setQuery(suggestion);
    setSuggestions([]);
    setActiveIndex(-1);
    setIsOpen(false);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (!isOpen || suggestions.length === 0) {
      if (event.key === "ArrowDown" && suggestions.length > 0) setIsOpen(true);
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((current) => (current + 1) % suggestions.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((current) =>
        current <= 0 ? suggestions.length - 1 : current - 1,
      );
    } else if (event.key === "Enter" && activeIndex >= 0) {
      event.preventDefault();
      const suggestion = suggestions[activeIndex];
      if (suggestion) selectSuggestion(suggestion);
    } else if (event.key === "Escape") {
      setIsOpen(false);
      setActiveIndex(-1);
    }
  }

  return {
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
  };
}

