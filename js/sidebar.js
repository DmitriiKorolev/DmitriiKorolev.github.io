// Скрипт для выдвижного сайдбара
document.addEventListener("DOMContentLoaded", function () {
  const sidebarHandle = document.getElementById("sidebarHandle");
  const sidebar = document.querySelector(".sidebar-right");

  if (sidebarHandle && sidebar) {
    const icon = sidebarHandle.querySelector("i");

    // Основная функция открытия/закрытия сайдбара
    function toggleSidebar() {
      if (window.innerWidth > 1024) {
        // Десктоп
        const isOpen = sidebar.classList.toggle("open");
        document.body.classList.toggle("sidebar-open", isOpen);
        icon.className = isOpen
          ? "fas fa-chevron-right"
          : "fas fa-chevron-left";
      } else {
        // Мобильные
        sidebar.classList.toggle("active");
      }
    }

    // Функция для открытия сайдбара
    function openSidebar() {
      if (window.innerWidth > 1024) {
        // Десктоп
        sidebar.classList.add("open");
        document.body.classList.add("sidebar-open");
        icon.className = "fas fa-chevron-right";
      } else {
        // Мобильные
        sidebar.classList.add("active");
      }
    }

    // Функция для закрытия сайдбара
    function closeSidebar() {
      if (window.innerWidth > 1024) {
        // Десктоп
        sidebar.classList.remove("open");
        document.body.classList.remove("sidebar-open");
        icon.className = "fas fa-chevron-left";
      } else {
        // Мобильные
        sidebar.classList.remove("active");
      }
    }

    // Клик по кнопке сайдбара
    sidebarHandle.addEventListener("click", toggleSidebar);

    // Закрывать сайдбар при клике на ссылки внутри
    const sidebarLinks = sidebar.querySelectorAll("a");
    sidebarLinks.forEach((link) => {
      link.addEventListener("click", closeSidebar);
    });

    // Обработка изменения размера окна
    window.addEventListener("resize", function () {
      if (window.innerWidth <= 1024) {
        // При переходе на мобильный - убираем десктопные классы
        sidebar.classList.remove("open");
        document.body.classList.remove("sidebar-open");
        icon.className = "fas fa-chevron-left";
      } else {
        // При переходе на десктоп - убираем мобильный класс
        sidebar.classList.remove("active");
      }
    });

    // Делаем функции доступными глобально
    window.openSidebar = openSidebar;
    window.closeSidebar = closeSidebar;
    window.toggleSidebar = toggleSidebar;
  }
});
