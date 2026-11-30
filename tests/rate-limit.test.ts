import { expect, test } from "vitest";
import { RATE_LIMIT } from "@/lib/config";
import { isRateLimited } from "@/lib/rate-limit";

test("limits each key separately and resets after the window", () => {
  for (let i = 0; i < RATE_LIMIT.max; i++) expect(isRateLimited("a", 1000)).toBe(false);
  expect(isRateLimited("a", 1000)).toBe(true);
  expect(isRateLimited("b", 1000)).toBe(false);
  expect(isRateLimited("a", 1000 + RATE_LIMIT.windowMs)).toBe(false);
});
