import { getRandomNumber } from './random.js';

export const shuffle = (
  array: unknown[],
  randomSeed: number,
  randomSeedIndex: number,
): number => {
  let currentIndex = array.length;
  let currentRandomSeedIndex = randomSeedIndex;

  // While there remain elements to shuffle...
  while (currentIndex != 0) {
    // Pick a remaining element using reproducible random number
    const randomIndex = Math.floor(
      getRandomNumber(randomSeed, currentRandomSeedIndex) * currentIndex,
    );
    currentRandomSeedIndex++;
    currentIndex--;

    // And swap it with the current element.
    [array[currentIndex], array[randomIndex]] = [
      array[randomIndex],
      array[currentIndex],
    ];
  }

  // Return the updated randomSeedIndex
  return currentRandomSeedIndex;
};
