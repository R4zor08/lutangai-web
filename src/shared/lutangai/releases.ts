/**
 * THE one place LUTANGAI's download links live. The hero and the footer both read
 * from here, so they can never disagree.
 *
 * - `url: null`      → shows "<Platform> download coming soon" as a status, not a link.
 * - `version`/`size` → shown under the button only when set; leave null to hide.
 * - `kind`           → 'store' opens the listing in a new tab; 'installer' downloads in place.
 *
 * The URLs themselves are read from release-links.js: edit them there.
 */
import { RELEASE_LINKS } from './release-links.js'

export type Release = {
  platform: 'android' | 'windows'
  label: string
  url: string | null
  kind: 'store' | 'installer'
  version: string | null
  size: string | null
}

export type Releases = { android: Release; windows: Release }

export const RELEASES: Releases = {
  android: {
    platform: 'android',
    label: 'Android',
    url: RELEASE_LINKS.android.trim() || null,
    kind: 'installer',
    version: '0.9.2',
    size: '58 MB',
  },
  windows: {
    platform: 'windows',
    label: 'Windows',
    url: RELEASE_LINKS.windows.trim() || null,
    kind: 'installer',
    version: '0.9.2',
    size: null,
  },
}
