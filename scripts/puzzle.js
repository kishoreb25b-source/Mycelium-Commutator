export class PuzzleValidator {
  validate(network) {
    if (!network) {
      return { completed: false, poweredBlooms: 0, totalBlooms: 0 };
    }

    const poweredBlooms = network.getPoweredBloomCount();
    const totalBlooms = network.blooms.length;
    const completed = network.isNetworkComplete();

    return {
      completed,
      poweredBlooms,
      totalBlooms,
    };
  }
}
