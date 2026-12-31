/**
 * Centralized static asset paths.
 *
 * `shareCard` is the picture shown when a link to the site is shared. It is a
 * screenshot of `scripts/share-card.html`: edit that file to change it.
 */

export const ASSETS = {
  favicon: "/favicon.svg",
  /** For Safari and older browsers, which look for this file. */
  faviconIco: "/favicon.ico",
  /** iPhones ignore SVG here, so this one is a PNG. */
  appleIcon: "/apple-icon.png",
  shareCard: "/images/share-card.jpg",
} as const;
