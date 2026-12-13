import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import WeatherPage from "./weather-page";

const createReport = (city: string) => ({
  city,
  country: "Brasil",
  coordinates: { latitude: -8, longitude: -35 },
  current: { temperature: 28, condition: { category: "rain", description: "Chuva fraca" } },
  forecast: [],
});

const jsonResponse = (body: object, status = 200) =>
  new Response(JSON.stringify(body), { status });

const stubGeolocation = (getCurrentPosition: Geolocation["getCurrentPosition"]) =>
  vi.stubGlobal("navigator", {
    userAgent: navigator.userAgent,
    geolocation: { getCurrentPosition },
  });

const allowGeolocation: Geolocation["getCurrentPosition"] = (onSuccess) =>
  onSuccess({ coords: { latitude: -8, longitude: -35 } } as GeolocationPosition);

const searchFor = (city: string) =>
  userEvent.type(screen.getByLabelText("Cidade"), `${city}{Enter}`);

describe("WeatherPage", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("shows loading, then the weather with its gradient", async () => {
    let respond: (response: Response) => void = () => {};
    fetchMock.mockReturnValue(new Promise<Response>((resolve) => (respond = resolve)));
    render(<WeatherPage />);

    await searchFor("Recife");
    expect(screen.getByRole("status").textContent).toBe("Carregando...");
    respond(jsonResponse(createReport("Recife")));

    expect(await screen.findByText("Recife, Brasil")).toBeDefined();
    expect(screen.getByRole("main").className).toContain("from-blue-800");
    expect(fetchMock).toHaveBeenCalledWith("/api/weather?city=Recife");
  });

  it("shows the backend error message", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ message: "Cidade não encontrada" }, 404));
    render(<WeatherPage />);

    await searchFor("xyz");

    expect((await screen.findByRole("alert")).textContent).toBe("Cidade não encontrada");
  });

  it("shows a generic error on a network failure", async () => {
    fetchMock.mockRejectedValue(new TypeError("offline"));
    render(<WeatherPage />);

    await searchFor("Recife");

    expect((await screen.findByRole("alert")).textContent).toContain("Não foi possível");
  });

  it("suggests the city from the browser location", async () => {
    stubGeolocation(allowGeolocation);
    fetchMock.mockResolvedValue(jsonResponse(createReport("Olinda")));

    render(<WeatherPage />);

    expect(await screen.findByText("Olinda, Brasil")).toBeDefined();
    expect(screen.getByLabelText<HTMLInputElement>("Cidade").value).toBe("Olinda");
    expect(fetchMock).toHaveBeenCalledWith("/api/weather?lat=-8&lon=-35");
  });

  it("stays usable when the location is denied", async () => {
    stubGeolocation((_, onError) => onError?.({ code: 1 } as GeolocationPositionError));
    fetchMock.mockResolvedValue(jsonResponse(createReport("Recife")));
    render(<WeatherPage />);
    expect(screen.queryByRole("alert")).toBeNull();

    await searchFor("Recife");

    expect(await screen.findByText("Recife, Brasil")).toBeDefined();
  });

  it("does not show an error when the suggestion fails", async () => {
    stubGeolocation(allowGeolocation);
    vi.spyOn(console, "warn").mockImplementation(() => {});
    fetchMock.mockResolvedValue(jsonResponse({ message: "falha" }, 502));

    render(<WeatherPage />);
    await vi.waitFor(() => expect(console.warn).toHaveBeenCalled());

    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("keeps the manual search when the location arrives later", async () => {
    let locate: () => void = () => {};
    stubGeolocation((onSuccess) => (locate = () => allowGeolocation(onSuccess)));
    fetchMock.mockResolvedValue(jsonResponse(createReport("Recife")));
    render(<WeatherPage />);
    await searchFor("Recife");

    locate();

    expect(await screen.findByText("Recife, Brasil")).toBeDefined();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
