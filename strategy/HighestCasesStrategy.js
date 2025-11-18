import { AnalysisStrategy } from "./AnalysisStrategy.js";

export class HighestCasesStrategy extends AnalysisStrategy {
  analyze(data) {
    if (!Array.isArray(data) || data.length === 0) return null;

    return data.reduce((max, cont) =>
      cont.cases > max.cases ? cont : max
    );
  }
}
