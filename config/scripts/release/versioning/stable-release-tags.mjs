// Stable desktop release tags (vX.Y.Z); shared by the cross-version harness and the R1 protocol gate.
export const STABLE_DESKTOP_RELEASE_TAG = /^v\d+\.\d+\.\d+$/

export function compareReleaseTags(a, b) {
  const parts = (tag) =>
    tag
      .replace(/^v/, '')
      .split('.')
      .map((part) => Number.parseInt(part, 10))
      .map((value) => (Number.isFinite(value) ? value : 0))
  const left = parts(a)
  const right = parts(b)
  for (let index = 0; index < Math.max(left.length, right.length); index++) {
    const diff = (left[index] ?? 0) - (right[index] ?? 0)
    if (diff !== 0) {
      return diff
    }
  }
  return 0
}

/** A published tag that is not a plain vX.Y.Z, such as this fork's v0.1.0-ring. */
const PUBLISHED_RELEASE_TAG = /^v\d+\.\d+\.\d+-[\w.]+$/

/** @param {string[]} tags @returns {string | null} */
export function selectLatestStableReleaseTag(tags) {
  return selectLatestMatchingTag(tags, STABLE_DESKTOP_RELEASE_TAG)
}

/**
 * Newest stable desktop tag, or the newest published fork tag when this checkout
 * has no vX.Y.Z release. Stable tags still win when both exist.
 * @param {string[]} tags @returns {string | null}
 */
export function selectLatestPublishedReleaseTag(tags) {
  return selectLatestStableReleaseTag(tags) ?? selectLatestMatchingTag(tags, PUBLISHED_RELEASE_TAG)
}

/** @param {string[]} tags @param {RegExp} pattern @returns {string | null} */
function selectLatestMatchingTag(tags, pattern) {
  let latest = null
  for (const tag of tags) {
    if (pattern.test(tag) && (latest === null || compareReleaseTags(latest, tag) <= 0)) {
      latest = tag
    }
  }
  return latest
}
