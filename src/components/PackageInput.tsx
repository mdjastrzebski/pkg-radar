import {
  type FocusEvent,
  type FormEvent,
  type KeyboardEvent,
  useState,
} from 'react';
import { usePackageSearch } from '../hooks/use-package-search';
import { validatePackageName } from '../utils/package-name';
import { SpinnerIcon } from './icons/SpinnerIcon';

interface PackageInputProps {
  onAdd: (name: string) => void;
}

export function PackageInput({ onAdd }: PackageInputProps) {
  const [query, setQuery] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [isOpen, setIsOpen] = useState(false);
  const { suggestions, isSearching } = usePackageSearch(query);
  const showSuggestions = isOpen && suggestions.length > 0;

  const changeQuery = (value: string) => {
    setQuery(value);
    setError(null);
    setSelectedIndex(-1);
    setIsOpen(true);
  };

  const add = (value: string) => {
    const name = value.trim().toLowerCase();
    const validationError = validatePackageName(name);
    setIsOpen(false);
    setError(validationError);
    if (validationError) return;
    onAdd(name);
    setQuery('');
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const selected = showSuggestions ? suggestions[selectedIndex] : undefined;
    add(selected?.name ?? query);
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (!showSuggestions) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setSelectedIndex(Math.min(selectedIndex + 1, suggestions.length - 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setSelectedIndex(Math.max(selectedIndex - 1, -1));
    } else if (event.key === 'Escape') {
      setIsOpen(false);
    }
  };

  const handleBlur = (event: FocusEvent<HTMLFormElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setIsOpen(false);
  };

  return (
    <form
      onSubmit={handleSubmit}
      onBlur={handleBlur}
      className="w-full max-w-2xl mx-auto"
    >
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <input
            type="text"
            role="combobox"
            value={query}
            onChange={(event) => changeQuery(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search packages..."
            className="w-full px-5 py-3.5 text-base sm:text-lg tracking-wide transition-all duration-300 rounded-xl outline-none bg-bg-input border border-border-subtle text-text-primary focus:border-border-accent focus:shadow-[0_0_0_3px_var(--color-accent-glow)]"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck="false"
            autoComplete="off"
            aria-label="npm package name"
            aria-invalid={error !== null}
            aria-describedby={error ? 'package-input-error' : undefined}
            aria-autocomplete="list"
            aria-expanded={showSuggestions}
            aria-controls="package-suggestions"
            aria-activedescendant={
              showSuggestions && selectedIndex >= 0
                ? `package-suggestion-${selectedIndex}`
                : undefined
            }
          />
          {showSuggestions && (
            <div
              id="package-suggestions"
              role="listbox"
              className="absolute z-50 w-full mt-2 rounded-xl shadow-2xl max-h-72 overflow-y-auto dropdown-scroll bg-bg-secondary border border-border-medium"
            >
              {suggestions.map((suggestion, index) => {
                const isSelected = index === selectedIndex;
                return (
                  <button
                    key={suggestion.name}
                    id={`package-suggestion-${index}`}
                    type="button"
                    role="option"
                    tabIndex={-1}
                    aria-selected={isSelected}
                    ref={(element) => {
                      if (isSelected)
                        element?.scrollIntoView({ block: 'nearest' });
                    }}
                    // Keeps focus in the input, so blur does not close the list
                    // before the click lands.
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => add(suggestion.name)}
                    className={`w-full text-left px-5 py-3.5 transition-all duration-200 cursor-pointer border-l-2 first:rounded-t-xl last:rounded-b-xl ${
                      isSelected
                        ? 'bg-accent-dim border-l-accent'
                        : 'bg-transparent border-l-transparent hover:bg-accent-glow'
                    }`}
                  >
                    <div
                      className={`font-medium text-base font-mono ${isSelected ? 'text-accent' : 'text-text-primary'}`}
                    >
                      {suggestion.name}
                    </div>
                    {suggestion.description && (
                      <div className="text-sm mt-0.5 line-clamp-1 text-text-secondary">
                        {suggestion.description}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}
          {isSearching && (
            <div className="absolute right-4 top-1/2 -translate-y-1/2">
              <SpinnerIcon className="animate-spin h-4 w-4 text-accent" />
            </div>
          )}
        </div>
        <button
          type="submit"
          className="w-full sm:w-auto px-7 py-3.5 text-base sm:text-lg rounded-xl font-medium tracking-wide whitespace-nowrap transition-all duration-300 cursor-pointer bg-accent-dim border border-border-accent text-accent hover:bg-[rgba(99,234,190,0.25)] hover:shadow-[0_0_20px_var(--color-accent-glow)]"
        >
          Pin
        </button>
      </div>
      {error && (
        <p
          id="package-input-error"
          className="mt-3 text-sm tracking-wide text-negative"
          role="alert"
        >
          {error}
        </p>
      )}
    </form>
  );
}
