/**
 * Generates a reproducible random number between 0 (inclusive) and 1 (exclusive)
 * based on a seed and index pair. Each unique (seed, index) pair will always
 * produce the same random number.
 *
 * Time complexity: O(1)
 *
 * Note: This is NOT cryptographically secure. It's suitable for simulations
 * and game mechanics where reproducibility is needed.
 *
 * @param seed - The random seed
 * @param index - The index in the random sequence
 * @returns A pseudo-random number in the range [0, 1)
 */
export const getRandomNumber = (seed: number, index: number): number => {
  // Coerce to 32-bit integers to avoid precision issues with large numbers
  const seed32 = seed | 0;
  const index32 = index | 0;

  // Combine seed and index using the Knuth multiplicative constant (0x9e3779b1)
  let hash = seed32 + Math.imul(index32, 2654435761);

  // Mix the bits using xorshift-like operations
  hash = Math.imul(hash ^ (hash >>> 16), 0x85ebca6b);
  hash = Math.imul(hash ^ (hash >>> 13), 0xc2b2ae35);
  hash = hash ^ (hash >>> 16);

  // Convert to unsigned 32-bit integer and normalize to [0, 1)
  const unsigned = hash >>> 0;
  return unsigned / 0x100000000; // Divide by 2^32
};
