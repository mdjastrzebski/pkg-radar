import { useEffect, useState } from 'react';
import { type PackageSearchResult, searchPackages } from '../services/npm-api';

const DEBOUNCE_MS = 300;
const MIN_QUERY_LENGTH = 2;

export function usePackageSearch(query: string) {
  const [result, setResult] = useState<{
    query: string;
    suggestions: PackageSearchResult[];
  }>({ query: '', suggestions: [] });

  const trimmed = query.trim();
  const isActive = trimmed.length >= MIN_QUERY_LENGTH;

  useEffect(() => {
    if (!isActive) return;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const suggestions = await searchPackages(trimmed, controller.signal);
        setResult({ query: trimmed, suggestions });
      } catch (error) {
        if (controller.signal.aborted) return;
        console.warn('Package search failed:', error);
        setResult({ query: trimmed, suggestions: [] });
      }
    }, DEBOUNCE_MS);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [trimmed, isActive]);

  return {
    suggestions: isActive ? result.suggestions : [],
    isSearching: isActive && result.query !== trimmed,
  };
}
