import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { fetchCurrentWeather, geocodeCity } from './weather';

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
        let latitude: number;
        let longitude: number;
        let cityName: string | null = null;
        let country: string | null = null;

        if (typeof city === 'string' && city.trim()) {
            const geocoded = await geocodeCity(city.trim());
            if (!geocoded) {
                res.status(404).json({ error: `Cidade "${city}" não encontrada.` });
                return;
            }
            latitude = geocoded.latitude;
            longitude = geocoded.longitude;
            cityName = geocoded.name;
            country = geocoded.country;
        } else if (typeof lat === 'string' && typeof lon === 'string') {
            latitude = Number(lat);
            longitude = Number(lon);
            if (Number.isNaN(latitude) || Number.isNaN(longitude)) {
                res.status(400).json({ error: 'Latitude e longitude inválidas.' });
                return;
            }
        } else {
            res.status(400).json({ error: 'Informe o parâmetro "city" ou os parâmetros "lat" e "lon".' });
            return;
        }

        const current = await fetchCurrentWeather(latitude, longitude);

        res.json({
            city: cityName,
            country,
            latitude,
            longitude,
            current,
        });
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Erro inesperado ao obter o clima.';
        res.status(502).json({ error: message });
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