import type { PackageReleases } from '../services/npm-api';
import {
  type Freshness,
  fitFontSize,
  formatAge,
  formatDate,
  getFreshness,
} from '../utils/format';
import { CloseIcon } from './icons/CloseIcon';

const CARD_STYLES: Record<Freshness, string> = {
  new: 'card-glow-new border-accent',
  fresh: 'border-accent/20 hover:border-border-accent',
  old: 'border-border-subtle hover:border-border-medium',
};

const VERSION_STYLES: Record<Freshness, string> = {
  new: 'text-accent',
  fresh: 'text-accent/70',
  old: 'text-text-secondary',
};

interface PackageCardProps {
  name: string;
  releases?: PackageReleases;
  error?: string;
  index: number;
  onRemove: () => void;
  onRetry: () => void;
}

export function PackageCard({
  name,
  releases,
  error,
  index,
  onRemove,
  onRetry,
}: PackageCardProps) {
  const freshness = releases ? getFreshness(releases.latest.date) : 'old';

  return (
    <div
      className={`group card-glow ${CARD_STYLES[freshness]} rounded-2xl p-5 transition-all duration-400 animate-fade-slide-in bg-bg-card border hover:bg-bg-card-hover`}
      style={{ animationDelay: `${index * 0.06}s` }}
    >
      <button
        type="button"
        onClick={onRemove}
        className="absolute z-10 top-2 right-1.5 p-3.5 cursor-pointer rounded-md transition-all duration-200 text-text-tertiary hover:text-red-400 hover:drop-shadow-[0_0_4px_rgba(248,113,113,0.4)]"
        aria-label={`Remove ${name}`}
      >
        <CloseIcon className="w-4 h-4" />
      </button>

      <a
        href={`https://www.npmjs.com/package/${name}?activeTab=versions`}
        target="_blank"
        rel="noopener noreferrer"
        className="font-semibold tracking-tight block mb-3 mr-7 truncate transition-colors duration-200 text-text-primary group-hover:text-accent leading-7 outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:outline-2 focus-visible:after:outline-accent"
        style={{ fontSize: fitFontSize(name, 1.375, 20) }}
        title={describe(name, releases)}
      >
        {name}
      </a>

      {releases && <Releases releases={releases} freshness={freshness} />}
      {!releases && !error && <Skeleton />}

      {error && (
        <div className="mt-4 flex items-center justify-between gap-4">
          <p className="text-sm text-negative" role="alert">
            {releases ? `Could not refresh: ${error}` : error}
          </p>
          <button
            type="button"
            onClick={onRetry}
            className="relative z-10 px-3 py-1.5 text-sm rounded-lg font-medium transition-all duration-200 cursor-pointer bg-bg-secondary border border-border-subtle text-text-secondary hover:border-border-accent hover:text-accent"
          >
            Retry
          </button>
        </div>
      )}
    </div>
  );
}

/** Full text for the tooltip, as long versions are cut off on the card. */
function describe(name: string, releases?: PackageReleases): string {
  if (!releases) return name;
  return [
    `${name} ${releases.latest.version}`,
    ...releases.prereleases.map(
      ({ tag, version, date }) => `${tag}: ${version} (${formatDate(date)})`,
    ),
  ].join('\n');
}

function Releases({
  releases: { latest, prereleases },
  freshness,
}: {
  releases: PackageReleases;
  freshness: Freshness;
}) {
  return (
    <>
      <p
        className={`font-medium font-numeric truncate leading-11 ${VERSION_STYLES[freshness]}`}
        style={{ fontSize: fitFontSize(latest.version, 2.625, 9) }}
      >
        {latest.version}
      </p>
      <p className="mt-1 text-sm text-text-secondary">
        <span className={freshness === 'new' ? 'text-text-primary' : ''}>
          {formatAge(latest.date)}
        </span>
        {' · '}
        <time dateTime={latest.date}>{formatDate(latest.date)}</time>
        {freshness === 'new' && (
          <span className="ml-2 px-2 py-0.5 rounded-full bg-accent text-bg-primary text-xs font-semibold tracking-[0.05em] uppercase">
            New
          </span>
        )}
      </p>

      {prereleases.length > 0 && (
        <ul className="mt-4 pt-3 space-y-1.5 border-t border-border-subtle text-[0.8125rem] text-text-secondary">
          {prereleases.map(({ tag, version, date }) => (
            <li key={tag} className="flex items-baseline gap-2">
              <span className="tracking-[0.05em] uppercase">{tag}</span>
              <span className="font-numeric truncate text-text-primary">
                {version}
              </span>
              <time className="ml-auto whitespace-nowrap" dateTime={date}>
                {formatAge(date, 'narrow')}
              </time>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function Skeleton() {
  return (
    <div role="status" aria-label="Loading">
      <div className="h-11 w-36 rounded-md animate-shimmer" />
      <div
        className="mt-1 h-5 w-40 rounded-md animate-shimmer"
        style={{ animationDelay: '0.1s' }}
      />
    </div>
  );
}
