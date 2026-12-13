import createApp from "./app.js";
import { createReverseGeocoder } from "./data/clients/nominatim.client.js";
import { getForecast, searchCity } from "./data/clients/open-meteo.client.js";
import createWeatherService from "./services/weather.service.js";

const DEFAULT_PORT = 3000;
const port = Number(process.env.PORT) || DEFAULT_PORT;
const host = process.env.HOST || "127.0.0.1";

const weatherService = createWeatherService({
  searchCity,
  getForecast,
  findPlace: createReverseGeocoder(),
});

createApp({ weatherService }).listen(port, host, () => {
  console.log(`Server running at http://${host}:${port}`);
});
