(function () {
  "use strict";

  const supportedLanguages = ["en", "es", "de", "fr"];
  const storageKey = "fitlink-language";
  let translations = {};
  let activeLanguage = "en";

  function getStoredLanguage() {
    const saved = localStorage.getItem(storageKey);
    return supportedLanguages.includes(saved) ? saved : "en";
  }

  function getNestedValue(source, key) {
    return key.split(".").reduce((value, part) => (value && value[part] != null ? value[part] : undefined), source);
  }

  function interpolate(value, params) {
    if (typeof value !== "string" || !params) return value;
    return Object.entries(params).reduce(
      (text, [name, replacement]) => text.replace(new RegExp(`\\{${name}\\}`, "g"), String(replacement)),
      value
    );
  }

  async function loadLanguage(language) {
    if (!supportedLanguages.includes(language)) language = "en";
    activeLanguage = language;

    try {
      const response = await fetch(`./locales/${language}.json`);
      if (!response.ok) throw new Error(`Could not load ${language} translations`);
      translations = await response.json();
    } catch (error) {
      if (language !== "en") {
        activeLanguage = "en";
        const fallbackResponse = await fetch("./locales/en.json");
        translations = fallbackResponse.ok ? await fallbackResponse.json() : {};
      }
      console.warn(error);
    }

    localStorage.setItem(storageKey, activeLanguage);
    document.documentElement.lang = activeLanguage;
    applyTranslations();
  }

  function applyTranslations(root = document) {
    root.querySelectorAll("[data-i18n]").forEach((element) => {
      const value = translate(element.dataset.i18n);
      if (value != null) {
        const icon = element.querySelector("[data-lucide]");
        if (icon) {
          Array.from(element.childNodes).forEach((node) => {
            if (node !== icon && node.nodeType === Node.TEXT_NODE) node.remove();
          });
          const firstNode = element.firstChild;
          if (firstNode && firstNode.nodeType === Node.TEXT_NODE) {
            firstNode.textContent = value;
          } else {
            element.insertBefore(document.createTextNode(value), icon);
          }
        } else {
          element.textContent = value;
        }
      }
    });

    root.querySelectorAll("[data-i18n-aria]").forEach((element) => {
      const value = translate(element.dataset.i18nAria);
      if (value != null) element.setAttribute("aria-label", value);
    });

    root.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
      const value = translate(element.dataset.i18nPlaceholder);
      if (value != null) element.setAttribute("placeholder", value);
    });

    root.querySelectorAll("[data-i18n-title]").forEach((element) => {
      const value = translate(element.dataset.i18nTitle);
      if (value != null) element.setAttribute("title", value);
    });

    window.dispatchEvent(new CustomEvent("fitlink-language-changed", {
      detail: { language: activeLanguage }
    }));
  }

  function translate(key, params) {
    const value = getNestedValue(translations, key);
    return value == null ? key : interpolate(value, params);
  }

  window.I18n = {
    supportedLanguages,
    getLanguage: () => activeLanguage,
    translate,
    t: translate,
    setLanguage: async (language) => {
      await loadLanguage(language);
      const switcher = document.getElementById("language-switcher");
      if (switcher) switcher.value = activeLanguage;
    }
  };

  document.addEventListener("DOMContentLoaded", async () => {
    const switcher = document.getElementById("language-switcher");
    const initialLanguage = getStoredLanguage();
    if (switcher) {
      switcher.value = initialLanguage;
      switcher.addEventListener("change", () => window.I18n.setLanguage(switcher.value));
    }
    await window.I18n.setLanguage(initialLanguage);
  });
})();
