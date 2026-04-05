document.addEventListener("DOMContentLoaded", function () {
  console.log("Приложение загружено");

  // Конфигурация
  const API_KEY = "YOUR_API_KEY_HERE"; // Замените на ваш ключ!
  const API_URL = `https://v6.exchangerate-api.com/v6/${API_KEY}/pair/EUR/USD`;

  // Текущая цена и время
  let currentPrice = 1.0958;
  let lastUpdate = new Date();

  // Элементы
  const priceElement = document.getElementById("currentPrice");
  const changeElement = document.getElementById("priceChange");
  const timeElement = document.getElementById("updateTime");

  // Инициализация
  function initApp() {
    fetchRealExchangeRate(); // Первый запрос
    updateTimeDisplay();
    setupEventListeners();
    startPriceUpdates();

    console.log("Приложение готово к работе");
  }

  // Функция для получения реального курса
  async function fetchRealExchangeRate() {
    try {
      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data.result === "success") {
        // Сохраняем предыдущую цену для расчета изменения
        const previousPrice = currentPrice;
        currentPrice = data.conversion_rate;

        // Обновляем отображение
        updatePriceDisplay(previousPrice);
        updateTimeDisplay();

        console.log(`Курс обновлен: ${currentPrice}`);
        return true;
      } else {
        throw new Error(data["error-type"] || "Unknown API error");
      }
    } catch (error) {
      console.error("Ошибка при получении курса:", error);

      // Показываем уведомление об ошибке
      showNotification(
        `Не удалось получить курс. Используется последнее значение.`,
        "error"
      );

      // Используем последнее известное значение
      updatePriceDisplay();
      return false;
    }
  }

  // Обновление отображения цены
  function updatePriceDisplay(previousPrice = null) {
    if (priceElement) {
      priceElement.textContent = currentPrice.toFixed(5);
    }

    // Рассчитываем изменение, если есть предыдущая цена
    if (previousPrice && changeElement) {
      const changePercent =
        ((currentPrice - previousPrice) / previousPrice) * 100;

      changeElement.textContent = `${
        changePercent >= 0 ? "+" : ""
      }${changePercent.toFixed(2)}%`;
      changeElement.className = `price-change ${
        changePercent >= 0 ? "positive" : "negative"
      }`;
    }

    // Анимация обновления
    if (priceElement) {
      priceElement.classList.add("updated");
      setTimeout(() => priceElement.classList.remove("updated"), 1000);
    }
  }

  // Обновление времени
  function updateTimeDisplay() {
    if (timeElement) {
      const now = new Date();
      lastUpdate = now;
      timeElement.textContent = now.toLocaleTimeString("ru-RU", {
        hour12: false,
      });
    }
  }

  // Настройка обработчиков событий
  function setupEventListeners() {
    // Кнопки таймфреймов
    document.querySelectorAll(".timeframe-btn").forEach((btn) => {
      btn.addEventListener("click", function () {
        document
          .querySelectorAll(".timeframe-btn")
          .forEach((b) => b.classList.remove("active"));
        this.classList.add("active");

        const timeframe = this.textContent;
        showNotification(`Таймфрейм изменен на ${timeframe}`);
      });
    });

    // Кнопки индикаторов
    document.getElementById("showMA")?.addEventListener("click", function () {
      showIndicator("maDisplay");
      setActiveButton(this);
    });

    document.getElementById("showRSI")?.addEventListener("click", function () {
      showIndicator("rsiDisplay");
      setActiveButton(this);
    });

    document.getElementById("showMACD")?.addEventListener("click", function () {
      showIndicator("macdDisplay");
      setActiveButton(this);
    });

    document.getElementById("showBB")?.addEventListener("click", function () {
      showIndicator("bbDisplay");
      setActiveButton(this);
    });

    // Выбор валютной пары
    document
      .getElementById("currencySelect")
      ?.addEventListener("change", function () {
        const pair = this.value;
        showNotification(`Загрузка курса для ${pair}...`);

        // Обновляем URL API для выбранной пары
        const [from, to] = pair.match(/[A-Z]{3}/g) || ["EUR", "USD"];
        const newApiUrl = `https://v6.exchangerate-api.com/v6/${API_KEY}/pair/${from}/${to}`;

        // Запрашиваем новый курс
        fetch(newApiUrl)
          .then((response) => response.json())
          .then((data) => {
            if (data.result === "success") {
              currentPrice = data.conversion_rate;
              updatePriceDisplay();
              showNotification(`Пара изменена на ${pair}`);
            }
          })
          .catch((error) => {
            console.error("Ошибка:", error);
            showNotification(`Ошибка загрузки ${pair}`, "error");
          });
      });

    // Вкладки
    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", function () {
        const tabId = this.getAttribute("data-tab");

        // Обновляем активную кнопку
        document
          .querySelectorAll(".tab-btn")
          .forEach((b) => b.classList.remove("active"));
        this.classList.add("active");

        // Показываем активную вкладку
        document.querySelectorAll(".tab-pane").forEach((pane) => {
          pane.classList.remove("active");
          if (pane.id === tabId) {
            pane.classList.add("active");
          }
        });
      });
    });

    // Кнопка ручного обновления (добавьте в HTML кнопку с id="refreshBtn")
    document
      .getElementById("refreshBtn")
      ?.addEventListener("click", function () {
        this.classList.add("refreshing");
        showNotification("Обновление курса...");

        fetchRealExchangeRate().finally(() => {
          setTimeout(() => {
            this.classList.remove("refreshing");
          }, 500);
        });
      });
  }

  // Показать индикатор
  function showIndicator(indicatorId) {
    // Скрываем все индикаторы
    document.querySelectorAll(".indicator-view").forEach((view) => {
      view.classList.remove("active");
    });

    // Показываем выбранный
    const indicator = document.getElementById(indicatorId);
    if (indicator) {
      indicator.classList.add("active");
    }
  }

  // Установить активную кнопку
  function setActiveButton(button) {
    document.querySelectorAll(".control-btn").forEach((btn) => {
      btn.classList.remove("active");
    });
    button.classList.add("active");
  }

  // Запуск обновлений цены
  function startPriceUpdates() {
    // Обновляем каждые 30 секунд (из уважения к лимитам API)
    setInterval(() => {
      fetchRealExchangeRate();
    }, 30000);
  }

  // Показать уведомление
  function showNotification(message, type = "info") {
    // Создаем уведомление
    const notification = document.createElement("div");
    notification.className = "notification";
    notification.textContent = message;

    // Цвета для разных типов уведомлений
    const colors = {
      info: "rgba(79, 195, 247, 0.9)",
      error: "rgba(244, 67, 54, 0.9)",
      success: "rgba(76, 175, 80, 0.9)",
    };

    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: ${colors[type] || colors.info};
      color: white;
      padding: 10px 15px;
      border-radius: 6px;
      z-index: 1000;
      box-shadow: 0 4px 12px rgba(0,0,0,0.2);
      font-size: 14px;
      animation: slideIn 0.3s ease;
    `;

    document.body.appendChild(notification);

    // Удаляем через 3 секунды
    setTimeout(() => {
      notification.style.animation = "slideOut 0.3s ease";
      setTimeout(() => notification.remove(), 300);
    }, 3000);
  }

  // Добавляем анимации в стили
  const style = document.createElement("style");
  style.textContent = `
    @keyframes slideIn {
      from { transform: translateX(100%); opacity: 0; }
      to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes slideOut {
      from { transform: translateX(0); opacity: 1; }
      to { transform: translateX(100%); opacity: 0; }
    }
    
    @keyframes priceUpdate {
      0% { color: inherit; }
      50% { color: #4fc3f7; }
      100% { color: inherit; }
    }
    
    @keyframes spin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }
    
    .updated {
      animation: priceUpdate 1s ease;
    }
    
    .refreshing {
      animation: spin 0.5s linear infinite;
    }
  `;
  document.head.appendChild(style);

  // Запускаем приложение
  initApp();
});
