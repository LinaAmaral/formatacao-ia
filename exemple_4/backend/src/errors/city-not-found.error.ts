export default class CityNotFoundError extends Error {
  constructor() {
    super("Cidade não encontrada");
    this.name = "CityNotFoundError";
  }
}
