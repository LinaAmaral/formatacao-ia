export default class CityNotFoundError extends Error {
    constructor(cityName: string) {
        super(`City not found: ${cityName}`);
        this.name = 'CityNotFoundError';
    }
}
