// Traduzione del sito in oltre 100 lingue tramite Google Traduttore.
// Lo script di Google viene caricato solo quando il visitatore sceglie una lingua diversa dall'italiano.
(function () {
  const LINGUE = ("af sq am ar hy az eu be bn bs bg ca ceb zh-CN zh-TW co hr cs da nl en eo et fi fr fy gl ka de el " +
    "gu ht ha haw iw hi hmn hu is ig id ga ja jw kn kk km rw ko ku ky lo la lv lt lb mk mg ms ml mt mi mr mn my " +
    "ne no ny or ps fa pl pt pa ro ru sm gd sr st sn sd si sk sl so es su sw sv tl tg ta tt te th tr tk uk ur ug " +
    "uz vi cy xh yi yo zu").split(" ");
  const PRIMA = ["en", "es", "fr", "de", "pt"]; // lingue in cima alla lista
  const BCP = { iw: "he", jw: "jv" };           // codici Google → codici standard

  function nativeName(code) {
    const std = BCP[code] || code;
    try {
      const n = new Intl.DisplayNames([std], { type: "language" }).of(std);
      if (n && n !== std) return n.charAt(0).toLocaleUpperCase(std) + n.slice(1);
    } catch {}
    return code;
  }

  function current() {
    const m = document.cookie.match(/(?:^|;\s*)googtrans=\/it\/([^;]+)/);
    return m ? decodeURIComponent(m[1]) : "it";
  }

  function setLang(code) {
    const host = location.hostname;
    const kill = "googtrans=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/";
    document.cookie = kill;
    if (host.includes(".")) {
      document.cookie = `${kill}; domain=${host}`;
      document.cookie = `${kill}; domain=.${host}`;
    }
    if (code !== "it") document.cookie = `googtrans=/it/${code}; path=/`;
    location.reload();
  }

  // Menu lingue
  const sel = document.getElementById("lang-select");
  const lang = current();
  const rest = LINGUE.filter((c) => !PRIMA.includes(c))
    .map((c) => [c, nativeName(c)])
    .sort((a, b) => a[1].localeCompare(b[1]));
  const opts = [["it", "Italiano"], ...PRIMA.map((c) => [c, nativeName(c)]), ...rest];
  for (const [code, name] of opts) {
    const o = document.createElement("option");
    o.value = code;
    o.textContent = name;
    sel.appendChild(o);
  }
  sel.value = LINGUE.includes(lang) ? lang : "it";
  sel.addEventListener("change", () => setLang(sel.value));

  // Carica Google Traduttore solo se serve
  if (lang !== "it") {
    window.googleTranslateElementInit = function () {
      new google.translate.TranslateElement({ pageLanguage: "it", autoDisplay: false }, "google_translate_element");
    };
    const s = document.createElement("script");
    s.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
    s.async = true;
    document.head.appendChild(s);
    return;
  }

  // Suggerimento per chi ha il browser in un'altra lingua
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch {} },
  };
  const pref = (navigator.language || "it").toLowerCase();
  let target = pref.split("-")[0];
  if (target === "zh") target = pref.includes("tw") || pref.includes("hant") ? "zh-TW" : "zh-CN";
  if (target === "he") target = "iw";
  if (target === "nb" || target === "nn") target = "no";
  if (target === "it" || !LINGUE.includes(target) || store.get("lz-lang-dismissed")) return;

  const toast = document.getElementById("lang-toast");
  toast.innerHTML = `<span>Translate this site into <strong></strong>?</span>
    <button class="btn btn-scuro" type="button" data-act="yes"></button>
    <button class="close" type="button" aria-label="Close" data-act="no">×</button>`;
  toast.querySelector("strong").textContent = nativeName(target);
  toast.querySelector('[data-act="yes"]').textContent = nativeName(target);
  toast.hidden = false;
  toast.addEventListener("click", (e) => {
    const act = e.target.dataset.act;
    if (act === "yes") setLang(target);
    if (act === "no") { store.set("lz-lang-dismissed", "1"); toast.hidden = true; }
  });
})();
