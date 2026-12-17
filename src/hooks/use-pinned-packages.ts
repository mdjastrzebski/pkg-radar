import { useEffect, useState } from 'react';
import { readStorage, writeStorage } from '../utils/storage';

const STORAGE_KEY = 'pkg-dash-pinned';

export function usePinnedPackages() {
  const [packages, setPackages] = useState<string[]>(() =>
    readStorage(STORAGE_KEY, []),
  );

  useEffect(() => writeStorage(STORAGE_KEY, packages), [packages]);

  const addPackage = (name: string) =>
    setPackages((prev) => (prev.includes(name) ? prev : [...prev, name]));

  const removePackage = (name: string) =>
    setPackages((prev) => prev.filter((pkg) => pkg !== name));

  return { packages, addPackage, removePackage };
}
