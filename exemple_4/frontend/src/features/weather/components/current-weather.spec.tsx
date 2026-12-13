import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import type { WeatherReport } from "../types";
import CurrentWeather from "./current-weather";

const report: WeatherReport = {
  city: "Recife",
  country: "Brasil",
  coordinates: { latitude: -8, longitude: -35 },
  current: { temperature: 27.6, condition: { category: "clear", description: "Céu limpo" } },
  forecast: [],
};

describe("CurrentWeather", () => {
  afterEach(cleanup);

  it("shows the place, temperature and condition", () => {
    render(<CurrentWeather report={report} />);

    expect(screen.getByText("Recife, Brasil")).toBeDefined();
    expect(screen.getByText("28 °C")).toBeDefined();
    expect(screen.getByText("Céu limpo")).toBeDefined();
  });

  it("labels an unnamed place", () => {
    render(<CurrentWeather report={{ ...report, city: null, country: null }} />);

    expect(screen.getByText("Sua localização")).toBeDefined();
  });
});
