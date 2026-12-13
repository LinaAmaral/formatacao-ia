import { describe, expect, it } from "vitest";
import describeWeatherCode from "./weather-condition.js";

describe("describeWeatherCode", () => {
  it.each([
    [[0, 1], "clear"],
    [[2, 3], "cloudy"],
    [[45, 48], "fog"],
    [[51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82], "rain"],
    [[71, 73, 75, 77, 85, 86], "snow"],
    [[95, 96, 99], "storm"],
  ])("maps codes %j to %s", (codes, category) => {
    const categories = codes.map((code) => describeWeatherCode(code).category);

    expect(categories).toEqual(codes.map(() => category));
  });

  it("falls back to an unknown cloudy condition", () => {
    expect(describeWeatherCode(123)).toEqual({
      category: "cloudy",
      description: "Condição desconhecida",
    });
  });
});
