// Lingua del sito. Italiano e francese sono scritti a mano (js/testi.js); le altre usano Google Traduttore,
// caricato solo se il visitatore ne sceglie una. Questo file va eseguito prima degli altri script.
(function () {
  const ALTRE = ("en de es pt sq ar hy az eu be bn bs bg ca zh-CN zh-TW hr cs da nl et fi gl ka el gu iw hi hu is id ga ja kn kk km ko ku " +
    "lo lv lt lb mk ms mt mr mn ne no fa pl pa ro ru gd sr sk sl so sw sv tl ta te th tr uk ur uz vi cy zu").split(" ");
  const STANDARD = { iw: "he" };
  const soloBase = document.currentScript.hasAttribute("data-solo-base");
  const memoria = {
    leggi(k) { try { return localStorage.getItem(k); } catch { return null; } },
    scrivi(k, v) { try { localStorage.setItem(k, v); } catch { /* memoria non disponibile */ } },
  };
  const url = new URL(location.href);
  const browser = (navigator.language || "it").toLowerCase();
  const google = soloBase ? null : (document.cookie.match(/(?:^|;\s*)googtrans=\/it\/([^;]+)/) || [])[1];

  // Ordine: link (?lingua=fr), scelta salvata, lingua del browser.
  const chiesta = url.searchParams.get("lingua") || (google ? "it" : memoria.leggi("lz-lingua")) || browser.slice(0, 2);
  window.LINGUA = chiesta === "fr" ? "fr" : "it";
  document.documentElement.lang = window.LINGUA;

  function nome(codice) {
    const c = STANDARD[codice] || codice;
    try {
      const n = new Intl.DisplayNames([c], { type: "language" }).of(c);
      if (n && n !== c) return n.charAt(0).toLocaleUpperCase(c) + n.slice(1);
    } catch { /* nome non disponibile */ }
    return codice;
  }
  function cambia(codice) {
    const base = codice === "it" || codice === "fr";
    const via = "googtrans=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/";
    document.cookie = via;
    if (location.hostname.includes(".")) for (const d of ["", "."]) document.cookie = `${via}; domain=${d}${location.hostname}`;
    if (!base) document.cookie = `googtrans=/it/${codice}; path=/`;
    memoria.scrivi("lz-lingua", base ? codice : "it");
    if (url.searchParams.has("lingua")) { url.searchParams.delete("lingua"); location.replace(url.href); } else location.reload();
  }

  const menu = document.getElementById("lang-select");
  for (const c of ["it", "fr", ...(soloBase ? [] : ALTRE)]) menu.add(new Option(c === "it" ? "Italiano" : c === "fr" ? "Français" : nome(c), c));
  menu.value = ALTRE.includes(google) && window.LINGUA === "it" ? google : window.LINGUA;
  menu.addEventListener("change", () => cambia(menu.value));
  if (soloBase || window.LINGUA === "fr") return;

  if (google) {
    window.googleTranslateElementInit = () => new google_.TranslateElement({ pageLanguage: "it", autoDisplay: false }, "google_translate_element");
    Object.defineProperty(window, "google_", { get: () => window.google.translate });
    document.head.append(Object.assign(document.createElement("script"), { src: "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit", async: true }));
    return;
  }
  // Proposta a chi ha il browser in un'altra lingua.
  let altra = browser.split("-")[0];
  if (altra === "zh") altra = /tw|hant/.test(browser) ? "zh-TW" : "zh-CN";
  if (altra === "he") altra = "iw";
  if (altra === "nb" || altra === "nn") altra = "no";
  if (!ALTRE.includes(altra) || memoria.leggi("lz-lingua")) return;
  const avviso = document.getElementById("lang-toast");
  const bottone = (testo, classe, fai) => { const b = Object.assign(document.createElement("button"), { type: "button", textContent: testo, className: classe }); b.addEventListener("click", fai); return b; };
  const no = bottone("×", "close", () => { memoria.scrivi("lz-lingua", "it"); avviso.hidden = true; });
  no.setAttribute("aria-label", "Close");
  avviso.append(Object.assign(document.createElement("span"), { textContent: "Translate this site?" }), bottone(nome(altra), "btn btn-scuro", () => cambia(altra)), no);
  avviso.hidden = false;
})();

// Solo sul computer del titolare: compare dopo aver aperto progetti.html una volta.
(() => {
  try { if (localStorage.getItem("lz-titolare") !== "1") return; } catch { return; }
  const barra = document.createElement("div");
  barra.className = "barra-titolare notranslate";
  barra.innerHTML = '<div class="largo"><a href="progetti.html">I miei progetti</a> <a href="risposta.html">Rispondi a un preventivo</a></div>';
  document.body.prepend(barra);
})();
