export default class WeatherProviderError extends Error {
    constructor(message: string) {
        super(message);
        this.name = 'WeatherProviderError';
    }
}
