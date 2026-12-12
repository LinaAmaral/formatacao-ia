import { createServer } from 'node:http';
import dotenv from 'dotenv';
import createRequestHandler from './app';
import WeatherController from './controllers/weather.controller';
import OpenMeteoClient from './data/clients/open-meteo.client';
import RateLimiter from './http/rate-limiter';
import WeatherService from './services/weather.service';

dotenv.config();

const PORT = process.env.PORT || 3000;

const weatherService = new WeatherService(new OpenMeteoClient());
const server = createServer(
    createRequestHandler({
        weatherController: new WeatherController(weatherService),
        rateLimiter: new RateLimiter()
    })
);

server.listen(PORT, () => {
    console.log(`⚡️[server]: Server is running at http://localhost:${PORT}`);
});
