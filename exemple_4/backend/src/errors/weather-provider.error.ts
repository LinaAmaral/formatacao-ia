export default class WeatherProviderError extends Error {
  constructor(options?: ErrorOptions) {
    super("Não foi possível consultar o serviço de clima", options);
    this.name = "WeatherProviderError";
  }
}
