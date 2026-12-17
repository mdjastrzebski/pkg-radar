const MAX_LENGTH = 214;
const NAME_PATTERN = /^(@[a-z0-9][a-z0-9._-]*\/)?[a-z0-9][a-z0-9._-]*$/;

/** Returns an error message, or null when the name is valid. */
export function validatePackageName(name: string): string | null {
  if (!name) return 'Please enter a package name';
  if (name.length > MAX_LENGTH) {
    return `Package name is too long (maximum ${MAX_LENGTH} characters)`;
  }
  if (!NAME_PATTERN.test(name)) {
    return 'Invalid package name. Use "package-name" or "@scope/package-name"';
  }
  return null;
}
