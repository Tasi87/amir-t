"use client";

// Imports
import { useState, useEffect, useId } from "react";
import { useLocale } from "next-intl";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { Suggestion } from "@/features/meteo/types";
//-----------------------------

const MIN_CHARS = 3;

type Props = {
  value: string;
  onChange: (value: string) => void;
  onSelect: (suggestion: Suggestion) => void;
  placeholder: string;
};

export default function CityAutocomplete({
  value,
  onChange,
  onSelect,
  placeholder,
}: Props) {
  const locale = useLocale();
  const listboxId = useId();
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const query = value.trim();
  const debouncedQuery = useDebouncedValue(query, 300);
  const showList = open && query.length >= MIN_CHARS && suggestions.length > 0;

  useEffect(() => {
    if (!open || debouncedQuery.length < MIN_CHARS) return;

    const controller = new AbortController();

    fetch(
      `/api/geocode?q=${encodeURIComponent(debouncedQuery)}&lang=${locale}`,
      { signal: controller.signal },
    )
      .then((res) => (res.ok ? res.json() : []))
      .then((items: Suggestion[]) => {
        setSuggestions(items);
        setActiveIndex(-1);
      })
      .catch(() => {});

    return () => controller.abort();
  }, [debouncedQuery, locale, open]);

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    onChange(event.target.value);
    setOpen(true);
    setActiveIndex(-1);
  }

  function handleSelect(suggestion: Suggestion) {
    setOpen(false);
    setSuggestions([]);
    onSelect(suggestion);
  }
  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      setOpen(false);
      return;
    }

    if (event.key === "Enter") {
      if (showList && activeIndex >= 0) {
        event.preventDefault();
        handleSelect(suggestions[activeIndex]);
      } else {
        setOpen(false);
      }
      return;
    }

    if (!showList) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((i) => (i + 1) % suggestions.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((i) => (i <= 0 ? suggestions.length - 1 : i - 1));
    }
  }
  return (
    <div className="relative flex-1">
      <input
        type="text"
        role="combobox"
        aria-expanded={showList}
        aria-controls={listboxId}
        aria-autocomplete="list"
        aria-activedescendant={
          activeIndex >= 0 ? `${listboxId}-${activeIndex}` : undefined
        }
        aria-label={placeholder}
        autoComplete="off"
        value={value}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onBlur={() => setOpen(false)}
        placeholder={placeholder}
        className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
      />
      {showList && (
        <ul
          id={listboxId}
          role="listbox"
          className="absolute inset-x-0 top-full z-20 mt-1 max-h-64 overflow-auto rounded-lg border border-slate-200 bg-white py-1 shadow-lg dark:border-slate-700 dark:bg-slate-800"
        >
          {suggestions.map((suggestion, index) => {
            const isActive = index === activeIndex;
            const details = [suggestion.region, suggestion.country]
              .filter(Boolean)
              .join(", ");

            return (
              <li
                key={suggestion.id}
                id={`${listboxId}-${index}`}
                role="option"
                aria-selected={isActive}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => handleSelect(suggestion)}
                onMouseEnter={() => setActiveIndex(index)}
                className={`cursor-pointer px-4 py-2 text-sm ${
                  isActive
                    ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300"
                    : "text-slate-700 dark:text-slate-300"
                }`}
              >
                <span className="font-medium">{suggestion.name}</span>
                {details && (
                  <span className="ml-2 text-xs text-slate-400 dark:text-slate-500">
                    {details}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
