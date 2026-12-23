(function () {
  "use strict";

  const supportedLanguages = [
    "en", "zh", "es", "ar", "fr", "pt", "id", "de", "tr", "ko",
    "it", "mg", "nl", "ro", "hu", "sv", "cs", "sr", "bg", "sq",
    "zgh", "da", "fi", "no", "sk", "hr", "lt", "bs", "sl", "cnr",
    "lb", "rm"
  ];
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
    document.documentElement.dir = activeLanguage === "ar" ? "rtl" : "ltr";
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

    root.querySelectorAll("[data-i18n-content]").forEach((element) => {
      const value = translate(element.dataset.i18nContent);
      if (value != null) element.setAttribute("content", value);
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
    const initialLanguage = getStoredLanguage();
    const switcher = document.getElementById("language-switcher");
    const trigger = document.getElementById("language-switcher-trigger");
    const menu = document.getElementById("language-menu");
    const search = document.getElementById("language-search");
    const list = document.getElementById("language-list");
    const label = document.getElementById("language-switcher-label");

    const languageOptions = [
      { code: "en", english: "English", native: "English" },
      { code: "zh", english: "Standard Chinese Mandarin", native: "中文" },
      { code: "es", english: "Spanish", native: "Español" },
      { code: "ar", english: "Arabic", native: "العربية" },
      { code: "fr", english: "French", native: "Français" },
      { code: "pt", english: "Portuguese", native: "Português" },
      { code: "id", english: "Indonesian", native: "Bahasa Indonesia" },
      { code: "de", english: "German", native: "Deutsch" },
      { code: "tr", english: "Turkish", native: "Türkçe" },
      { code: "ko", english: "Korean", native: "한국어" },
      { code: "it", english: "Italian", native: "Italiano" },
      { code: "mg", english: "Malagasy", native: "Malagasy" },
      { code: "nl", english: "Dutch", native: "Nederlands" },
      { code: "ro", english: "Romanian", native: "Română" },
      { code: "hu", english: "Hungarian", native: "Magyar" },
      { code: "sv", english: "Swedish", native: "Svenska" },
      { code: "cs", english: "Czech", native: "Čeština" },
      { code: "sr", english: "Serbian", native: "Српски" },
      { code: "bg", english: "Bulgarian", native: "Български" },
      { code: "sq", english: "Albanian", native: "Shqip" },
      { code: "zgh", english: "Tamazight Berber", native: "ⵜⴰⵎⴰⵣⵉⵖⵜ / Tamazight" },
      { code: "da", english: "Danish", native: "Dansk" },
      { code: "fi", english: "Finnish", native: "Suomi" },
      { code: "no", english: "Norwegian", native: "Norsk" },
      { code: "sk", english: "Slovak", native: "Slovenčina" },
      { code: "hr", english: "Croatian", native: "Hrvatski" },
      { code: "lt", english: "Lithuanian", native: "Lietuvių" },
      { code: "bs", english: "Bosnian", native: "Bosanski" },
      { code: "sl", english: "Slovenian", native: "Slovenščina" },
      { code: "cnr", english: "Montenegrin", native: "Crnogorski" },
      { code: "lb", english: "Luxembourgish", native: "Lëtzebuergesch" },
      { code: "rm", english: "Romansh", native: "Rumantsch" }
    ];

    let activeIndex = 0;
    let filteredOptions = languageOptions.slice();

    const normalizeSearch = (value) => value
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();

    function closeMenu() {
      if (!trigger || !menu) return;
      menu.hidden = true;
      trigger.setAttribute("aria-expanded", "false");
      const combobox = document.getElementById("language-combobox");
      if (combobox) combobox.setAttribute("aria-expanded", "false");
    }

    function openMenu() {
      if (!trigger || !menu || !search) return;
      menu.hidden = false;
      trigger.setAttribute("aria-expanded", "true");
      const combobox = document.getElementById("language-combobox");
      if (combobox) combobox.setAttribute("aria-expanded", "true");
      search.value = "";
      renderOptions("");
      requestAnimationFrame(() => search.focus());
    }

    function updateActiveLabel() {
      const option = languageOptions.find((item) => item.code === activeLanguage);
      if (label && option) label.textContent = option.native;
      if (switcher) switcher.value = activeLanguage;
    }

    function selectLanguage(option) {
      window.I18n.setLanguage(option.code).then(() => {
        updateActiveLabel();
        closeMenu();
        trigger && trigger.focus();
      });
    }

    function renderOptions(query) {
      if (!list) return;
      const normalizedQuery = normalizeSearch(query);
      filteredOptions = languageOptions.filter((option) => {
        const searchable = normalizeSearch(`${option.english} ${option.native} ${option.code}`);
        return !normalizedQuery || searchable.includes(normalizedQuery);
      });
      activeIndex = 0;
      list.replaceChildren();

      if (!filteredOptions.length) {
        const empty = document.createElement("li");
        empty.className = "px-3 py-3 text-sm text-slate-500";
        empty.textContent = translate("language.noResults");
        list.appendChild(empty);
        return;
      }

      filteredOptions.forEach((option, index) => {
        const item = document.createElement("li");
        item.id = `language-option-${option.code}`;
        item.className = "cursor-pointer rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-blue-50";
        item.setAttribute("role", "option");
        item.setAttribute("aria-selected", String(option.code === activeLanguage));
        item.textContent = option.native;
        item.dataset.index = String(index);
        item.addEventListener("mousemove", () => setActiveIndex(index));
        item.addEventListener("mousedown", (event) => event.preventDefault());
        item.addEventListener("click", () => selectLanguage(option));
        list.appendChild(item);
      });
      setActiveIndex(0);
    }

    function setActiveIndex(index) {
      if (!list || !filteredOptions.length) return;
      activeIndex = Math.max(0, Math.min(filteredOptions.length - 1, index));
      Array.from(list.querySelectorAll("[role=\"option\"]")).forEach((item, itemIndex) => {
        const active = itemIndex === activeIndex;
        item.classList.toggle("bg-blue-50", active);
        item.classList.toggle("text-electric", active);
        item.setAttribute("aria-selected", String(active));
      });
      const activeItem = list.querySelector(`[data-index="${activeIndex}"]`);
      activeItem && activeItem.scrollIntoView({ block: "nearest" });
    }

    if (switcher) switcher.value = initialLanguage;
    if (search) search.addEventListener("input", () => renderOptions(search.value));
    if (trigger) trigger.addEventListener("click", () => menu && !menu.hidden ? closeMenu() : openMenu());
    if (search) search.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeMenu();
        trigger && trigger.focus();
      } else if (event.key === "ArrowDown") {
        event.preventDefault();
        setActiveIndex(activeIndex + 1);
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        setActiveIndex(activeIndex - 1);
      } else if (event.key === "Enter" && filteredOptions.length) {
        event.preventDefault();
        selectLanguage(filteredOptions[activeIndex]);
      }
    });
    document.addEventListener("click", (event) => {
      if (menu && trigger && !menu.contains(event.target) && !trigger.contains(event.target)) closeMenu();
    });

    window.addEventListener("fitlink-language-changed", updateActiveLabel);
    await window.I18n.setLanguage(initialLanguage);
    updateActiveLabel();
  });
})();
