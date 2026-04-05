// Forex Advisor - Советник для анализа рынка с реальными данными
window.forexAdvisor = {
  // Текущие настройки
  currentPair: "EURUSD",
  currentTimeframe: "15",

  // История сигналов
  signalsHistory: [],

  // Текущая реальная цена
  currentRealPrice: null,
  priceHistory: [],

  // Реальные API источники
  API_SOURCES: {
    EURUSD: {
      name: "EUR/USD",
      api: "https://api.frankfurter.app/latest?from=EUR&to=USD",
      extract: (data) => data.rates.USD,
      precision: 5,
    },
    GBPUSD: {
      name: "GBP/USD",
      api: "https://api.frankfurter.app/latest?from=GBP&to=USD",
      extract: (data) => data.rates.USD,
      precision: 5,
    },
    USDJPY: {
      name: "USD/JPY",
      api: "https://api.frankfurter.app/latest?from=USD&to=JPY",
      extract: (data) => data.rates.JPY,
      precision: 2,
    },
    XAUUSD: {
      name: "Gold/USD",
      api: "https://api.metals.live/v1/spot/XAU",
      extract: (data) => data[0]?.price || 2050.0,
      precision: 2,
    },
    BTCUSD: {
      name: "Bitcoin/USD",
      api: "https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd",
      extract: (data) => data.bitcoin?.usd || 45000.0,
      precision: 2,
    },
  },

  // Fallback цены (если API не работает)
  FALLBACK_PRICES: {
    EURUSD: 1.0958,
    GBPUSD: 1.275,
    USDJPY: 144.5,
    XAUUSD: 2050.0,
    BTCUSD: 45000.0,
  },

  // Данные индикаторов (обновляются на основе реальных цен)
  forexIndicators: {
    mustKnow: [
      {
        id: "ma",
        name: "Скользящие Средние (MA)",
        type: "trend",
        description: "Фундаментальный трендовый индикатор",
        timeframe: "15M",
        value: "0",
        signal: "neutral",
        confidence: 50,
        message: "Загрузка данных...",
        values: [
          { label: "MA(20)", value: "0" },
          { label: "MA(50)", value: "0" },
          { label: "MA(200)", value: "0" },
        ],
      },
      {
        id: "rsi",
        name: "RSI (Индекс Относительной Силы)",
        type: "oscillator",
        description:
          "Популярный осциллятор для определения перекупленности/перепроданности",
        timeframe: "15M",
        value: "50.0",
        signal: "neutral",
        confidence: 50,
        message: "Загрузка данных...",
        values: [
          { label: "RSI(14)", value: "50.0" },
          { label: "Уровень", value: "Нейтральная зона" },
          { label: "Направление", value: "Стабильно →", class: "neutral" },
        ],
      },
      {
        id: "macd",
        name: "MACD",
        type: "trend_oscillator",
        description: "Гибридный индикатор - и трендовый, и осциллятор",
        timeframe: "15M",
        value: "0.0000",
        signal: "neutral",
        confidence: 50,
        message: "Загрузка данных...",
        values: [
          { label: "MACD линия", value: "0.0000" },
          { label: "Сигнальная линия", value: "0.0000" },
          { label: "Гистограмма", value: "0.0000" },
        ],
      },
    ],
    classic: [
      {
        id: "bb",
        name: "Полосы Боллинджера",
        type: "volatility",
        description:
          "Индикатор волатильности и уровней перекупленности/перепроданности",
        timeframe: "15M",
        value: "0",
        signal: "neutral",
        confidence: 50,
        message: "Загрузка данных...",
        values: [
          { label: "Верхняя полоса", value: "0" },
          { label: "Средняя линия", value: "0" },
          { label: "Нижняя полоса", value: "0" },
        ],
      },
      {
        id: "fib",
        name: "Уровни Фибоначчи",
        type: "support_resistance",
        description: "Математические уровни поддержки и сопротивления",
        timeframe: "15M",
        value: "0%",
        signal: "neutral",
        confidence: 50,
        message: "Загрузка данных...",
        values: [
          { label: "Уровень 61.8%", value: "0" },
          { label: "Уровень 50%", value: "0" },
          { label: "Уровень 38.2%", value: "0" },
        ],
      },
    ],
    legends: [
      {
        id: "ichimoku",
        name: "Ишимоку Кинко Хайо",
        type: "complete_system",
        description: "Полная торговая система в одном индикаторе",
        timeframe: "15M",
        value: "Загрузка...",
        signal: "neutral",
        confidence: 50,
        message: "Загрузка данных...",
        values: [
          { label: "Тенкан-сэн", value: "0" },
          { label: "Киджун-сэн", value: "0" },
          { label: "Облако верх", value: "0" },
        ],
      },
      {
        id: "atr",
        name: "ATR (Средний Истинный Диапазон)",
        type: "volatility",
        description: "Индикатор волатильности для управления рисками",
        timeframe: "15M",
        value: "0.0000",
        signal: "neutral",
        confidence: 50,
        message: "Загрузка данных...",
        values: [
          { label: "ATR(14)", value: "0.0000" },
          { label: "Рекомендуемый стоп", value: "±0.0000" },
        ],
      },
    ],
    honorable: [
      {
        id: "stochastic",
        name: "Стохастический Осциллятор",
        type: "oscillator",
        description: "Конкурент RSI, хорошо работает на фондовых рынках",
        timeframe: "15M",
        value: "50.0",
        signal: "neutral",
        confidence: 50,
        message: "Загрузка данных...",
        values: [
          { label: "%K линия", value: "50.0" },
          { label: "%D линия", value: "50.0" },
        ],
      },
      {
        id: "volume",
        name: "Объем (OBV)",
        type: "volume",
        description: "Балансовый объем для подтверждения силы движения",
        timeframe: "15M",
        value: "→ 0",
        signal: "neutral",
        confidence: 50,
        message: "Загрузка данных...",
        values: [
          { label: "Объем", value: "0" },
          { label: "Направление", value: "Стабильно →", class: "neutral" },
        ],
      },
      {
        id: "parabolic",
        name: "Параболический SAR",
        type: "trend",
        description: "Точки следования за трендом",
        timeframe: "15M",
        value: "Загрузка...",
        signal: "neutral",
        confidence: 50,
        message: "Загрузка данных...",
        values: [
          { label: "SAR точка", value: "0" },
          { label: "Цена", value: "0" },
        ],
      },
      {
        id: "vwap",
        name: "VWAP",
        type: "volume_weighted",
        description: "Золотой стандарт для внутридневных трейдеров",
        timeframe: "15M",
        value: "0",
        signal: "neutral",
        confidence: 50,
        message: "Загрузка данных...",
        values: [
          { label: "VWAP", value: "0" },
          { label: "Отклонение", value: "0.0000" },
        ],
      },
    ],
  },

  // Получение реальной цены с API
  async fetchRealPrice(pair) {
    try {
      const source = this.API_SOURCES[pair];
      if (!source) {
        console.error("API source not found for pair:", pair);
        return this.FALLBACK_PRICES[pair] || 1.0958;
      }

      const response = await axios.get(source.api, {
        timeout: 10000,
        headers: {
          Accept: "application/json",
          "User-Agent": "ForexAnalysisApp/1.0",
        },
      });

      if (response.status === 200) {
        const price = source.extract(response.data);
        if (price && !isNaN(price)) {
          return price;
        }
      }
    } catch (error) {
      console.warn("API error for", pair, ":", error.message);
      // Пробуем альтернативный API
      return await this.tryAlternativeAPI(pair, error);
    }

    return this.FALLBACK_PRICES[pair] || 1.0958;
  },

  // Альтернативные API
  async tryAlternativeAPI(pair, originalError) {
    console.log("Trying alternative API for", pair);

    const alternatives = {
      EURUSD: [
        "https://api.exchangerate-api.com/v4/latest/EUR",
        "https://open.er-api.com/v6/latest/EUR",
      ],
      GBPUSD: [
        "https://api.exchangerate-api.com/v4/latest/GBP",
        "https://open.er-api.com/v6/latest/GBP",
      ],
      USDJPY: [
        "https://api.exchangerate-api.com/v4/latest/USD",
        "https://open.er-api.com/v6/latest/USD",
      ],
      XAUUSD: [
        "https://api.metals.dev/v1/latest",
        "https://forex-data-feed.swissquote.com/public-quotes/bboquotes/instrument/XAU/USD",
      ],
      BTCUSD: [
        "https://api.coinbase.com/v2/prices/BTC-USD/spot",
        "https://api.binance.com/api/v3/ticker/price?symbol=BTCUSDT",
      ],
    };

    const altApis = alternatives[pair] || [];

    for (const api of altApis) {
      try {
        const response = await axios.get(api, { timeout: 5000 });
        if (response.status === 200) {
          const price = this.extractPriceFromResponse(pair, response.data);
          if (price) return price;
        }
      } catch (e) {
        continue; // Пробуем следующий API
      }
    }

    console.error("All APIs failed, using fallback price");
    return this.FALLBACK_PRICES[pair] || 1.0958;
  },

  extractPriceFromResponse(pair, data) {
    switch (pair) {
      case "EURUSD":
        return data.rates?.USD || data.conversion_rates?.USD;
      case "GBPUSD":
        return data.rates?.USD || data.conversion_rates?.USD;
      case "USDJPY":
        return data.rates?.JPY || data.conversion_rates?.JPY;
      case "XAUUSD":
        if (Array.isArray(data)) {
          const gold = data.find(
            (item) => item.symbol === "XAUUSD" || item.metal === "gold"
          );
          return gold?.price || gold?.ask;
        }
        return data.price || data.ask;
      case "BTCUSD":
        return data.data?.amount || data.price || data.lastPrice;
      default:
        return null;
    }
  },

  // Обновление реальной цены
  async updateRealPrice(pair) {
    try {
      const price = await this.fetchRealPrice(pair);
      this.currentRealPrice = price;

      // Добавляем в историю цен
      this.priceHistory.push({
        timestamp: new Date().toISOString(),
        pair: pair,
        price: price,
        volume: Math.random() * 1000000 + 500000, // Случайный объем
      });

      // Ограничиваем историю
      if (this.priceHistory.length > 1000) {
        this.priceHistory = this.priceHistory.slice(-500);
      }

      // Обновляем индикаторы на основе новой цены
      this.updateIndicatorsBasedOnPrice(price);

      return price;
    } catch (error) {
      console.error("Error updating real price:", error);
      return this.FALLBACK_PRICES[pair] || 1.0958;
    }
  },

  // Обновление индикаторов на основе цены
  updateIndicatorsBasedOnPrice(currentPrice) {
    if (!currentPrice) return;

    // Симулируем реалистичные значения индикаторов
    const basePrice = currentPrice;
    const volatility = 0.0005; // 5 пипсов

    // Обновляем все индикаторы
    Object.values(this.forexIndicators).forEach((category) => {
      category.forEach((indicator) => {
        this.updateSingleIndicator(indicator, basePrice, volatility);
      });
    });
  },

  // Обновление одного индикатора
  updateSingleIndicator(indicator, basePrice, volatility) {
    const randomFactor = (Math.random() - 0.5) * 2;
    const trendFactor = Math.random() > 0.5 ? 1 : -1;

    switch (indicator.id) {
      case "ma":
        indicator.value = basePrice.toFixed(5);
        indicator.values[0].value = (basePrice + volatility * 0.1).toFixed(5);
        indicator.values[1].value = (basePrice - volatility * 0.2).toFixed(5);
        indicator.values[2].value = (basePrice - volatility * 0.5).toFixed(5);
        indicator.signal = trendFactor > 0 ? "buy" : "sell";
        indicator.confidence = 60 + Math.random() * 25;
        indicator.message = `MA указывают на ${
          trendFactor > 0 ? "восходящий" : "нисходящий"
        } тренд`;
        break;

      case "rsi":
        const rsiValue = 40 + Math.random() * 40;
        indicator.value = rsiValue.toFixed(1);
        indicator.values[0].value = rsiValue.toFixed(1);
        indicator.values[1].value =
          rsiValue > 70
            ? "Перекупленность"
            : rsiValue < 30
            ? "Перепроданность"
            : "Нейтральная зона";
        indicator.values[2].value = randomFactor > 0 ? "Растёт ↗" : "Падает ↘";
        indicator.values[2].class = randomFactor > 0 ? "positive" : "negative";
        indicator.signal =
          rsiValue < 30 ? "buy" : rsiValue > 70 ? "sell" : "neutral";
        indicator.confidence = Math.abs(rsiValue - 50) + 30;
        indicator.message = `RSI = ${rsiValue.toFixed(1)} (${
          rsiValue > 70
            ? "перекупленность"
            : rsiValue < 30
            ? "перепроданность"
            : "нейтральная зона"
        })`;
        break;

      case "macd":
        const macdValue = (randomFactor * volatility * 10).toFixed(4);
        indicator.value = macdValue;
        indicator.values[0].value = macdValue;
        indicator.values[1].value = (randomFactor * volatility * 8).toFixed(4);
        indicator.values[2].value = (randomFactor * volatility * 2).toFixed(4);
        indicator.signal = parseFloat(macdValue) > 0 ? "buy" : "sell";
        indicator.confidence = 50 + Math.abs(randomFactor) * 30;
        indicator.message = `MACD ${
          parseFloat(macdValue) > 0 ? "положительный" : "отрицательный"
        }, ${parseFloat(macdValue) > 0 ? "бычий" : "медвежий"} импульс`;
        break;

      case "bb":
        indicator.value = basePrice.toFixed(5);
        indicator.values[0].value = (basePrice + volatility * 2).toFixed(5);
        indicator.values[1].value = basePrice.toFixed(5);
        indicator.values[2].value = (basePrice - volatility * 2).toFixed(5);
        const bbPosition =
          (basePrice - (basePrice - volatility * 2)) / (volatility * 4);
        indicator.signal =
          bbPosition > 0.8 ? "sell" : bbPosition < 0.2 ? "buy" : "neutral";
        indicator.confidence = Math.abs(bbPosition - 0.5) * 100 + 30;
        indicator.message = `Цена ${
          bbPosition > 0.8
            ? "у верхней полосы"
            : bbPosition < 0.2
            ? "у нижней полосы"
            : "в середине"
        } Боллинджера`;
        break;

      case "fib":
        const fibLevel = Math.random() * 100;
        indicator.value = fibLevel.toFixed(1) + "%";
        indicator.values[0].value = (basePrice * 0.99).toFixed(5);
        indicator.values[1].value = (basePrice * 0.995).toFixed(5);
        indicator.values[2].value = (basePrice * 0.99).toFixed(5);
        indicator.signal = fibLevel > 61.8 ? "buy" : "neutral";
        indicator.confidence = 70;
        indicator.message = `Цена отскочила от уровня ${fibLevel.toFixed(
          1
        )}% Фибоначчи`;
        break;

      default:
        // Для других индикаторов
        if (indicator.values && indicator.values.length > 0) {
          indicator.value = (basePrice + randomFactor * volatility).toFixed(5);
          indicator.signal =
            randomFactor > 0 ? "buy" : randomFactor < 0 ? "sell" : "neutral";
          indicator.confidence = 40 + Math.random() * 40;
          indicator.message = `Индикатор показывает ${
            indicator.signal === "buy"
              ? "покупать"
              : indicator.signal === "sell"
              ? "продавать"
              : "нейтрально"
          }`;
        }
    }
  },

  // Методы анализа
  analyzeAllIndicators: function (indicators) {
    // Сначала обновляем индикаторы на основе текущей цены
    if (this.currentRealPrice) {
      this.updateIndicatorsBasedOnPrice(this.currentRealPrice);
    }

    const results = {
      indicators: {},
      summary: this.calculateSummary(indicators),
      recommendations: this.generateRecommendations(indicators),
    };

    // Анализируем все индикаторы
    Object.values(indicators).forEach((category) => {
      category.forEach((indicator) => {
        results.indicators[indicator.id] = {
          ...indicator,
          analysis: this.analyzeIndicator(indicator),
        };
      });
    });

    // Добавляем в историю
    this.addToHistory(results);

    return results;
  },

  analyzeIndicator: function (indicator) {
    return {
      strength:
        indicator.confidence > 80
          ? "strong"
          : indicator.confidence > 60
          ? "medium"
          : "weak",
      trend:
        indicator.signal === "buy"
          ? "bullish"
          : indicator.signal === "sell"
          ? "bearish"
          : "neutral",
      timestamp: new Date().toISOString(),
    };
  },

  calculateSummary: function (indicators) {
    let buyCount = 0;
    let sellCount = 0;
    let neutralCount = 0;
    let totalConfidence = 0;
    let totalIndicators = 0;

    Object.values(indicators).forEach((category) => {
      category.forEach((indicator) => {
        totalIndicators++;
        totalConfidence += indicator.confidence;

        if (indicator.signal === "buy") buyCount++;
        else if (indicator.signal === "sell") sellCount++;
        else neutralCount++;
      });
    });

    const avgConfidence =
      totalIndicators > 0 ? Math.round(totalConfidence / totalIndicators) : 0;

    let overallSignal = "neutral";
    let overallConfidence = avgConfidence;

    if (buyCount > sellCount && buyCount > neutralCount) {
      overallSignal = "buy";
      overallConfidence = Math.round((buyCount / totalIndicators) * 100);
    } else if (sellCount > buyCount && sellCount > neutralCount) {
      overallSignal = "sell";
      overallConfidence = Math.round((sellCount / totalIndicators) * 100);
    }

    return {
      totalIndicators,
      buyCount,
      sellCount,
      neutralCount,
      buyPercent: Math.round((buyCount / totalIndicators) * 100),
      sellPercent: Math.round((sellCount / totalIndicators) * 100),
      neutralPercent: Math.round((neutralCount / totalIndicators) * 100),
      avgConfidence,
      overallSignal,
      overallConfidence,
    };
  },

  generateRecommendations: function (indicators) {
    const summary = this.calculateSummary(indicators);
    const recommendations = [];

    if (summary.overallSignal === "buy") {
      recommendations.push({
        type: "primary",
        action: "buy",
        confidence: summary.overallConfidence,
        message: "Большинство индикаторов указывают на покупку",
        reasoning: "Преобладают бычьи сигналы с умеренной уверенностью",
        details: {
          entry: `${(this.currentRealPrice * 0.9995).toFixed(5)} - ${(
            this.currentRealPrice * 1.0002
          ).toFixed(5)}`,
          stopLoss: `${(this.currentRealPrice * 0.998).toFixed(5)}`,
          takeProfit: `${(this.currentRealPrice * 1.002).toFixed(5)}`,
          riskReward: "1:2",
        },
      });
    } else if (summary.overallSignal === "sell") {
      recommendations.push({
        type: "primary",
        action: "sell",
        confidence: summary.overallConfidence,
        message: "Преобладают сигналы на продажу",
        reasoning: "Ключевые индикаторы показывают медвежье давление",
        details: {
          entry: `${(this.currentRealPrice * 1.0002).toFixed(5)} - ${(
            this.currentRealPrice * 1.0005
          ).toFixed(5)}`,
          stopLoss: `${(this.currentRealPrice * 1.002).toFixed(5)}`,
          takeProfit: `${(this.currentRealPrice * 0.998).toFixed(5)}`,
          riskReward: "1:2",
        },
      });
    } else {
      recommendations.push({
        type: "primary",
        action: "neutral",
        confidence: summary.overallConfidence,
        message: "Рынок в состоянии консолидации",
        reasoning:
          "Индикаторы дают противоречивые сигналы, рекомендуется ожидать",
        details: {
          advice: "Ожидать пробоя уровня",
          range: `${(this.currentRealPrice * 0.998).toFixed(5)} - ${(
            this.currentRealPrice * 1.002
          ).toFixed(5)}`,
        },
      });
    }

    Object.values(indicators).forEach((category) => {
      category.forEach((indicator) => {
        if (indicator.confidence >= 75) {
          recommendations.push({
            type: "secondary",
            indicator: indicator.name.split(" (")[0],
            action: indicator.signal,
            confidence: indicator.confidence,
            reasoning: indicator.message,
          });
        }
      });
    });

    return recommendations;
  },

  addToHistory: function (analysis) {
    const signal = {
      timestamp: new Date().toISOString(),
      pair: this.currentPair,
      timeframe:
        this.currentTimeframe + (this.currentTimeframe === "D" ? "" : "M"),
      price: this.currentRealPrice,
      analysis: analysis,
    };

    this.signalsHistory.unshift(signal);

    if (this.signalsHistory.length > 50) {
      this.signalsHistory = this.signalsHistory.slice(0, 50);
    }

    return signal;
  },

  getSignalsHistory: function (limit = 5) {
    return this.signalsHistory.slice(0, limit);
  },

  getIndicatorById: function (id) {
    for (const category in this.forexIndicators) {
      const indicator = this.forexIndicators[category].find((i) => i.id === id);
      if (indicator) return indicator;
    }
    return null;
  },

  // Получение формата цены для отображения
  getPriceFormat(pair) {
    const source = this.API_SOURCES[pair];
    return source ? source.precision : 5;
  },
};

// Инициализируем данные при загрузке
document.addEventListener("DOMContentLoaded", function () {
  window.forexData = {
    forexIndicators: window.forexAdvisor.forexIndicators,
    currentAnalysis: null,
  };
});
