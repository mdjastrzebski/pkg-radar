import { useReleases } from '../hooks/use-releases';
import { PackageCard } from './PackageCard';

interface PackageListProps {
  packages: string[];
  onRemove: (name: string) => void;
}

export function PackageList({ packages, onRemove }: PackageListProps) {
  const { releases, errors, reload } = useReleases(packages);

  if (packages.length === 0) {
    return (
      <div className="text-center py-24">
        <p className="font-display text-2xl italic mb-3 text-text-tertiary">
          No packages yet
        </p>
        <p className="text-sm text-text-tertiary">
          Search for an npm package above to pin it here.
        </p>
      </div>
    );
  }

  // Newest release first; packages without data yet go last.
  const releaseTime = (name: string) =>
    releases[name] ? Date.parse(releases[name].latest.date) : 0;
  const sorted = packages.toSorted((a, b) => releaseTime(b) - releaseTime(a));

  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(min(18rem,100%),1fr))] gap-3">
      {sorted.map((name, index) => (
        <PackageCard
          key={name}
          name={name}
          releases={releases[name]}
          error={errors[name]}
          index={index}
          onRemove={() => onRemove(name)}
          onRetry={() => reload(name)}
        />
      ))}
    </div>
  );
}
