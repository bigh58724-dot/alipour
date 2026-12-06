
(function () {
    const savedTheme = localStorage.getItem("aalipourTheme") || "light";

    function applyTheme(theme) {
        document.body.classList.toggle("dark-theme", theme === "dark");
        document.body.classList.toggle("light-theme", theme === "light");

        localStorage.setItem("aalipourTheme", theme);
    }

    window.aalipourTheme = {
        apply: applyTheme,
        get: function () {
            return localStorage.getItem("aalipourTheme") || "light";
        }
    };

    applyTheme(savedTheme);

    document.addEventListener("DOMContentLoaded", function () {
        const toggle = document.getElementById("darkMode");

        if (toggle) {
            toggle.checked = savedTheme === "dark";

            toggle.addEventListener("change", function () {
                applyTheme(this.checked ? "dark" : "light");
            });
        }
    });
})();

function applyTheme(theme) {
    document.body.classList.toggle("dark-theme", theme === "dark");
    document.body.classList.toggle("light-theme", theme === "light");

    localStorage.setItem("aalipourTheme", theme);
}

function applyAccent(color) {
    const colors = {
        gold: "#c99d50",
        blue: "#3974d9",
        green: "#239c65",
        purple: "#8657d9"
    };

    const selected = colors[color] || colors.gold;

    document.documentElement.style.setProperty("--gold", selected);

    localStorage.setItem("aalipourAccent", color);
}

window.aalipourTheme = {
    apply: applyTheme,
    get: function () {
        return localStorage.getItem("aalipourTheme") || "light";
    },
    setAccent: applyAccent
};

applyTheme(savedTheme);

applyAccent(localStorage.getItem("aalipourAccent") || "gold");
