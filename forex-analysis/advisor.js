// advisor.js - Советник для анализа всех индикаторов

class ForexAdvisor {
  constructor() {
    this.currentTimeframe = "15M";
    this.currentPair = "EUR/USD";
    this.analysisResults = {};
    this.signalsHistory = [];
    this.maxHistory = 20;
  }

  // Анализ всех индикаторов
  analyzeAllIndicators(indicatorsData) {
    const analysis = {
      timestamp: new Date().toISOString(),
      timeframe: this.currentTimeframe,
      pair: this.currentPair,
      indicators: {},
      summary: {},
      recommendations: [],
    };

    // Анализ каждого индикатора
    Object.keys(indicatorsData).forEach((category) => {
      indicatorsData[category].forEach((indicator) => {
        const indicatorAnalysis = this.analyzeIndicator(indicator);
        analysis.indicators[indicator.id] = indicatorAnalysis;
      });
    });

    // Сводный анализ
    analysis.summary = this.calculateSummary(analysis.indicators);

    // Генерация рекомендаций
    analysis.recommendations = this.generateRecommendations(analysis);

    // Сохраняем в историю
    this.signalsHistory.unshift(analysis);
    if (this.signalsHistory.length > this.maxHistory) {
      this.signalsHistory.pop();
    }

    this.analysisResults = analysis;
    return analysis;
  }

  // Анализ отдельного индикатора
  analyzeIndicator(indicator) {
    let signal = "neutral";
    let confidence = 50;
    let message = "";

    switch (indicator.id) {
      case "ma":
        const ma20 = parseFloat(indicator.currentValue);
        const ma50 = 1.0848; // Примерные значения
        const ma200 = 1.0835;
        const price = 1.08542;

        if (price > ma20 && ma20 > ma50 && ma50 > ma200) {
          signal = "buy";
          confidence = 85;
          message = `Сильный восходящий тренд (цена > MA20 > MA50 > MA200)`;
        } else if (price < ma20 && ma20 < ma50 && ma50 < ma200) {
          signal = "sell";
          confidence = 85;
          message = `Сильный нисходящий тренд (цена < MA20 < MA50 < MA200)`;
        } else {
          signal = "neutral";
          confidence = 60;
          message = `Смешанные сигналы по MA`;
        }
        break;

      case "rsi":
        const rsiValue = parseFloat(indicator.currentValue);
        if (rsiValue < 30) {
          signal = "buy";
          confidence = 75;
          message = `Сильная перепроданность (RSI = ${rsiValue})`;
        } else if (rsiValue > 70) {
          signal = "sell";
          confidence = 75;
          message = `Сильная перекупленность (RSI = ${rsiValue})`;
        } else if (rsiValue > 50) {
          signal = "buy";
          confidence = 65;
          message = `Бычье давление (RSI = ${rsiValue})`;
        } else {
          signal = "sell";
          confidence = 65;
          message = `Медвежье давление (RSI = ${rsiValue})`;
        }
        break;

      case "macd":
        signal = indicator.signal;
        confidence = indicator.confidence;
        message =
          indicator.signal === "buy"
            ? "MACD выше сигнальной линии, бычий импульс"
            : "MACD ниже сигнальной линии, медвежий импульс";
        break;

      default:
        signal = indicator.signal || "neutral";
        confidence = indicator.confidence || 50;
        message = "Анализ индикатора";
    }

    return {
      id: indicator.id,
      name: indicator.name,
      type: indicator.type,
      timeframe: this.currentTimeframe,
      signal: signal,
      confidence: confidence,
      message: message,
      value: indicator.currentValue,
      parameters: indicator.parameters || {},
    };
  }

  // Расчет сводной статистики
  calculateSummary(indicators) {
    let buyCount = 0;
    let sellCount = 0;
    let neutralCount = 0;
    let totalConfidence = 0;
    let indicatorCount = 0;

    Object.values(indicators).forEach((ind) => {
      if (ind.signal === "buy") buyCount++;
      else if (ind.signal === "sell") sellCount++;
      else neutralCount++;

      totalConfidence += ind.confidence;
      indicatorCount++;
    });

    const avgConfidence = Math.round(totalConfidence / indicatorCount);

    // Определение общего сигнала
    let overallSignal = "neutral";
    let overallConfidence = avgConfidence;

    if (buyCount > sellCount && buyCount > neutralCount) {
      overallSignal = "buy";
      overallConfidence = Math.min(95, avgConfidence + 10);
    } else if (sellCount > buyCount && sellCount > neutralCount) {
      overallSignal = "sell";
      overallConfidence = Math.min(95, avgConfidence + 10);
    }

    // Расчет процентов
    const total = indicatorCount;
    const buyPercent = Math.round((buyCount / total) * 100);
    const sellPercent = Math.round((sellCount / total) * 100);
    const neutralPercent = Math.round((neutralCount / total) * 100);

    return {
      buyCount,
      sellCount,
      neutralCount,
      buyPercent,
      sellPercent,
      neutralPercent,
      avgConfidence,
      overallSignal,
      overallConfidence,
      totalIndicators: total,
      timestamp: new Date().toLocaleTimeString("ru-RU"),
    };
  }

  // Генерация торговых рекомендаций
  generateRecommendations(analysis) {
    const recommendations = [];
    const price = 1.08542; // Текущая цена

    // Основная рекомендация
    if (analysis.summary.overallSignal === "buy") {
      const entry = (price * 0.9995).toFixed(5);
      const stopLoss = (price * 0.9975).toFixed(5);
      const takeProfit = (price * 1.0025).toFixed(5);

      recommendations.push({
        type: "primary",
        action: "buy",
        confidence: analysis.summary.overallConfidence,
        message: `ПОКУПАТЬ ${this.currentPair}`,
        details: {
          entry: `${entry} (±5 пунктов)`,
          stopLoss: stopLoss,
          takeProfit: takeProfit,
          riskReward: "1:2",
          timeframe: this.currentTimeframe,
        },
        reasoning: `${analysis.summary.buyCount} из ${analysis.summary.totalIndicators} индикаторов указывают на покупку`,
      });
    } else if (analysis.summary.overallSignal === "sell") {
      const entry = (price * 1.0005).toFixed(5);
      const stopLoss = (price * 1.0025).toFixed(5);
      const takeProfit = (price * 0.9975).toFixed(5);

      recommendations.push({
        type: "primary",
        action: "sell",
        confidence: analysis.summary.overallConfidence,
        message: `ПРОДАВАТЬ ${this.currentPair}`,
        details: {
          entry: `${entry} (±5 пунктов)`,
          stopLoss: stopLoss,
          takeProfit: takeProfit,
          riskReward: "1:2",
          timeframe: this.currentTimeframe,
        },
        reasoning: `${analysis.summary.sellCount} из ${analysis.summary.totalIndicators} индикаторов указывают на продажу`,
      });
    } else {
      recommendations.push({
        type: "primary",
        action: "wait",
        confidence: analysis.summary.avgConfidence,
        message: `ЖДАТЬ сигнала`,
        details: {
          advice: "Торгуйте в диапазоне",
          range: `${(price * 0.999).toFixed(5)} - ${(price * 1.001).toFixed(
            5
          )}`,
          timeframe: this.currentTimeframe,
        },
        reasoning: "Индикаторы дают противоречивые сигналы",
      });
    }

    // Дополнительные рекомендации по конкретным индикаторам
    Object.values(analysis.indicators).forEach((ind) => {
      if (ind.confidence > 75) {
        recommendations.push({
          type: "secondary",
          indicator: ind.name,
          action: ind.signal,
          confidence: ind.confidence,
          message: `${
            ind.signal === "buy" ? "Покупать" : "Продавать"
          } по сигналу ${ind.name}`,
          reasoning: ind.message,
        });
      }
    });

    return recommendations;
  }

  // Получение истории сигналов
  getSignalsHistory(count = 5) {
    return this.signalsHistory.slice(0, count);
  }

  // Анализ по таймфрейму
  analyzeByTimeframe(timeframe) {
    this.currentTimeframe = timeframe;
    console.log(`Анализ для таймфрейма: ${timeframe}`);

    // В реальном приложении здесь будет анализ данных с конкретного таймфрейма
    return {
      timeframe: timeframe,
      analysis: `Анализ на ${timeframe} таймфрейме`,
      bestIndicators: this.getBestIndicatorsForTimeframe(timeframe),
    };
  }

  // Лучшие индикаторы для таймфрейма
  getBestIndicatorsForTimeframe(timeframe) {
    const timeframeIndicators = {
      "1M": ["RSI", "Stochastic", "Volume"],
      "5M": ["RSI", "MACD", "MA"],
      "15M": ["MA", "RSI", "MACD", "BB"],
      "1H": ["MA", "MACD", "BB", "Fibonacci"],
      "4H": ["MA", "MACD", "Ichimoku", "Fibonacci"],
      D: ["MA", "MACD", "Ichimoku", "Fibonacci", "ATR"],
      W: ["MA", "Fibonacci", "ATR"],
    };

    return timeframeIndicators[timeframe] || ["MA", "RSI", "MACD"];
  }

  // Полный отчет
  generateReport() {
    return {
      timestamp: new Date().toLocaleString("ru-RU"),
      pair: this.currentPair,
      timeframe: this.currentTimeframe,
      analysis: this.analysisResults,
      signalsHistory: this.getSignalsHistory(3),
      nextUpdate: new Date(Date.now() + 60000).toLocaleTimeString("ru-RU"),
    };
  }

  // Симуляция торгового сигнала
  simulateTradeSignal() {
    const actions = ["buy", "sell", "hold"];
    const action = actions[Math.floor(Math.random() * actions.length)];
    const confidence = Math.floor(Math.random() * 30) + 70; // 70-100%

    return {
      action: action,
      confidence: confidence,
      pair: this.currentPair,
      timeframe: this.currentTimeframe,
      timestamp: new Date().toLocaleTimeString("ru-RU"),
      message: `Сигнал на ${
        action === "buy"
          ? "покупку"
          : action === "sell"
          ? "продажу"
          : "ожидание"
      } с уверенностью ${confidence}%`,
    };
  }
}

// Создаем и экспортируем экземпляр советника
const forexAdvisor = new ForexAdvisor();

// Экспорт для использования в других файлах
if (typeof module !== "undefined" && module.exports) {
  module.exports = forexAdvisor;
} else {
  window.forexAdvisor = forexAdvisor;
}
