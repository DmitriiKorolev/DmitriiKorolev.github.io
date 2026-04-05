// ===== FOREX MASTER PRO - ИСПРАВЛЕННАЯ ВЕРСИЯ =====
console.log("🚀 Forex Master Pro v2.1.0 запускается...");

// Глобальные переменные
let tvWidget = null;
let currentSymbol = "EURUSD";
let currentInterval = "D";
let currentChartType = "candles";
let activeIndicators = [];
let favorites = JSON.parse(localStorage.getItem("forexFavorites")) || [
  "EURUSD",
  "GBPUSD",
];
let settings = JSON.parse(localStorage.getItem("forexSettings")) || {
  theme: "light",
  priceAlerts: true,
  soundEffects: true,
  autoRefresh: true,
};

// Флаг для предотвращения множественной инициализации
let isChartLoading = false;

// Карта индикаторов TradingView
const indicatorMap = {
  sma: "MASimple@tv-basicstudies",
  ema: "MAExp@tv-basicstudies",
  macd: "MACD@tv-basicstudies",
  rsi: "RSI@tv-basicstudies",
  bollinger: "BB@tv-basicstudies",
  stochastic: "Stochastic@tv-basicstudies",
  parabolic: "ParabolicSAR@tv-basicstudies",
  fibonacci: "FibonacciRetracements@tv-basicstudies",
};

// Обратная карта для отображения
const indicatorNames = {
  "MASimple@tv-basicstudies": "SMA",
  "MAExp@tv-basicstudies": "EMA",
  "MACD@tv-basicstudies": "MACD",
  "RSI@tv-basicstudies": "RSI",
  "BB@tv-basicstudies": "Боллинджер",
  "Stochastic@tv-basicstudies": "Стохастик",
  "ParabolicSAR@tv-basicstudies": "Параболик",
  "FibonacciRetracements@tv-basicstudies": "Фибоначчи",
};

// Данные валютных пар
const forexPairs = [
  {
    symbol: "EURUSD",
    name: "EUR/USD",
    price: 1.0854,
    change: 0.0021,
    changePercent: 0.19,
    type: "major",
    volume: "1.2M",
  },
  {
    symbol: "GBPUSD",
    name: "GBP/USD",
    price: 1.265,
    change: -0.0015,
    changePercent: -0.12,
    type: "major",
    volume: "0.9M",
  },
  {
    symbol: "USDJPY",
    name: "USD/JPY",
    price: 148.25,
    change: 0.35,
    changePercent: 0.24,
    type: "major",
    volume: "1.5M",
  },
  {
    symbol: "USDCHF",
    name: "USD/CHF",
    price: 0.8835,
    change: 0.0005,
    changePercent: 0.06,
    type: "major",
    volume: "0.7M",
  },
  {
    symbol: "USDCAD",
    name: "USD/CAD",
    price: 1.35,
    change: 0.0006,
    changePercent: 0.07,
    type: "major",
    volume: "0.8M",
  },
  {
    symbol: "AUDUSD",
    name: "AUD/USD",
    price: 0.652,
    change: -0.002,
    changePercent: -0.31,
    type: "major",
    volume: "0.6M",
  },
  {
    symbol: "NZDUSD",
    name: "NZD/USD",
    price: 0.6015,
    change: -0.001,
    changePercent: -0.17,
    type: "minor",
    volume: "0.3M",
  },
  {
    symbol: "EURGBP",
    name: "EUR/GBP",
    price: 0.857,
    change: 0.0008,
    changePercent: 0.09,
    type: "minor",
    volume: "0.4M",
  },
  {
    symbol: "EURJPY",
    name: "EUR/JPY",
    price: 160.5,
    change: 0.45,
    changePercent: 0.28,
    type: "minor",
    volume: "0.5M",
  },
  {
    symbol: "GBPJPY",
    name: "GBP/JPY",
    price: 187.6,
    change: -0.25,
    changePercent: -0.13,
    type: "minor",
    volume: "0.4M",
  },
  {
    symbol: "EURCHF",
    name: "EUR/CHF",
    price: 0.958,
    change: 0.001,
    changePercent: 0.1,
    type: "minor",
    volume: "0.3M",
  },
  {
    symbol: "AUDJPY",
    name: "AUD/JPY",
    price: 96.75,
    change: -0.15,
    changePercent: -0.15,
    type: "minor",
    volume: "0.2M",
  },
  {
    symbol: "USDSGD",
    name: "USD/SGD",
    price: 1.348,
    change: 0.0008,
    changePercent: 0.06,
    type: "exotic",
    volume: "0.1M",
  },
  {
    symbol: "USDHKD",
    name: "USD/HKD",
    price: 7.82,
    change: -0.001,
    changePercent: -0.01,
    type: "exotic",
    volume: "0.1M",
  },
  {
    symbol: "USDZAR",
    name: "USD/ZAR",
    price: 18.65,
    change: 0.15,
    changePercent: 0.81,
    type: "exotic",
    volume: "0.05M",
  },
];

// Основная функция инициализации
async function initForexApp() {
  console.log("📊 Инициализация Forex Master Pro...");

  // Применяем настройки
  applySettings();

  // Инициализируем компоненты
  initComponents();

  // Запускаем график
  await initTradingView();

  // Запускаем обновления
  startUpdates();

  // Показываем уведомление о загрузке
  showNotification("Платформа успешно загружена!", "success");

  console.log("✅ Forex Master Pro инициализирован");
}

// Инициализация компонентов
function initComponents() {
  console.log("🔄 Инициализация компонентов...");

  // Время и дата
  updateDateTime();
  setInterval(updateDateTime, 1000);

  // Список пар
  renderPairsList();

  // Избранное
  renderFavorites();

  // Обновляем отображение индикаторов
  updateActiveIndicatorsDisplay();

  // Инициализация тикера
  initTickerTape();

  // Настройка обработчиков событий - ВАЖНО! Добавьте эту строку!
  setupEventListeners();

  // Симуляция пинга
  updatePing();
  setInterval(updatePing, 5000);

  console.log("✅ Компоненты инициализированы");
}

// Инициализация TradingView
async function initTradingView() {
  if (isChartLoading) return;
  isChartLoading = true;

  console.log("🔄 Загрузка TradingView...");

  // Показываем загрузку
  const loadingOverlay = document.getElementById("chart-loading");
  if (loadingOverlay) {
    loadingOverlay.style.display = "flex";
    loadingOverlay.style.opacity = "1";
  }

  // Ждем загрузки библиотеки
  await waitForTradingView();

  console.log("✅ TradingView загружен, создаем график...");

  try {
    // Убираем старый виджет
    if (tvWidget !== null) {
      try {
        tvWidget.remove();
      } catch (e) {
        console.log("Старый виджет уже удален");
      }
      tvWidget = null;
    }

    // Определяем тему
    const theme =
      settings.theme === "dark" ||
      (settings.theme === "auto" &&
        window.matchMedia("(prefers-color-scheme: dark)").matches)
        ? "dark"
        : "light";

    // Определяем стиль графика
    const chartStyle = getChartStyle(currentChartType);

    // Подготавливаем индикаторы
    let studies = [];
    if (activeIndicators.length > 0) {
      studies = activeIndicators;
    } else {
      studies = ["MASimple@tv-basicstudies"]; // Дефолтный индикатор
    }

    console.log("Создаем график с индикаторами:", studies);

    // Создаем новый виджет
    tvWidget = new TradingView.widget({
      container_id: "tradingview_chart",
      width: "100%",
      height: "100%",
      symbol: `FX:${currentSymbol}`,
      interval: currentInterval,
      timezone: "Etc/UTC",
      theme: theme,
      style: chartStyle,
      locale: "ru",
      toolbar_bg: theme === "dark" ? "#1e293b" : "#f1f5f9",
      enable_publishing: false,
      allow_symbol_change: true,
      save_image: true,
      details: true,
      hotlist: true,
      calendar: true,
      studies: studies,
      show_popup_button: true,
      popup_width: "1000",
      popup_height: "650",
      support_host: "https://www.tradingview.com",
      disabled_features: ["header_widget"],
      enabled_features: [
        "study_templates",
        "create_volume_indicator_by_default",
      ],
    });

    console.log(
      `✅ График создан: ${currentSymbol}, интервал: ${currentInterval}, индикаторы: ${studies.length}`
    );

    // Прячем загрузку через 1.5 секунды (время на загрузку графика)
    setTimeout(() => {
      if (loadingOverlay) {
        loadingOverlay.style.opacity = "0";
        setTimeout(() => {
          loadingOverlay.style.display = "none";
        }, 500);
      }
      console.log("📊 График должен быть загружен");
    }, 1500);

    // Звуковой эффект
    if (settings.soundEffects) {
      playSound("alert");
    }
  } catch (error) {
    console.error("❌ Ошибка при создании графика:", error);
    showNotification(
      "Ошибка загрузки графика. Проверьте подключение к интернету.",
      "error"
    );

    if (loadingOverlay) {
      loadingOverlay.innerHTML = `
                <div style="text-align: center; padding: 40px;">
                    <i class="fas fa-exclamation-triangle" style="font-size: 48px; color: #ef4444;"></i>
                    <h3 style="margin: 20px 0 10px; color: #374151;">Ошибка загрузки графика</h3>
                    <p style="color: #6b7280;">${
                      error.message || "Проверьте подключение к интернету"
                    }</p>
                    <button onclick="location.reload()" style="margin-top: 20px; padding: 10px 20px; background: #3b82f6; color: white; border: none; border-radius: 8px; cursor: pointer;">
                        <i class="fas fa-redo"></i> Перезагрузить страницу
                    </button>
                </div>
            `;
    }
  } finally {
    isChartLoading = false;
  }
}

// Ожидание загрузки TradingView
function waitForTradingView() {
  return new Promise((resolve) => {
    if (typeof TradingView !== "undefined") {
      resolve();
      return;
    }

    const checkInterval = setInterval(() => {
      if (typeof TradingView !== "undefined") {
        clearInterval(checkInterval);
        resolve();
      }
    }, 100);

    // Таймаут 15 секунд
    setTimeout(() => {
      clearInterval(checkInterval);
      console.warn("⚠️ TradingView не загрузился за 15 секунд");
      showNotification("TradingView загружается дольше обычного...", "warning");
      resolve();
    }, 15000);
  });
}

// Получение стиля графика
function getChartStyle(type) {
  const styles = {
    candles: "1",
    line: "0",
    area: "2",
    bars: "9",
    hollow: "9",
  };
  return styles[type] || "1";
}

// Обновление времени и даты
function updateDateTime() {
  const now = new Date();

  // Форматируем дату
  const dateOptions = {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  };
  const dateStr = now.toLocaleDateString("ru-RU", dateOptions);

  // Форматируем время
  const timeStr = now.toLocaleTimeString("ru-RU");

  // Обновляем элементы
  const dateElement = document.getElementById("live-date");
  const timeElement = document.getElementById("live-time");
  const footerTimeElement = document.getElementById("footer-time");
  const lastUpdateElement = document.getElementById("last-update");

  if (dateElement) dateElement.textContent = dateStr;
  if (timeElement) timeElement.textContent = timeStr;
  if (footerTimeElement) footerTimeElement.textContent = timeStr;
  if (lastUpdateElement) lastUpdateElement.textContent = timeStr;
}

// Отрисовка списка пар
function renderPairsList(filter = "all") {
  const pairsList = document.getElementById("pairs-list");
  if (!pairsList) return;

  // Фильтрация
  let filteredPairs = forexPairs;
  if (filter !== "all") {
    filteredPairs = forexPairs.filter((pair) => pair.type === filter);
  }

  // Сортировка по объему
  filteredPairs.sort((a, b) => {
    const volA = parseFloat(a.volume);
    const volB = parseFloat(b.volume);
    return volB - volA;
  });

  // Очищаем список
  pairsList.innerHTML = "";

  // Счетчики
  let upCount = 0;
  let downCount = 0;

  // Добавляем пары
  filteredPairs.forEach((pair) => {
    const isPositive = pair.change >= 0;
    if (isPositive) upCount++;
    else downCount++;

    const isFavorite = favorites.includes(pair.symbol);
    const isActive = currentSymbol === pair.symbol;

    const pairElement = document.createElement("div");
    pairElement.className = `pair-item ${isActive ? "active" : ""}`;
    pairElement.dataset.symbol = pair.symbol;
    pairElement.innerHTML = `
            <div class="pair-info">
                <div class="pair-header">
                    <span class="pair-name">${pair.name}</span>
                    <button class="favorite-btn ${
                      isFavorite ? "active" : ""
                    }" data-symbol="${pair.symbol}" title="${
      isFavorite ? "Удалить из избранного" : "Добавить в избранное"
    }">
                        <i class="fas fa-star"></i>
                    </button>
                </div>
                <div class="pair-volume">Объем: ${pair.volume}</div>
                <div class="pair-change ${
                  isPositive ? "positive" : "negative"
                }">
                    ${isPositive ? "▲" : "▼"} ${
      pair.change >= 0 ? "+" : ""
    }${pair.change.toFixed(4)}
                    (${pair.change >= 0 ? "+" : ""}${pair.changePercent.toFixed(
      2
    )}%)
                </div>
            </div>
            <div class="pair-price">${
              pair.symbol.includes("JPY")
                ? pair.price.toFixed(2)
                : pair.price.toFixed(4)
            }</div>
        `;

    pairsList.appendChild(pairElement);
  });

  // Обновляем статистику
  const totalPairs = document.getElementById("total-pairs");
  const upPairs = document.getElementById("up-pairs");
  const downPairs = document.getElementById("down-pairs");

  if (totalPairs) totalPairs.textContent = filteredPairs.length;
  if (upPairs) upPairs.textContent = upCount;
  if (downPairs) downPairs.textContent = downCount;
}

// Отрисовка избранного
function renderFavorites() {
  const favoritesList = document.getElementById("favorites-list");
  if (!favoritesList) return;

  favoritesList.innerHTML = "";

  if (favorites.length === 0) {
    favoritesList.innerHTML =
      '<div class="empty-state" style="padding: 20px; text-align: center; color: #94a3b8;">Добавьте пары в избранное ★</div>';
    return;
  }

  favorites.forEach((symbol) => {
    const pair = forexPairs.find((p) => p.symbol === symbol);
    if (!pair) return;

    const isPositive = pair.change >= 0;
    const isActive = currentSymbol === symbol;

    const favElement = document.createElement("div");
    favElement.className = `pair-item small ${isActive ? "active" : ""}`;
    favElement.dataset.symbol = symbol;
    favElement.innerHTML = `
            <div>
                <div class="pair-name">${pair.name}</div>
                <div class="pair-change ${
                  isPositive ? "positive" : "negative"
                }">
                    ${pair.change >= 0 ? "+" : ""}${pair.change.toFixed(4)}
                </div>
            </div>
            <div class="pair-price">${
              pair.symbol.includes("JPY")
                ? pair.price.toFixed(2)
                : pair.price.toFixed(4)
            }</div>
        `;

    favoritesList.appendChild(favElement);
  });
}

// Обновление отображения активных индикаторов
function updateActiveIndicatorsDisplay() {
  const container = document.getElementById("active-indicators");
  if (!container) return;

  if (activeIndicators.length === 0) {
    container.innerHTML =
      '<div class="no-indicators">Нет активных индикаторов</div>';
    return;
  }

  let html = "";

  activeIndicators.forEach((indicator) => {
    const name = indicatorNames[indicator] || indicator;
    html += `
            <div class="indicator-tag">
                ${name}
                <i class="fas fa-times" data-indicator="${indicator}" title="Удалить индикатор"></i>
            </div>
        `;
  });

  container.innerHTML = html;

  // Добавляем обработчики удаления
  container.querySelectorAll(".indicator-tag i").forEach((icon) => {
    icon.addEventListener("click", function (e) {
      e.stopPropagation();
      const indicator = this.dataset.indicator;
      removeIndicator(indicator);
    });
  });
}

// Настройка обработчиков событий
function setupEventListeners() {
  console.log("🔧 Настройка обработчиков событий...");

  // Поиск пар
  const searchInput = document.getElementById("search-pair");
  if (searchInput) {
    console.log("✅ Настроен поиск пар");
    searchInput.addEventListener("input", handleSearch);
  } else {
    console.error("❌ Не найден элемент search-pair");
  }

  // Кнопка очистки поиска
  const clearSearch = document.getElementById("clear-search");
  if (clearSearch) {
    clearSearch.addEventListener("click", () => {
      if (searchInput) {
        searchInput.value = "";
        renderPairsList();
      }
    });
  }

  // Фильтры
  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", function () {
      document
        .querySelectorAll(".filter-btn")
        .forEach((b) => b.classList.remove("active"));
      this.classList.add("active");
      renderPairsList(this.dataset.filter);
    });
  });

  // Выбор пары
  document.addEventListener("click", function (e) {
    // Клик по паре
    const pairItem = e.target.closest(".pair-item");
    if (pairItem && !e.target.closest(".favorite-btn")) {
      const symbol = pairItem.dataset.symbol;
      selectPair(symbol);
    }

    // Кнопка избранного
    const favBtn = e.target.closest(".favorite-btn");
    if (favBtn) {
      e.stopPropagation();
      const symbol = favBtn.dataset.symbol;
      toggleFavorite(symbol);
    }
  });

  // Таймфреймы
  document.querySelectorAll(".timeframe-btn").forEach((btn) => {
    btn.addEventListener("click", function () {
      if (this.classList.contains("active")) return;

      document
        .querySelectorAll(".timeframe-btn")
        .forEach((b) => b.classList.remove("active"));
      this.classList.add("active");
      currentInterval = this.dataset.tf;

      // Обновляем отображение текущего таймфрейма
      const timeframeDisplay = document.getElementById("current-timeframe");
      if (timeframeDisplay) {
        timeframeDisplay.textContent = this.textContent;
      }

      initTradingView();
    });
  });

  // Тип графика
  document.querySelectorAll(".type-btn").forEach((btn) => {
    btn.addEventListener("click", function () {
      if (this.classList.contains("active")) return;

      document
        .querySelectorAll(".type-btn")
        .forEach((b) => b.classList.remove("active"));
      this.classList.add("active");
      currentChartType = this.dataset.type;

      initTradingView();
    });
  });

  // Индикаторы - выпадающий список
  const dropdownBtn = document.querySelector(".dropdown-btn");
  const dropdownContent = document.querySelector(".dropdown-content");

  if (dropdownBtn && dropdownContent) {
    console.log("✅ Настроены индикаторы");
    dropdownBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      dropdownContent.style.display =
        dropdownContent.style.display === "block" ? "none" : "block";
    });

    // Закрытие при клике вне списка
    document.addEventListener("click", function (e) {
      if (
        !dropdownContent.contains(e.target) &&
        !dropdownBtn.contains(e.target)
      ) {
        dropdownContent.style.display = "none";
      }
    });

    // Обработка выбора индикатора
    dropdownContent.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", function (e) {
        e.preventDefault();
        e.stopPropagation();
        const indicator = this.dataset.indicator;
        addIndicator(indicator);
        dropdownContent.style.display = "none";
      });
    });
  } else {
    console.error("❌ Не найден dropdown для индикаторов");
  }

  // Быстрые действия
  const quickBuyBtn = document.getElementById("quick-buy");
  if (quickBuyBtn) {
    quickBuyBtn.addEventListener("click", () => {
      showNotification(`Покупка ${currentSymbol} выполнена`, "success");
      playSound("up");
    });
  }

  const quickSellBtn = document.getElementById("quick-sell");
  if (quickSellBtn) {
    quickSellBtn.addEventListener("click", () => {
      showNotification(`Продажа ${currentSymbol} выполнена`, "warning");
      playSound("down");
    });
  }

  const setAlertBtn = document.getElementById("set-alert");
  if (setAlertBtn) {
    setAlertBtn.addEventListener("click", () => {
      const currentPrice =
        document.getElementById("current-price")?.textContent || "1.0000";
      const price = prompt("Укажите цену для алерта:", currentPrice);
      if (price) {
        showNotification(
          `Алерт установлен на ${price} для ${currentSymbol}`,
          "info"
        );
      }
    });
  }

  const screenshotBtn = document.getElementById("take-screenshot");
  if (screenshotBtn) {
    screenshotBtn.addEventListener("click", takeScreenshot);
  }

  // Кнопки в шапке
  const settingsBtn = document.getElementById("settings-btn");
  if (settingsBtn) {
    settingsBtn.addEventListener("click", openSettings);
  }

  const fullscreenBtn = document.getElementById("fullscreen-btn");
  if (fullscreenBtn) {
    fullscreenBtn.addEventListener("click", toggleFullscreen);
  }

  const userBtn = document.getElementById("user-btn");
  if (userBtn) {
    userBtn.addEventListener("click", () => {
      showNotification("Профиль пользователя (демо-режим)", "info");
    });
  }

  // Обновление данных
  const refreshPairsBtn = document.getElementById("refresh-pairs");
  if (refreshPairsBtn) {
    refreshPairsBtn.addEventListener("click", () => {
      renderPairsList();
      showNotification("Список пар обновлен", "success");
    });
  }

  // Закрытие модального окна
  const modalClose = document.querySelector(".modal-close");
  if (modalClose) {
    modalClose.addEventListener("click", closeSettings);
  }

  const modal = document.querySelector(".modal");
  if (modal) {
    modal.addEventListener("click", function (e) {
      if (e.target === this) closeSettings();
    });
  }

  // Сохранение настроек
  const themeSelect = document.getElementById("theme-select");
  if (themeSelect) {
    themeSelect.addEventListener("change", saveSettings);
  }

  const priceAlerts = document.getElementById("price-alerts");
  if (priceAlerts) {
    priceAlerts.addEventListener("change", saveSettings);
  }

  const soundEffects = document.getElementById("sound-effects");
  if (soundEffects) {
    soundEffects.addEventListener("change", saveSettings);
  }

  const candleDensity = document.getElementById("candle-density");
  if (candleDensity) {
    candleDensity.addEventListener("input", saveSettings);
  }

  console.log("✅ Все обработчики событий настроены");
}

// Обработка поиска
function handleSearch(e) {
  const searchTerm = e.target.value.toLowerCase();
  document.querySelectorAll(".pair-item").forEach((item) => {
    const pairName =
      item.querySelector(".pair-name")?.textContent.toLowerCase() || "";
    item.style.display = pairName.includes(searchTerm) ? "flex" : "none";
  });
}

// Выбор пары
async function selectPair(symbol) {
  if (currentSymbol === symbol) return;

  console.log(`Выбрана пара: ${symbol}`);

  // Обновляем активную пару
  document.querySelectorAll(".pair-item").forEach((item) => {
    item.classList.remove("active");
    if (item.dataset.symbol === symbol) {
      item.classList.add("active");
    }
  });

  // Обновляем текущую пару
  currentSymbol = symbol;
  const pair = forexPairs.find((p) => p.symbol === symbol);

  if (pair) {
    // Обновляем отображение
    const selectedPairName = document.getElementById("selected-pair-name");
    const currentPrice = document.getElementById("current-price");
    const changeAmount = document.getElementById("change-amount");
    const changePercent = document.getElementById("change-percent");

    if (selectedPairName) selectedPairName.textContent = pair.name;
    if (currentPrice)
      currentPrice.textContent = pair.symbol.includes("JPY")
        ? pair.price.toFixed(2)
        : pair.price.toFixed(4);

    const isPositive = pair.change >= 0;

    if (changeAmount) {
      changeAmount.textContent = `${isPositive ? "+" : ""}${pair.change.toFixed(
        4
      )}`;
      changeAmount.className = `change-amount ${
        isPositive ? "positive" : "negative"
      }`;
    }

    if (changePercent) {
      changePercent.textContent = `(${
        isPositive ? "+" : ""
      }${pair.changePercent.toFixed(2)}%)`;
      changePercent.className = `change-percent ${
        isPositive ? "positive" : "negative"
      }`;
    }

    // Обновляем статистику
    const priceLow = document.getElementById("price-low");
    const priceHigh = document.getElementById("price-high");
    const volume = document.getElementById("volume");

    if (priceLow) priceLow.textContent = (pair.price - 0.003).toFixed(4);
    if (priceHigh) priceHigh.textContent = (pair.price + 0.003).toFixed(4);
    if (volume) volume.textContent = pair.volume;

    // Обновляем теги
    const tagsContainer = document.querySelector(".pair-tags");
    if (tagsContainer) {
      tagsContainer.innerHTML = `
                <span class="tag ${pair.type}">${getTypeName(pair.type)}</span>
                <span class="tag trending">${
                  isPositive ? "Бычий" : "Медвежий"
                }</span>
            `;
    }

    // Обновляем график
    await initTradingView();

    // Звуковой эффект
    if (settings.soundEffects) {
      playSound(isPositive ? "up" : "down");
    }

    // Уведомление
    showNotification(`Переключено на ${pair.name}`, "info");
  }
}

// Получение названия типа
function getTypeName(type) {
  const names = {
    major: "Мажор",
    minor: "Минор",
    exotic: "Экзотика",
  };
  return names[type] || type;
}

// Добавление/удаление из избранного
function toggleFavorite(symbol) {
  const index = favorites.indexOf(symbol);

  if (index === -1) {
    favorites.push(symbol);
    showNotification(`Добавлено в избранное: ${symbol}`, "success");
  } else {
    favorites.splice(index, 1);
    showNotification(`Удалено из избранного: ${symbol}`, "info");
  }

  // Сохраняем в localStorage
  localStorage.setItem("forexFavorites", JSON.stringify(favorites));

  // Обновляем отображение
  renderPairsList();
  renderFavorites();
}

// Добавление индикатора
function addIndicator(indicator) {
  const tvIndicator = indicatorMap[indicator];

  if (!tvIndicator) {
    showNotification(`Индикатор ${indicator} не поддерживается`, "error");
    return;
  }

  if (!activeIndicators.includes(tvIndicator)) {
    activeIndicators.push(tvIndicator);

    // Обновляем отображение
    updateActiveIndicatorsDisplay();

    // Обновляем график с новым индикатором
    initTradingView();

    showNotification(
      `Индикатор ${indicator.toUpperCase()} добавлен`,
      "success"
    );
  }
}

// Удаление индикатора
function removeIndicator(tvIndicator) {
  const index = activeIndicators.indexOf(tvIndicator);
  if (index !== -1) {
    activeIndicators.splice(index, 1);

    // Обновляем отображение
    updateActiveIndicatorsDisplay();

    // Обновляем график
    initTradingView();

    showNotification(`Индикатор удален`, "info");
  }
}

// Открытие настроек
function openSettings() {
  const modal = document.getElementById("settings-modal");
  if (modal) {
    modal.classList.add("active");

    // Заполняем текущие значения
    const themeSelect = document.getElementById("theme-select");
    const priceAlerts = document.getElementById("price-alerts");
    const soundEffects = document.getElementById("sound-effects");
    const candleDensity = document.getElementById("candle-density");

    if (themeSelect) themeSelect.value = settings.theme;
    if (priceAlerts) priceAlerts.checked = settings.priceAlerts;
    if (soundEffects) soundEffects.checked = settings.soundEffects;
    if (candleDensity) candleDensity.value = settings.candleDensity || 50;
  }
}

// Закрытие настроек
function closeSettings() {
  const modal = document.getElementById("settings-modal");
  if (modal) {
    modal.classList.remove("active");
  }
}

// Сохранение настроек
function saveSettings() {
  const themeSelect = document.getElementById("theme-select");
  const priceAlerts = document.getElementById("price-alerts");
  const soundEffects = document.getElementById("sound-effects");
  const candleDensity = document.getElementById("candle-density");

  if (!themeSelect || !priceAlerts || !soundEffects) return;

  settings = {
    theme: themeSelect.value,
    priceAlerts: priceAlerts.checked,
    soundEffects: soundEffects.checked,
    candleDensity: candleDensity ? parseInt(candleDensity.value) : 50,
    autoRefresh: settings.autoRefresh || true,
  };

  localStorage.setItem("forexSettings", JSON.stringify(settings));
  applySettings();
  showNotification("Настройки сохранены", "success");
}

// Применение настроек
function applySettings() {
  // Тема
  const isDark =
    settings.theme === "dark" ||
    (settings.theme === "auto" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches);

  if (isDark) {
    document.body.classList.add("dark-theme");
  } else {
    document.body.classList.remove("dark-theme");
  }

  // Пересоздаем график с новой темой
  if (tvWidget) {
    setTimeout(() => initTradingView(), 100);
  }
}

// Переключение полноэкранного режима
function toggleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch((err) => {
      console.error(`Ошибка полноэкранного режима: ${err.message}`);
      showNotification("Полноэкранный режим не поддерживается", "error");
    });
  } else {
    if (document.exitFullscreen) {
      document.exitFullscreen();
    }
  }
}

// Снимок экрана
function takeScreenshot() {
  const chartContainer = document.querySelector(".chart-container");
  if (!chartContainer) {
    showNotification("Функция скриншота недоступна", "error");
    return;
  }

  showNotification("Создание скриншота...", "info");

  // Простая реализация без html2canvas
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  const chartElement = document.getElementById("tradingview_chart");

  if (!chartElement) {
    showNotification("Не удалось создать скриншот", "error");
    return;
  }

  canvas.width = chartElement.offsetWidth;
  canvas.height = chartElement.offsetHeight;

  // Заполняем фон
  ctx.fillStyle = settings.theme === "dark" ? "#1e293b" : "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Добавляем текст с информацией
  ctx.fillStyle = settings.theme === "dark" ? "#ffffff" : "#000000";
  ctx.font = "16px Arial";
  ctx.fillText(`Forex Chart: ${currentSymbol}`, 20, 30);
  ctx.fillText(`Timeframe: ${currentInterval}`, 20, 50);
  ctx.fillText(`Date: ${new Date().toLocaleString()}`, 20, 70);

  // Преобразуем в Data URL
  const dataURL = canvas.toDataURL("image/png");

  // Создаем ссылку для скачивания
  const link = document.createElement("a");
  const date = new Date().toISOString().slice(0, 19).replace(/[:]/g, "-");
  link.download = `forex-${currentSymbol}-${date}.png`;
  link.href = dataURL;
  link.click();

  showNotification("Скриншот сохранен", "success");
}

// Показ уведомлений
function showNotification(message, type = "info") {
  const notificationCenter = document.getElementById("notification-center");
  if (!notificationCenter) return;

  const icons = {
    success: "fas fa-check-circle",
    error: "fas fa-exclamation-circle",
    warning: "fas fa-exclamation-triangle",
    info: "fas fa-info-circle",
  };

  const notification = document.createElement("div");
  notification.className = `notification ${type}`;
  notification.innerHTML = `
        <i class="${icons[type]} notification-icon"></i>
        <div class="notification-content">
            <h4>${
              type === "success"
                ? "Успешно"
                : type === "error"
                ? "Ошибка"
                : type === "warning"
                ? "Внимание"
                : "Информация"
            }</h4>
            <p>${message}</p>
        </div>
    `;

  notificationCenter.appendChild(notification);

  // Анимация появления
  setTimeout(() => {
    notification.style.animation = "slideIn 0.3s ease";
  }, 10);

  // Автоудаление через 5 секунд
  setTimeout(() => {
    notification.style.opacity = "0";
    notification.style.transform = "translateX(100%)";
    setTimeout(() => notification.remove(), 300);
  }, 5000);
}

// Воспроизведение звуков
function playSound(type) {
  if (!settings.soundEffects) return;

  const audio = document.getElementById(`sound-${type}`);
  if (audio) {
    audio.currentTime = 0;
    audio.play().catch((e) => {
      console.log("Автовоспроизведение звука заблокировано");
    });
  }
}

// Обновление пинга
function updatePing() {
  const pingValue = document.getElementById("ping-value");
  if (!pingValue) return;

  // Симуляция пинга
  const ping = Math.floor(Math.random() * 30) + 10;
  pingValue.textContent = `${ping}мс`;

  // Цвет в зависимости от пинга
  if (ping < 20) {
    pingValue.style.color = "#10b981";
  } else if (ping < 50) {
    pingValue.style.color = "#f59e0b";
  } else {
    pingValue.style.color = "#ef4444";
  }
}

// Инициализация бегущей строки
function initTickerTape() {
  const tickerTape = document.getElementById("ticker-tape");
  if (!tickerTape) return;

  // Создаем элементы тикера
  let tickerHTML = "";
  forexPairs.slice(0, 10).forEach((pair) => {
    const isPositive = pair.change >= 0;
    tickerHTML += `
            <span class="ticker-item">
                ${pair.name} ${
      pair.symbol.includes("JPY")
        ? pair.price.toFixed(2)
        : pair.price.toFixed(4)
    }
                <span class="${isPositive ? "positive" : "negative"}">
                    ${pair.change >= 0 ? "+" : ""}${pair.change.toFixed(4)}
                </span>
            </span>
        `;
  });

  tickerTape.innerHTML = tickerHTML + tickerHTML; // Дублируем для бесконечной анимации
}

// Запуск обновлений
function startUpdates() {
  // Обновление цен каждые 3 секунды
  if (settings.autoRefresh) {
    setInterval(() => {
      simulatePriceUpdates();
    }, 3000);
  }

  // Обновление бегущей строки
  setInterval(initTickerTape, 30000);
}

// Симуляция обновления цен
function simulatePriceUpdates() {
  forexPairs.forEach((pair) => {
    // Случайное изменение цены
    const change = (Math.random() - 0.5) * 0.001;
    pair.price += change;
    pair.change = change;
    pair.changePercent = (change / pair.price) * 100;

    // Обновляем объем
    const volumeChange = Math.floor(Math.random() * 100000);
    const volumeNum = parseFloat(pair.volume);
    pair.volume = `${(volumeNum * 1000000 + volumeChange) / 1000000}M`;
  });

  // Обновляем текущую пару если она изменилась
  const currentPair = forexPairs.find((p) => p.symbol === currentSymbol);
  if (currentPair) {
    selectPair(currentSymbol);
  }

  // Обновляем список
  const activeFilter = document.querySelector(".filter-btn.active");
  renderPairsList(activeFilter ? activeFilter.dataset.filter : "all");

  // Обновляем тикер
  initTickerTape();
}

// Запуск приложения
document.addEventListener("DOMContentLoaded", function () {
  console.log("📄 DOM загружен, запускаем приложение...");

  // Скрываем прелоадер
  const preloader = document.getElementById("preloader");
  if (preloader) {
    setTimeout(() => {
      preloader.style.opacity = "0";
      setTimeout(() => {
        preloader.style.display = "none";
      }, 500);
    }, 1000);
  }

  initForexApp();
});

// Обработка полноэкранного режима
document.addEventListener("fullscreenchange", function () {
  const fullscreenBtn = document.getElementById("fullscreen-btn");
  if (fullscreenBtn) {
    if (document.fullscreenElement) {
      fullscreenBtn.innerHTML = '<i class="fas fa-compress"></i>';
      fullscreenBtn.title = "Выйти из полноэкранного режима";
    } else {
      fullscreenBtn.innerHTML = '<i class="fas fa-expand"></i>';
      fullscreenBtn.title = "Полноэкранный режим";
    }
  }
});

// Обработка изменения темы системы
if (window.matchMedia) {
  const darkModeMediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
  darkModeMediaQuery.addListener(function (e) {
    if (settings.theme === "auto") {
      applySettings();
    }
  });
}

// Обработка ошибок
window.addEventListener("error", function (e) {
  console.error("Ошибка приложения:", e.message, e.filename, e.lineno);
  showNotification(`Ошибка: ${e.message}`, "error");
});

// Предотвращение утечек памяти
window.addEventListener("beforeunload", function () {
  if (tvWidget) {
    try {
      tvWidget.remove();
    } catch (e) {
      // Игнорируем ошибки при удалении
    }
    tvWidget = null;
  }
});

// Экспорт глобальных функций
window.forexApp = {
  version: "2.1.0",
  reloadChart: initTradingView,
  selectPair: selectPair,
  addIndicator: addIndicator,
  takeScreenshot: takeScreenshot,
  toggleFullscreen: toggleFullscreen,
  showNotification: showNotification,
  getSettings: () => settings,
  getCurrentPair: () => currentSymbol,
  getFavorites: () => favorites,
};

console.log("📦 Forex Master Pro v2.1.0 загружен и готов к работе!");
