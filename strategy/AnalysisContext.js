export class AnalysisContext {
  constructor(strategy) {
    this.strategy = strategy;
  }

  setStrategy(strategy) {
    this.strategy = strategy;
  }

  execute(data) {
    if (!this.strategy) throw new Error("Strategy not set");
    return this.strategy.analyze(data);
  }
}
