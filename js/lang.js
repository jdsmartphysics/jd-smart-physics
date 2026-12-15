/* ==========================================
   JD SMART PHYSICS - LANGUAGE SWITCHER
   Sinhala (si) <-> English (en) Toggle
========================================== */

const LANG_STORAGE_KEY = "jd_site_lang";

document.addEventListener("DOMContentLoaded", () => {
    const toggleBtn = document.getElementById("langToggleBtn");
    const savedLang = localStorage.getItem(LANG_STORAGE_KEY) || "si";

    // පෙර save වූ හෝ default (si) භාෂාව apply කරන්න
    applyLanguage(savedLang);

    // Language button click event
    if (toggleBtn) {
        toggleBtn.addEventListener("click", () => {
            const currentLang = document.documentElement.getAttribute("lang") || "si";
            const nextLang = currentLang === "si" ? "en" : "si";

            localStorage.setItem(LANG_STORAGE_KEY, nextLang);
            applyLanguage(nextLang);
        });
    }
});

/**
 * සම්පූර්ණ වෙබ් පිටුවට තෝරාගත් භාෂාව (si / en) යොදයි
 * @param {string} lang - "si" හෝ "en"
 */
function applyLanguage(lang = "si") {
    const normalizedLang = lang === "en" ? "en" : "si";

    // <html lang="..."> සහ <body> font class update කරන්න
    document.documentElement.setAttribute("lang", normalizedLang);
    document.body.classList.toggle("lang-en", normalizedLang === "en");
    document.body.classList.toggle("lang-si", normalizedLang === "si");

    // data-si සහ data-en ඇති සියලුම elements update කරන්න
    const translatableElements = document.querySelectorAll("[data-si][data-en]");
    translatableElements.forEach((el) => {
        const textValue = el.getAttribute(`data-${normalizedLang}`);
        if (textValue !== null) {
            el.textContent = textValue;
        }
    });

    // Toggle button එකේ label එක update කරන්න (දැනට SI නම් button එකේ EN පෙන්වයි)
    const langLabel = document.getElementById("currentLangLabel");
    if (langLabel) {
        langLabel.textContent = normalizedLang === "si" ? "EN" : "SI";
    }

    // Document title update කරන්න
    document.title =
        normalizedLang === "en"
            ? "JD SMART PHYSICS | Janith Dulajith - A/L Physics"
            : "JD SMART PHYSICS | ජනිත් දුලජිත් - උසස් පෙළ භෞතික විද්‍යාව";

    // schedule-data.js තිබේ නම් Time Table සහ Fees ද අදාළ භාෂාවෙන් re-render කරන්න
    if (typeof renderScheduleAndFees === "function") {
        renderScheduleAndFees(normalizedLang);
    }
}