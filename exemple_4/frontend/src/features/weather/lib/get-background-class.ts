import type { ConditionCategory } from "../types";

const DEFAULT_BACKGROUND = "from-sky-100 to-indigo-200";

const BACKGROUNDS: Record<ConditionCategory, string> = {
  clear: "from-sky-200 to-blue-500",
  cloudy: "from-gray-300 to-gray-500",
  fog: "from-slate-200 to-slate-400",
  rain: "from-blue-800 to-slate-900",
  snow: "from-white to-sky-200",
  storm: "from-slate-700 to-indigo-950",
};

const getBackgroundClass = (category?: ConditionCategory): string =>
  category ? BACKGROUNDS[category] : DEFAULT_BACKGROUND;

export default getBackgroundClass;
