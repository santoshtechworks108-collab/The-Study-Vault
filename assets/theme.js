(function () {
    "use strict";

    const root = document.documentElement;
    const buttons = document.querySelectorAll("[data-theme-toggle]");
    const themeColor = document.querySelector('meta[name="theme-color"]');

    function applyTheme(theme) {
        const isDark = theme === "dark";
        root.dataset.theme = isDark ? "dark" : "light";
        if (themeColor) themeColor.content = isDark ? "#0b1220" : "#f8fafc";
        buttons.forEach(function (button) {
            button.setAttribute("aria-pressed", String(isDark));
            button.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
            button.querySelector("[data-theme-icon]").textContent = isDark ? "☀" : "☾";
            button.querySelector("[data-theme-label]").textContent = isDark ? "Light mode" : "Dark mode";
        });
    }

    const savedTheme = localStorage.getItem("studyspace-theme");
    applyTheme(savedTheme === "dark" ? "dark" : "light");

    buttons.forEach(function (button) {
        button.addEventListener("click", function () {
            const nextTheme = root.dataset.theme === "dark" ? "light" : "dark";
            localStorage.setItem("studyspace-theme", nextTheme);
            applyTheme(nextTheme);
        });
    });
}());
