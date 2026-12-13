import { useCallback, useRef, useState } from "react";
import getWeather from "../api/get-weather";
import type { WeatherQuery, WeatherReport } from "../types";

export type WeatherState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "success"; report: WeatherReport };

const useWeather = () => {
  const [state, setState] = useState<WeatherState>({ status: "idle" });
  const [suggestedCity, setSuggestedCity] = useState("");
  const latestRequest = useRef(0);

  const searchByCity = useCallback(async (city: string) => {
    const requestId = ++latestRequest.current;
    setState({ status: "loading" });
    try {
      const report = await getWeather({ city });
      if (requestId === latestRequest.current) setState({ status: "success", report });
    } catch (error) {
      if (requestId !== latestRequest.current) return;
      setState({ status: "error", message: (error as Error).message });
    }
  }, []);

  const suggestByCoordinates = useCallback(
    async (query: Extract<WeatherQuery, { latitude: number }>) => {
      if (latestRequest.current > 0) return;
      try {
        const report = await getWeather(query);
        if (latestRequest.current > 0) return;
        setSuggestedCity(report.city ?? "");
        setState({ status: "success", report });
      } catch (error) {
        console.warn(error);
      }
    },
    [],
  );

  return { state, suggestedCity, searchByCity, suggestByCoordinates };
};

export default useWeather;
