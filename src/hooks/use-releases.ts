import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchReleases, type PackageReleases } from '../services/npm-api';
import { readStorage, writeStorage } from '../utils/storage';

const CACHE_KEY = 'pkg-dash-releases-v3';
const REFRESH_AFTER_MS = 10 * 60 * 1000;

const readCache = () =>
  readStorage<Record<string, PackageReleases>>(CACHE_KEY, {});

/**
 * Loads releases of the given packages. Results from the previous visit are
 * returned right away and refreshed in the background, then again when the
 * user comes back to the tab after a while.
 */
export function useReleases(packages: string[]) {
  const [releases, setReleases] =
    useState<Record<string, PackageReleases>>(readCache);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const requestedAt = useRef(new Map<string, number>());

  const load = useCallback(async (name: string) => {
    requestedAt.current.set(name, Date.now());
    setErrors(({ [name]: _, ...rest }) => rest);
    try {
      const result = await fetchReleases(name, readCache()[name]);
      setReleases((prev) => ({ ...prev, [name]: result }));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      setErrors((prev) => ({ ...prev, [name]: message }));
    }
  }, []);

  useEffect(() => {
    const loadOutdated = () => {
      if (document.hidden) return;
      for (const name of packages) {
        const last = requestedAt.current.get(name) ?? 0;
        if (Date.now() - last > REFRESH_AFTER_MS) load(name);
      }
    };

    loadOutdated();
    document.addEventListener('visibilitychange', loadOutdated);
    return () => document.removeEventListener('visibilitychange', loadOutdated);
  }, [packages, load]);

  useEffect(() => {
    const pinned = packages.flatMap((name) =>
      releases[name] ? [[name, releases[name]]] : [],
    );
    writeStorage(CACHE_KEY, Object.fromEntries(pinned));
  }, [packages, releases]);

  return { releases, errors, reload: load };
}
