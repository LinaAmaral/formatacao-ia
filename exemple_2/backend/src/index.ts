import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { geocodeCity, getWeatherForLocation, UpstreamError } from './weatherService';

dotenv.config();

const app: Express = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/health', (_req: Request, res: Response) => {
    res.json({
        status: 'healthy',
        timestamp: new Date().toISOString()
    });
});

app.get('/api/weather', async (req: Request, res: Response) => {
    const { city, lat, lon } = req.query;

    try {
        if (typeof city === 'string' && city.trim()) {
            const location = await geocodeCity(city.trim());
            if (!location) {
                res.status(404).json({ error: 'Cidade não encontrada.' });
                return;
            }
            const weather = await getWeatherForLocation(location);
            res.json(weather);
            return;
        }

        if (lat !== undefined && lon !== undefined) {
            const latitude = Number(lat);
            const longitude = Number(lon);
            if (Number.isNaN(latitude) || Number.isNaN(longitude)) {
                res.status(400).json({ error: 'Coordenadas inválidas.' });
                return;
            }
            const weather = await getWeatherForLocation({
                name: 'Sua localização',
                country: '',
                latitude,
                longitude,
            });
            res.json(weather);
            return;
        }

        res.status(400).json({ error: 'Informe o parâmetro "city" ou as coordenadas "lat"/"lon".' });
    } catch (err) {
        if (err instanceof UpstreamError) {
            res.status(502).json({ error: err.message });
            return;
        }
        console.error(err);
        res.status(502).json({ error: 'Falha ao consultar o serviço de clima.' });
    }
});

app.use((err: Error, _req: Request, res: Response, _next: any) => {
    console.error(err.stack);
    res.status(500).json({
        error: 'Something went wrong!',
        message: err.message
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`⚡️[server]: Server is running at http://localhost:${PORT}`);
});