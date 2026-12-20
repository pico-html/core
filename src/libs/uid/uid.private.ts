/**
 * Generates a unique identifier string.
 */
export function uid(): string {
  return crypto.randomUUID();
}
