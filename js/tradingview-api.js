// tradingview-api.js - Работа с реальными данными через API

class RealTimeForexData {
  constructor() {
    this.symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"];
    this.currentSymbol = "EURUSD";
    this.interval = "15m"; // 15 минут
    this.data = {};
    this.indicators = {};
    this.updateInterval = null;
    this.isLive = true;

    // Начальные значения для индикаторов
    this.initMockData();
  }

  initMockData() {
    // Инициализация начальных данных (в реальном приложении будут запросы к API)
    this.indicators = {
      MA: {
        ma20: 1.0851,
        ma50: 1.0848,
        ma200: 1.0835,
        signal: "buy",
        confidence: 85,
      },
      RSI: {
        value: 54.2,
        signal: "neutral",
        confidence: 65,
      },
      MACD: {
        line: 0.0012,
        signal: 0.0008,
        histogram: 0.0004,
        signalType: "buy",
        confidence: 80,
      },
      BB: {
        upper: 1.0868,
        middle: 1.0851,
        lower: 1.0834,
        width: 0.0034,
        signal: "sell",
        confidence: 70,
      },
      Stochastic: {
        k: 68.4,
        d: 62.1,
        signal: "buy",
        confidence: 75,
      },
      ATR: {
        value: 0.0012,
        signal: "normal",
        confidence: 90,
      },
    };
  }

  // Симуляция получения реальных данных
  async fetchMarketData() {
    try {
      // В реальном приложении здесь будет запрос к API
      // Например: const response = await fetch(`https://api.example.com/forex/${this.currentSymbol}`);

      // Сейчас симулируем данные
      return this.generateSimulatedData();
    } catch (error) {
      console.error("Ошибка получения данных:", error);
      return null;
    }
  }

  generateSimulatedData() {
    // Генерация реалистичных изменений данных
    const volatility = 0.0005; // Волатильность EUR/USD

    Object.keys(this.indicators).forEach((indicator) => {
      const data = this.indicators[indicator];

      switch (indicator) {
        case "MA":
          data.ma20 += (Math.random() - 0.5) * volatility;
          data.ma50 += (Math.random() - 0.5) * volatility * 0.8;
          data.ma200 += (Math.random() - 0.5) * volatility * 0.5;
          data.ma20 = parseFloat(data.ma20.toFixed(5));
          data.ma50 = parseFloat(data.ma50.toFixed(5));
          data.ma200 = parseFloat(data.ma200.toFixed(5));

          // Обновляем сигнал на основе данных
          const price = 1.08542 + (Math.random() - 0.5) * volatility;
          if (price > data.ma20 && data.ma20 > data.ma50) {
            data.signal = "buy";
            data.confidence = 80 + Math.random() * 15;
          } else if (price < data.ma20 && data.ma20 < data.ma50) {
            data.signal = "sell";
            data.confidence = 70 + Math.random() * 20;
          } else {
            data.signal = "neutral";
            data.confidence = 50 + Math.random() * 20;
          }
          break;

        case "RSI":
          data.value += (Math.random() - 0.5) * 2;
          data.value = Math.max(0, Math.min(100, data.value));
          data.value = parseFloat(data.value.toFixed(1));

          if (data.value > 70) {
            data.signal = "sell";
            data.confidence = 75 + Math.random() * 15;
          } else if (data.value < 30) {
            data.signal = "buy";
            data.confidence = 75 + Math.random() * 15;
          } else {
            data.signal = "neutral";
            data.confidence = 60 + Math.random() * 20;
          }
          break;

        case "MACD":
          data.line += (Math.random() - 0.5) * 0.0001;
          data.signal += (Math.random() - 0.5) * 0.00008;
          data.histogram = data.line - data.signal;

          data.line = parseFloat(data.line.toFixed(4));
          data.signal = parseFloat(data.signal.toFixed(4));
          data.histogram = parseFloat(data.histogram.toFixed(4));

          if (data.histogram > 0 && data.line > data.signal) {
            data.signalType = "buy";
            data.confidence = 75 + Math.random() * 15;
          } else if (data.histogram < 0 && data.line < data.signal) {
            data.signalType = "sell";
            data.confidence = 75 + Math.random() * 15;
          } else {
            data.signalType = "neutral";
            data.confidence = 60 + Math.random() * 15;
          }
          break;

        case "BB":
          data.upper += (Math.random() - 0.5) * volatility * 0.3;
          data.middle += (Math.random() - 0.5) * volatility * 0.2;
          data.lower += (Math.random() - 0.5) * volatility * 0.3;
          data.width = data.upper - data.lower;

          data.upper = parseFloat(data.upper.toFixed(5));
          data.middle = parseFloat(data.middle.toFixed(5));
          data.lower = parseFloat(data.lower.toFixed(5));
          data.width = parseFloat(data.width.toFixed(5));
          break;

        case "Stochastic":
          data.k += (Math.random() - 0.5) * 3;
          data.d += (Math.random() - 0.5) * 2;
          data.k = Math.max(0, Math.min(100, data.k));
          data.d = Math.max(0, Math.min(100, data.d));

          data.k = parseFloat(data.k.toFixed(1));
          data.d = parseFloat(data.d.toFixed(1));

          if (data.k > 80 || data.d > 80) {
            data.signal = "sell";
            data.confidence = 70 + Math.random() * 20;
          } else if (data.k < 20 || data.d < 20) {
            data.signal = "buy";
            data.confidence = 70 + Math.random() * 20;
          } else if (data.k > data.d && data.k - data.d > 5) {
            data.signal = "buy";
            data.confidence = 65 + Math.random() * 15;
          } else if (data.k < data.d && data.d - data.k > 5) {
            data.signal = "sell";
            data.confidence = 65 + Math.random() * 15;
          } else {
            data.signal = "neutral";
            data.confidence = 50 + Math.random() * 20;
          }
          break;

        case "ATR":
          data.value += (Math.random() - 0.5) * 0.0001;
          data.value = Math.max(0.0005, data.value);
          data.value = parseFloat(data.value.toFixed(4));

          if (data.value > 0.0015) data.signal = "high";
          else if (data.value < 0.0008) data.signal = "low";
          else data.signal = "normal";
          break;
      }
    });

    return this.indicators;
  }

  // Получение текущей цены
  getCurrentPrice() {
    // В реальном приложении - запрос к API
    const basePrice = 1.08542;
    const change = (Math.random() - 0.5) * 0.001;
    return {
      price: basePrice + change,
      change: change,
      changePercent: ((change / basePrice) * 100).toFixed(2),
    };
  }

  // Старт обновления данных в реальном времени
  startLiveUpdates(callback, interval = 10000) {
    this.isLive = true;
    this.updateInterval = setInterval(async () => {
      const data = await this.fetchMarketData();
      const priceData = this.getCurrentPrice();

      if (callback) {
        callback({
          indicators: data,
          price: priceData,
          timestamp: new Date().toISOString(),
        });
      }
    }, interval);
  }

  // Остановка обновлений
  stopLiveUpdates() {
    this.isLive = false;
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
    }
  }

  // Смена торговой пары
  changeSymbol(symbol) {
    this.currentSymbol = symbol;
    // Сброс данных для новой пары
    this.initMockData();
    return this.fetchMarketData();
  }

  // Получение сводного анализа
  getSummaryAnalysis() {
    const signals = {
      buy: 0,
      sell: 0,
      neutral: 0,
    };

    let totalConfidence = 0;
    let count = 0;

    Object.values(this.indicators).forEach((indicator) => {
      if (indicator.signal || indicator.signalType) {
        const signal = indicator.signal || indicator.signalType;
        signals[signal]++;
        if (indicator.confidence) {
          totalConfidence += indicator.confidence;
          count++;
        }
      }
    });

    const avgConfidence = count > 0 ? Math.round(totalConfidence / count) : 0;

    // Определение общего сигнала
    let overallSignal = "neutral";
    if (signals.buy > signals.sell && signals.buy > signals.neutral) {
      overallSignal = "buy";
    } else if (signals.sell > signals.buy && signals.sell > signals.neutral) {
      overallSignal = "sell";
    }

    return {
      signals,
      overallSignal,
      avgConfidence,
      totalIndicators: Object.keys(this.indicators).length,
    };
  }
}

// Инициализация и экспорт
const forexData = new RealTimeForexData();

// Экспорт для использования в других файлах
if (typeof module !== "undefined" && module.exports) {
  module.exports = forexData;
} else {
  window.forexData = forexData;
}
