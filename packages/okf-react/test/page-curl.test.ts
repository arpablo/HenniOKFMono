import { describe, expect, it } from "vitest";
import { type Point, curlAt } from "../src/page-curl";

const area = (points: Point[]) =>
  Math.abs(
    points.reduce((sum, [x, y], i) => {
      const [nx, ny] = points[(i + 1) % points.length] ?? [0, 0];
      return sum + x * ny - nx * y;
    }, 0),
  ) / 2;

describe("curlAt", () => {
  it("lies flat at the start and is gone at the end", () => {
    expect(area(curlAt(0, 800, 600).front)).toBeCloseTo(800 * 600);
    expect(area(curlAt(0, 800, 600).back)).toBeCloseTo(0);
    expect(area(curlAt(1, 800, 600).front)).toBeCloseTo(0);
  });

  it("folds over as much paper as it takes off the front", () => {
    for (const t of [0.1, 0.3, 0.5, 0.8]) {
      const { front, back } = curlAt(t, 800, 600);
      expect(area(front) + area(back)).toBeCloseTo(800 * 600);
    }
  });

  it("lifts the bottom corner first, to the left of the crease", () => {
    const { front, back, normal, offset } = curlAt(0.3, 800, 600);
    expect(front[2]?.[0]).toBeLessThan(front[1]?.[0] ?? 0);
    for (const [x, y] of back)
      expect(normal[0] * x + normal[1] * y).toBeLessThan(offset + 1e-6);
  });
});
