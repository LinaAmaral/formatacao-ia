import { createServer, type IncomingMessage, type Server } from "node:http";
import { applySecurityHeaders, createRateLimiter } from "./controllers/security.middleware.js";
import getWeather, { type HttpResult } from "./controllers/weather.controller.js";
import type { WeatherService } from "./services/weather.service.js";

interface AppDependencies {
  weatherService: WeatherService;
  isWithinRateLimit?: (clientId: string) => boolean;
}

const route = async (
  request: IncomingMessage,
  { weatherService, isWithinRateLimit }: Required<AppDependencies>,
): Promise<HttpResult> => {
  const url = new URL(`http://localhost${request.url ?? "/"}`);
  const isKnownPath = url.pathname === "/api/weather" || url.pathname === "/health";
  if (!isKnownPath) return { status: 404, body: { message: "Recurso não encontrado" } };
  if (request.method !== "GET") return { status: 405, body: { message: "Método não permitido" } };
  if (url.pathname === "/health") {
    return { status: 200, body: { status: "healthy", timestamp: new Date().toISOString() } };
  }
  if (!isWithinRateLimit(request.socket.remoteAddress ?? "unknown")) {
    return { status: 429, body: { message: "Muitas requisições. Tente novamente em instantes" } };
  }
  return getWeather(url.searchParams, weatherService);
};

const createApp = ({
  weatherService,
  isWithinRateLimit = createRateLimiter(),
}: AppDependencies): Server =>
  createServer(async (request, response) => {
    applySecurityHeaders(response);
    const { status, body } = await route(request, { weatherService, isWithinRateLimit });
    response.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
    response.end(JSON.stringify(body));
  });

export default createApp;
