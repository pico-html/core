/**
 * Creates and returns a new CSSStyleSheet object with the provided CSS rules.
 *
 * @param {string} css A string containing CSS rules to populate the style sheet.
 * @param {CSSStyleSheetInit} [options] Optional configuration for the CSSStyleSheet, such as "media" or "disabled".
 * @returns {CSSStyleSheet} A CSSStyleSheet object initialized with the provided CSS rules.
 */
export function styleSheet(css: string, options?: CSSStyleSheetInit): CSSStyleSheet {
  const sheet: CSSStyleSheet = new CSSStyleSheet(options);
  sheet.replaceSync(css);
  return sheet;
}
