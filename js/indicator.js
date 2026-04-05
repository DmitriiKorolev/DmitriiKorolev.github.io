// indicator.js - Основная логика с реальными данными

document.addEventListener("DOMContentLoaded", function () {
  // Инициализация TradingView графика
  function initTradingView() {
    if (typeof TradingView === "undefined") {
      console.error("TradingView widget не загружен");
      return;
    }

    new TradingView.widget({
      container_id: "tradingview_chart",
      width: "100%",
      height: "600",
      symbol: "FX:EURUSD",
      interval: "15",
      timezone: "Etc/UTC",
      theme: "dark",
      style: "1",
      locale: "ru",
      toolbar_bg: "#f1f3f6",
      enable_publishing: false,
      allow_symbol_change: true,
      studies: [
        "MASimple@tv-basicstudies",
        "RSI@tv-basicstudies",
        "MACD@tv-basicstudies",
        "BB@tv-basicstudies",
        "StochasticRSI@tv-basicstudies",
      ],
      show_popup_button: true,
      popup_width: "1000",
      popup_height: "650",
      disabled_features: ["use_localstorage_for_settings"],
      enabled_features: ["study_templates"],
    });
  }

  // Обновление данных на странице
  function updatePageData(data) {
    const { indicators, price, timestamp } = data;

    // Обновляем цены
    document.getElementById("currentPrice").textContent =
      price.price.toFixed(5);
    document.getElementById("priceChange").textContent = `${
      price.changePercent > 0 ? "+" : ""
    }${price.changePercent}%`;
    document.getElementById("priceChange").className = `info-value ${
      price.changePercent > 0 ? "positive" : "negative"
    }`;

    // Обновляем время
    const time = new Date(timestamp).toLocaleTimeString("ru-RU", {
      hour12: false,
    });
    document.getElementById("updateTime").textContent = time;

    // Обновляем индикаторы
    if (indicators.MA) {
      updateIndicatorValue("ma20", indicators.MA.ma20.toFixed(5));
      updateIndicatorValue("ma50", indicators.MA.ma50.toFixed(5));
      updateIndicatorValue("ma200", indicators.MA.ma200.toFixed(5));
      updateSignalBadge(
        ".realtime-indicator-card:nth-child(1)",
        indicators.MA.signal
      );
    }

    if (indicators.RSI) {
      updateIndicatorValue("rsiValue", indicators.RSI.value.toFixed(1));
      updateSignalBadge(
        ".realtime-indicator-card:nth-child(2)",
        indicators.RSI.signal
      );
    }

    if (indicators.MACD) {
      updateIndicatorValue("macdLine", indicators.MACD.line.toFixed(4));
      updateIndicatorValue("macdSignal", indicators.MACD.signal.toFixed(4));
      updateIndicatorValue(
        "macdHist",
        `${
          indicators.MACD.histogram > 0 ? "+" : ""
        }${indicators.MACD.histogram.toFixed(4)}`
      );
      updateSignalBadge(
        ".realtime-indicator-card:nth-child(3)",
        indicators.MACD.signalType
      );
    }

    if (indicators.BB) {
      updateIndicatorValue("bbUpper", indicators.BB.upper.toFixed(5));
      updateIndicatorValue("bbMiddle", indicators.BB.middle.toFixed(5));
      updateIndicatorValue("bbLower", indicators.BB.lower.toFixed(5));
      updateSignalBadge(
        ".realtime-indicator-card:nth-child(4)",
        indicators.BB.signal
      );
    }

    if (indicators.Stochastic) {
      updateIndicatorValue("stochK", indicators.Stochastic.k.toFixed(1));
      updateIndicatorValue("stochD", indicators.Stochastic.d.toFixed(1));
      updateSignalBadge(
        ".realtime-indicator-card:nth-child(5)",
        indicators.Stochastic.signal
      );
    }

    if (indicators.ATR) {
      updateIndicatorValue("atrValue", indicators.ATR.value.toFixed(4));
    }

    // Обновляем сводный анализ
    updateSummaryAnalysis();
  }

  // Вспомогательная функция для обновления значений
  function updateIndicatorValue(elementId, value) {
    const element = document.getElementById(elementId);
    if (element) {
      const oldValue = element.textContent;
      element.textContent = value;

      // Анимация изменения
      if (oldValue !== value) {
        element.classList.add("value-updated");
        setTimeout(() => element.classList.remove("value-updated"), 500);
      }
    }
  }

  // Обновление сигнальных бейджей
  function updateSignalBadge(selector, signal) {
    const card = document.querySelector(selector);
    if (!card) return;

    const badge = card.querySelector(".signal-badge");
    if (!badge) return;

    // Обновляем классы
    badge.className = "signal-badge";
    badge.classList.add(signal);

    // Обновляем текст
    const icon = badge.querySelector("i");
    const text = badge.querySelector("span");

    if (signal === "buy") {
      icon.className = "fas fa-arrow-up";
      text.textContent = "БЫЧИЙ";
    } else if (signal === "sell") {
      icon.className = "fas fa-arrow-down";
      text.textContent = "МЕДВЕЖИЙ";
    } else {
      icon.className = "fas fa-pause";
      text.textContent = "НЕЙТРАЛЬНЫЙ";
    }
  }

  // Обновление сводного анализа
  function updateSummaryAnalysis() {
    const summary = window.forexData?.getSummaryAnalysis();
    if (!summary) return;

    // Обновляем счетчики
    document.querySelectorAll(".detail-value")[0].textContent =
      summary.signals.buy;
    document.querySelectorAll(".detail-value")[1].textContent =
      summary.signals.sell;
    document.querySelectorAll(".detail-value")[2].textContent =
      summary.signals.neutral;
    document.querySelectorAll(
      ".detail-value"
    )[3].textContent = `${summary.avgConfidence}%`;

    // Обновляем общий сигнал
    const scoreValue = document.querySelector(".score-value");
    if (scoreValue) {
      scoreValue.className = "score-value";
      scoreValue.classList.add(summary.overallSignal);
      scoreValue.textContent =
        summary.overallSignal === "buy"
          ? "БЫЧИЙ"
          : summary.overallSignal === "sell"
          ? "МЕДВЕЖИЙ"
          : "НЕЙТРАЛЬНЫЙ";
    }

    // Обновляем рекомендацию
    const recommendationContent = document.querySelector(
      ".recommendation-content"
    );
    if (recommendationContent) {
      let recommendation = "";
      if (summary.overallSignal === "buy") {
        recommendation = `
                    <p>Большинство индикаторов указывают на <strong>бычий тренд</strong> с уверенностью ${summary.avgConfidence}%.</p>
                    <p>Рекомендуется <strong>покупать</strong> на откатах к ближайшей поддержке.</p>
                    <p>Цель: +20-30 пунктов, Стоп-лосс: -15 пунктов</p>
                `;
      } else if (summary.overallSignal === "sell") {
        recommendation = `
                    <p>Большинство индикаторов указывают на <strong>медвежий тренд</strong> с уверенностью ${summary.avgConfidence}%.</p>
                    <p>Рекомендуется <strong>продавать</strong> на отскоках к сопротивлению.</p>
                    <p>Цель: -20-30 пунктов, Стоп-лосс: +15 пунктов</p>
                `;
      } else {
        recommendation = `
                    <p>Индикаторы дают <strong>противоречивые сигналы</strong>.</p>
                    <p>Рекомендуется <strong>ждать</strong> четкого сигнала или торговать в диапазоне.</p>
                    <p>Риски повышенные - рекомендуется уменьшить размер позиции.</p>
                `;
      }
      recommendationContent.innerHTML = recommendation;
    }
  }

  // Инициализация при загрузке
  async function initializeApp() {
    try {
      // Инициализируем TradingView график
      initTradingView();

      // Загружаем начальные данные
      const initialData = await window.forexData.fetchMarketData();
      const priceData = window.forexData.getCurrentPrice();

      updatePageData({
        indicators: initialData,
        price: priceData,
        timestamp: new Date().toISOString(),
      });

      // Запускаем обновление в реальном времени
      window.forexData.startLiveUpdates(updatePageData, 10000);

      // Обработчики событий
      setupEventListeners();
    } catch (error) {
      console.error("Ошибка инициализации:", error);
    }
  }

  // Настройка обработчиков событий
  function setupEventListeners() {
    // Кнопки таймфреймов
    document.querySelectorAll(".timeframe-btn").forEach((btn) => {
      btn.addEventListener("click", function () {
        const timeframe = this.dataset.timeframe;
        document
          .querySelectorAll(".timeframe-btn")
          .forEach((b) => b.classList.remove("active"));
        this.classList.add("active");

        // Здесь можно обновить таймфрейм на графике
        console.log("Изменен таймфрейм на:", timeframe);
      });
    });

    // Кнопки индикаторов
    document.querySelectorAll(".indicator-btn").forEach((btn) => {
      btn.addEventListener("click", function () {
        const indicator = this.dataset.indicator;
        alert(`Индикатор ${indicator} добавлен на график TradingView`);
      });
    });

    // Переключение темы
    const themeToggle = document.getElementById("themeToggle");
    if (themeToggle) {
      themeToggle.addEventListener("click", function () {
        document.body.classList.toggle("light-mode");
        const icon = this.querySelector("i");
        if (document.body.classList.contains("light-mode")) {
          icon.className = "fas fa-sun";
          // Переключение темы TradingView на светлую
        } else {
          icon.className = "fas fa-moon";
          // Переключение темы TradingView на темную
        }
      });
    }

    // Кнопки деталей индикаторов
    document.querySelectorAll(".details-btn").forEach((btn) => {
      btn.addEventListener("click", function () {
        const card = this.closest(".realtime-indicator-card");
        const title = card.querySelector("h3").textContent;
        showIndicatorDetails(title);
      });
    });
  }

  // Показать детали индикатора
  function showIndicatorDetails(indicatorName) {
    const modal = document.getElementById("indicatorModal");
    const modalTitle = document.getElementById("modalTitle");
    const modalBody = document.querySelector(".modal-indicator-content");

    if (!modal || !modalTitle || !modalBody) return;

    // Заполняем контент в зависимости от индикатора
    let content = "";

    switch (indicatorName) {
      case "Скользящие Среднии":
      case "ma":
        content = `
                    <div class="indicator-detail">
                        <h4>Детальный анализ Скользящих Средних</h4>
                        <p>Скользящие средние показывают среднее значение цены за определенный период.</p>
                        
                        <div class="detail-section">
                            <h5>Текущие значения:</h5>
                            <ul>
                                <li>MA(20): ${
                                  document.getElementById("ma20").textContent
                                }</li>
                                <li>MA(50): ${
                                  document.getElementById("ma50").textContent
                                }</li>
                                <li>MA(200): ${
                                  document.getElementById("ma200").textContent
                                }</li>
                            </ul>
                        </div>
                        
                        <div class="detail-section">
                            <h5>Интерпретация:</h5>
                            <p>Когда цена находится выше всех скользящих средних - это бычий сигнал.</p>
                            <p>Когда более короткая MA пересекает более длинную снизу вверх - "золотой крест".</p>
                        </div>
                    </div>
                `;
        break;

      case "RSI (Индекс Относительной Силы)":
      case "rsi":
        content = `
                    <div class="indicator-detail">
                        <h4>Детальный анализ RSI</h4>
                        <p>RSI измеряет скорость и изменение ценовых движений.</p>
                        
                        <div class="detail-section">
                            <h5>Текущее значение: ${
                              document.getElementById("rsiValue").textContent
                            }</h5>
                            <ul>
                                <li>Менее 30: Перепроданность (сигнал к покупке)</li>
                                <li>30-70: Нейтральная зона</li>
                                <li>Более 70: Перекупленность (сигнал к продаже)</li>
                            </ul>
                        </div>
                        
                        <div class="detail-section">
                            <h5>Дивергенции:</h5>
                            <p>Бычья дивергенция: цена делает новые минимумы, а RSI - нет.</p>
                            <p>Медвежья дивергенция: цена делает новые максимумы, а RSI - нет.</p>
                        </div>
                    </div>
                `;
        break;

      default:
        content = `<p>Детальная информация по индикатору "${indicatorName}"</p>`;
    }

    modalTitle.textContent = `Анализ: ${indicatorName}`;
    modalBody.innerHTML = content;
    modal.classList.add("active");

    // Закрытие модального окна
    document.getElementById("modalClose").onclick = function () {
      modal.classList.remove("active");
    };

    // Закрытие по клику вне окна
    modal.onclick = function (e) {
      if (e.target === modal) {
        modal.classList.remove("active");
      }
    };
  }

  // Запуск приложения
  if (typeof TradingView !== "undefined") {
    // Если TradingView загружен, инициализируем
    TradingView.onready(function () {
      initializeApp();
    });
  } else {
    // Если TradingView не загружен, пробуем инициализировать без него
    initializeApp();
  }
});
