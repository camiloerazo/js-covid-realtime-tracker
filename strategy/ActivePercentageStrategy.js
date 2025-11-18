import { AnalysisStrategy } from "./AnalysisStrategy.js";

export class ActivePercentageStrategy extends AnalysisStrategy {
  analyze(data) {
    if (!Array.isArray(data) || data.length === 0) return [];

    return data.map(cont => ({
      continent: cont.continent,
      activePercentage: (cont.active / cont.population) * 100
    }));
  }
}
