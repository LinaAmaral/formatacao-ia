import { IncomingMessage, ServerResponse } from 'node:http';
import WeatherController from './controllers/weather.controller';
import applySecurityHeaders from './http/apply-security-headers';
import RateLimiter from './http/rate-limiter';
import sendJson from './http/send-json';

interface AppDependencies {
    weatherController: WeatherController;
    rateLimiter: RateLimiter;
}

const createRequestHandler = ({ weatherController, rateLimiter }: AppDependencies) => {
    const routeRequest = async (req: IncomingMessage, res: ServerResponse): Promise<void> => {
        applySecurityHeaders(res);
        const url = new URL(req.url ?? '/', 'http://localhost');

        if (req.method === 'GET' && url.pathname === '/health') {
            sendJson(res, 200, { status: 'healthy', timestamp: new Date().toISOString() });
            return;
        }

        if (req.method === 'GET' && url.pathname === '/api/weather') {
            const clientId = req.socket.remoteAddress ?? 'unknown';
            if (rateLimiter.hasExceededLimit(clientId)) {
                sendJson(res, 429, { message: 'Too many requests' });
                return;
            }
            rateLimiter.registerRequest(clientId);
            await weatherController.getWeather(url, res);
            return;
        }

        sendJson(res, 404, { message: 'Not found' });
    };

    return (req: IncomingMessage, res: ServerResponse): void => {
        routeRequest(req, res).catch((error: unknown) => {
            console.error(error instanceof Error ? error.stack : error);
            if (res.headersSent) return;
            sendJson(res, 500, { message: 'Internal server error' });
        });
    };
};

export default createRequestHandler;
