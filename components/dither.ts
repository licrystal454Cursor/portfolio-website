/** A 4x4 Bayer matrix, scaled to thresholds between 0 and 1. */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((n) => (n + 0.5) / 16);

/** Whether the pixel at x, y is filled when its area should look `shade` dark (0 to 1). */
export const isFilled = (x: number, y: number, shade: number) =>
  shade > BAYER[(y % 4) * 4 + (x % 4)];
