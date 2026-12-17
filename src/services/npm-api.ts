import { compareVersions } from 'compare-versions';

const REGISTRY_URL = 'https://registry.npmjs.org';

const MAX_PRERELEASES = 2;

// When several prereleases are ahead of `latest`, the most stable ones win.
// Tags not listed here (canary, nightly, dev, ...) come last.
const PRERELEASE_TAGS = ['rc', 'beta', 'next', 'preview', 'alpha'];

export interface Release {
  version: string;
  date: string;
}

export interface PackageReleases {
  latest: Release;
  /** At most one per upcoming major.minor line, most stable first. */
  prereleases: (Release & { tag: string })[];
}

interface RegistryDocument {
  'dist-tags'?: Record<string, string>;
  time?: Record<string, string>;
}

// The full registry document is the only CORS-enabled endpoint that has the
// release dates. It can be large, but the browser caches it.
export async function fetchReleases(name: string): Promise<PackageReleases> {
  const response = await fetch(
    `${REGISTRY_URL}/${name.replace('/', '%2F')}`,
  ).catch(() => {
    throw new Error('Could not reach the npm registry.');
  });

  if (response.status === 404) {
    throw new Error('Package not found.');
  }
  if (!response.ok) {
    throw new Error(`npm registry error (HTTP ${response.status}).`);
  }

  return parseReleases(await response.json());
}

export function parseReleases(doc: RegistryDocument): PackageReleases {
  const { latest, ...otherTags } = doc['dist-tags'] ?? {};
  const time = doc.time ?? {};
  if (!latest || !time[latest]) {
    throw new Error('No released version found.');
  }

  const candidates = Object.entries(otherTags)
    .filter(
      ([, version]) =>
        version.includes('-') &&
        time[version] &&
        compareVersions(version, latest) > 0,
    )
    .map(([tag, version]) => ({ tag, version, date: time[version] }))
    .sort(
      (a, b) =>
        tagRank(a.tag) - tagRank(b.tag) ||
        compareVersions(b.version, a.version),
    );

  const seenLines = new Set<string>();
  const prereleases = candidates.filter(({ version }) => {
    const line = versionLine(version);
    if (seenLines.has(line)) return false;
    seenLines.add(line);
    return true;
  });

  return {
    latest: { version: latest, date: time[latest] },
    prereleases: prereleases.slice(0, MAX_PRERELEASES),
  };
}

function versionLine(version: string): string {
  return version.split('.', 2).join('.');
}

function tagRank(tag: string): number {
  const index = PRERELEASE_TAGS.indexOf(tag);
  return index === -1 ? PRERELEASE_TAGS.length : index;
}

export interface PackageSearchResult {
  name: string;
  description?: string;
}

export async function searchPackages(
  query: string,
  signal: AbortSignal,
): Promise<PackageSearchResult[]> {
  const params = new URLSearchParams({ text: query, size: '10' });
  const response = await fetch(`${REGISTRY_URL}/-/v1/search?${params}`, {
    signal,
  });
  if (!response.ok) {
    throw new Error(`Search failed (HTTP ${response.status})`);
  }

  const data: { objects: { package: PackageSearchResult }[] } =
    await response.json();
  return data.objects.map((object) => object.package);
}
