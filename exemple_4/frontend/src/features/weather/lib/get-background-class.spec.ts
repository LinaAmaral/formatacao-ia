import { describe, expect, it } from "vitest";
import getBackgroundClass from "./get-background-class";

describe("getBackgroundClass", () => {
  it("returns a distinct gradient for each condition and for none", () => {
    const categories = ["clear", "cloudy", "fog", "rain", "snow", "storm", undefined] as const;

    const classes = categories.map((category) => getBackgroundClass(category));

    expect(new Set(classes).size).toBe(categories.length);
  });
});
