import { compareVersions } from 'compare-versions';

const REGISTRY_URL = 'https://registry.npmjs.org';

const MAX_PRERELEASES = 2;
const TAG_DISCOVERY_INTERVAL_MS = 24 * 60 * 60 * 1000;

// Ordered from the most to the least stable. When several prereleases are ahead
// of `latest`, the most stable ones win.
const PRERELEASE_TAGS = [
  'rc',
  'beta',
  'next',
  'preview',
  'alpha',
  'canary',
  'nightly',
];

export interface Release {
  version: string;
  date: string;
}

export interface PackageReleases {
  latest: Release;
  /** At most one per upcoming major.minor line, most stable first. */
  prereleases: (Release & { tag: string })[];
  /** Prerelease tags the package uses, so that refreshes can skip the rest. */
  knownTags: string[];
  /** When all of `PRERELEASE_TAGS` were last checked. */
  tagsCheckedAt: number;
}

interface TaggedVersion {
  tag: string;
  version: string;
  tarball: string;
}

/**
 * The registry document with all tags and dates can take several MB, so this
 * combines small requests instead: one per tag for the version, and one per new
 * version for its date. Pass the `previous` result to skip the unused tags and
 * the already known dates.
 */
export async function fetchReleases(
  name: string,
  previous?: PackageReleases,
): Promise<PackageReleases> {
  const now = Date.now();
  const canReuseTags =
    previous && now - previous.tagsCheckedAt < TAG_DISCOVERY_INTERVAL_MS;
  const tagsToCheck = canReuseTags ? previous.knownTags : PRERELEASE_TAGS;

  const [latest, ...others] = await Promise.all(
    ['latest', ...tagsToCheck].map((tag) => fetchTag(name, tag)),
  );
  if (!latest) throw new Error('Package not found.');

  const tagged = others.filter((entry) => entry !== null);
  const knownDates = new Map(
    previous &&
      [previous.latest, ...previous.prereleases].map((release) => [
        release.version,
        release.date,
      ]),
  );
  const getDate = async ({ version, tarball }: TaggedVersion) =>
    knownDates.get(version) ?? (await fetchPublishDate(tarball));

  const [latestDate, ...prereleases] = await Promise.all([
    getDate(latest),
    ...pickPrereleases(latest.version, tagged).map(async (entry) => ({
      tag: entry.tag,
      version: entry.version,
      date: await getDate(entry),
    })),
  ]);

  return {
    latest: { version: latest.version, date: latestDate },
    prereleases,
    knownTags: tagged.map(({ tag }) => tag),
    tagsCheckedAt: canReuseTags ? previous.tagsCheckedAt : now,
  };
}

/** Expects `tagged` in the `PRERELEASE_TAGS` order. */
function pickPrereleases(
  latest: string,
  tagged: TaggedVersion[],
): TaggedVersion[] {
  const seenLines = new Set<string>();
  return tagged
    .filter(({ version }) => {
      const line = versionLine(version);
      if (
        !version.includes('-') ||
        compareVersions(version, latest) <= 0 ||
        seenLines.has(line)
      ) {
        return false;
      }
      seenLines.add(line);
      return true;
    })
    .slice(0, MAX_PRERELEASES);
}

/** Returns null when the package, or the tag, does not exist. */
async function fetchTag(
  name: string,
  tag: string,
): Promise<TaggedVersion | null> {
  const response = await request(
    `${REGISTRY_URL}/${name.replace('/', '%2F')}/${tag}`,
  );
  if (response.status === 404) return null;
  assertOk(response);

  const manifest: { version: string; dist: { tarball: string } } =
    await response.json();
  return { tag, version: manifest.version, tarball: manifest.dist.tarball };
}

/**
 * The tarball is uploaded on publish, so its modification time matches the
 * release date to within seconds. It can be off for releases from before 2019.
 */
async function fetchPublishDate(tarball: string): Promise<string> {
  const response = await request(tarball, { method: 'HEAD' });
  assertOk(response);

  const lastModified = response.headers.get('Last-Modified');
  if (!lastModified) throw new Error('Release date is not available.');
  return new Date(lastModified).toISOString();
}

async function request(url: string, init?: RequestInit): Promise<Response> {
  try {
    return await fetch(url, init);
  } catch {
    throw new Error('Could not reach the npm registry.');
  }
}

function assertOk(response: Response): void {
  if (!response.ok) {
    throw new Error(`npm registry error (HTTP ${response.status}).`);
  }
}

function versionLine(version: string): string {
  return version.split('.', 2).join('.');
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
