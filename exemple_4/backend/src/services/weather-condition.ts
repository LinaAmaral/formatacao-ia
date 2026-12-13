import type { Condition, ConditionCategory } from "../types/weather.js";

const CONDITIONS: [number[], ConditionCategory, string][] = [
  [[0], "clear", "Céu limpo"],
  [[1], "clear", "Predominantemente limpo"],
  [[2], "cloudy", "Parcialmente nublado"],
  [[3], "cloudy", "Nublado"],
  [[45, 48], "fog", "Nevoeiro"],
  [[51, 53, 55], "rain", "Garoa"],
  [[56, 57], "rain", "Garoa congelante"],
  [[61], "rain", "Chuva fraca"],
  [[63], "rain", "Chuva moderada"],
  [[65], "rain", "Chuva forte"],
  [[66, 67], "rain", "Chuva congelante"],
  [[71], "snow", "Neve fraca"],
  [[73], "snow", "Neve moderada"],
  [[75], "snow", "Neve forte"],
  [[77], "snow", "Grãos de neve"],
  [[80, 81, 82], "rain", "Pancadas de chuva"],
  [[85, 86], "snow", "Pancadas de neve"],
  [[95, 96, 99], "storm", "Tempestade"],
];

const describeWeatherCode = (weatherCode: number): Condition => {
  const match = CONDITIONS.find(([codes]) => codes.includes(weatherCode));
  if (!match) return { category: "cloudy", description: "Condição desconhecida" };
  const [, category, description] = match;
  return { category, description };
};

export default describeWeatherCode;
