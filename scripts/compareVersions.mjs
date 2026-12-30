// Marketplace releases also use four components (for example 1.0.3.1).
// Leave non-numeric legacy labels unordered instead of guessing which is newer.
const numeric = /^\d+(?:\.\d+)*$/

export function compareVersions(a, b) {
  if (!numeric.test(a) || !numeric.test(b)) {
    return undefined
  }
  const left = a.split('.').map(BigInt)
  const right = b.split('.').map(BigInt)
  for (let i = 0; i < Math.max(left.length, right.length); i++) {
    const delta = (left[i] ?? 0n) - (right[i] ?? 0n)
    if (delta !== 0n) {
      return delta > 0n ? 1 : -1
    }
  }
  return 0
}
