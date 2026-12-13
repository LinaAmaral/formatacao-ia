import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createReverseGeocoder } from "./nominatim.client.js";

const coordinates = { latitude: -8.0512, longitude: -34.9001 };
const createResponse = () =>
  new Response(JSON.stringify({ address: { town: "Olinda", country: "Brasil" } }));

describe("ReverseGeocoder", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.useFakeTimers();
    fetchMock.mockReset().mockImplementation(async () => createResponse());
    vi.stubGlobal("fetch", fetchMock);
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("returns the place of the rounded coordinates", async () => {
    const findPlace = createReverseGeocoder();

    const place = await findPlace(coordinates);

    expect(place).toEqual({ city: "Olinda", country: "Brasil" });
    expect((fetchMock.mock.calls[0][0] as URL).searchParams.get("lat")).toBe("-8.05");
  });

  it("caches repeated coordinates", async () => {
    const findPlace = createReverseGeocoder();

    await findPlace(coordinates);
    await findPlace(coordinates);

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("skips a second lookup within one second", async () => {
    const findPlace = createReverseGeocoder();
    await findPlace(coordinates);

    const place = await findPlace({ latitude: 10, longitude: 10 });

    expect(place).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("returns null when the service fails", async () => {
    fetchMock.mockRejectedValue(new Error("offline"));
    const findPlace = createReverseGeocoder();

    expect(await findPlace(coordinates)).toBeNull();
  });
});
