import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import ForecastList from "./forecast-list";

const condition = { category: "rain", description: "Chuva fraca" } as const;
const days = ["2026-01-15", "2026-01-16"].map((date) => ({
  date,
  minTemperature: 20,
  maxTemperature: 30,
  windSpeed: 12,
  condition,
}));

describe("ForecastList", () => {
  afterEach(cleanup);

  it("shows every day in order with its data", () => {
    render(<ForecastList days={days} />);

    const items = screen.getAllByRole("listitem").map((item) => item.textContent);

    expect(items).toEqual([
      "15/01Mín. 20 °CMáx. 30 °CVento 12 km/hChuva fraca",
      "16/01Mín. 20 °CMáx. 30 °CVento 12 km/hChuva fraca",
    ]);
  });
});
