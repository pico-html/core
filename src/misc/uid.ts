/**
 * Generates a unique identifier string.
 *
 * @returns {string} A unique identifier consisting of a randomly generated hexadecimal value combined with the current timestamp in hexadecimal format.
 */
export function uid(): string {
  return `${Math.floor(Math.random() * 2 ** 32)
    .toString(16)
    .padStart(8, '0')}-${Date.now().toString(16).padStart(12, '0')}`;
}
