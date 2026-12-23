// BuddyWidget site: the language (tr / en / ar), shared by every page.
// Picked from ?lang=, then the last choice, then the phone's or browser's languages; else English.
// Texts: elements with data-i18n="key" take window.I18N[lang][key] (HTML) merged over COMMON;
// the legal pages instead show the block with data-lang="<lang>" (site.css).
(function () {
  var SUPPORTED = ["tr", "en", "ar"];
  var KEY = "bw.lang";

  var COMMON = {
    tr: {
      navWidgets: "Widget'lar", navHow: "Nasıl çalışır?", navFaq: "SSS", download: "İndir",
      appStoreSmall: "App Store'dan", appStoreBig: "İndir", playSoon: "Yakında",
      privacy: "Gizlilik Politikası", terms: "Kullanım Koşulları", deletion: "Hesap silme", contact: "İletişim",
      madeWith: "Sevgiyle tasarlandı 💜", home: "Ana sayfa"
    },
    en: {
      navWidgets: "Widgets", navHow: "How it works", navFaq: "FAQ", download: "Download",
      appStoreSmall: "Download on the", appStoreBig: "App Store", playSoon: "Coming soon",
      privacy: "Privacy Policy", terms: "Terms of Use", deletion: "Account deletion", contact: "Contact",
      madeWith: "Made with love 💜", home: "Home"
    },
    ar: {
      navWidgets: "الأدوات", navHow: "كيف يعمل؟", navFaq: "الأسئلة الشائعة", download: "تنزيل",
      appStoreSmall: "حمّله من", appStoreBig: "App Store", playSoon: "قريبًا",
      privacy: "سياسة الخصوصية", terms: "شروط الاستخدام", deletion: "حذف الحساب", contact: "تواصل معنا",
      madeWith: "صُنع بحب 💜", home: "الرئيسية"
    }
  };

  function pick() {
    try {
      var q = new URLSearchParams(location.search).get("lang");
      if (SUPPORTED.indexOf(q) >= 0) return q;
    } catch (e) {}
    try {
      var saved = localStorage.getItem(KEY);
      if (SUPPORTED.indexOf(saved) >= 0) return saved;
    } catch (e) {}
    var langs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || "en"];
    for (var i = 0; i < langs.length; i++) {
      var code = String(langs[i]).slice(0, 2).toLowerCase();
      if (SUPPORTED.indexOf(code) >= 0) return code;
    }
    return "en";
  }

  function apply(lang) {
    var page = (window.I18N && window.I18N[lang]) || {};
    var texts = Object.assign({}, COMMON[lang], page);
    var root = document.documentElement;
    root.lang = lang;
    root.dir = lang === "ar" ? "rtl" : "ltr";
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var t = texts[el.getAttribute("data-i18n")];
      if (t != null) el.innerHTML = t;
    });
    document.querySelectorAll("[data-i18n-alt]").forEach(function (el) {
      var t = texts[el.getAttribute("data-i18n-alt")];
      if (t != null) el.setAttribute("alt", t);
    });
    if (texts.pageTitle) document.title = texts.pageTitle;
    var meta = document.querySelector('meta[name="description"]');
    if (meta && texts.pageDescription) meta.setAttribute("content", texts.pageDescription);
    document.querySelectorAll(".langs button").forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-set-lang") === lang ? "true" : "false");
    });
    // Links between our pages keep the language.
    document.querySelectorAll("a[data-keep-lang]").forEach(function (a) {
      var href = a.getAttribute("href");
      var at = href.indexOf("#");
      var hash = at >= 0 ? href.slice(at) : "";
      var path = (at >= 0 ? href.slice(0, at) : href).split("?")[0];
      a.setAttribute("href", path + "?lang=" + lang + hash);
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll(".langs button").forEach(function (b) {
      b.addEventListener("click", function () {
        var lang = b.getAttribute("data-set-lang");
        try { localStorage.setItem(KEY, lang); } catch (e) {}
        apply(lang);
      });
    });
    var y = document.getElementById("year");
    if (y) y.textContent = String(new Date().getFullYear());
    apply(pick());
  });
})();
