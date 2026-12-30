(function () {
  // Annual plan: $9.99/year in USD, €9.99/year in European countries.
  // The live Stripe Payment Link has a multi-currency price ($9.99 USD /
  // €9.99 EUR), so Stripe automatically charges the visitor's local currency.
  // Both keys stay available if we ever split into per-currency links.
  var PRICING = {
    usd: {
      price: "$9.99",
      link: "https://buy.stripe.com/3cIcN5bks0TZ8hv3Pm5J600"
    },
    eur: {
      price: "€9.99",
      link: "https://buy.stripe.com/3cIcN5bks0TZ8hv3Pm5J600"
    }
  };

  // EU + EEA + UK + Switzerland and neighbouring European markets.
  var EUROPEAN_REGIONS = {
    AT: 1, BE: 1, BG: 1, HR: 1, CY: 1, CZ: 1, DK: 1, EE: 1, FI: 1, FR: 1,
    DE: 1, GR: 1, HU: 1, IE: 1, IT: 1, LV: 1, LT: 1, LU: 1, MT: 1, NL: 1,
    PL: 1, PT: 1, RO: 1, SK: 1, SI: 1, ES: 1, SE: 1, GB: 1, UK: 1, IS: 1,
    LI: 1, NO: 1, CH: 1, AD: 1, MC: 1, SM: 1, VA: 1, RS: 1, BA: 1, ME: 1,
    MK: 1, AL: 1, MD: 1, UA: 1
  };

  function isEuropean() {
    var tz = "";
    try {
      tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    } catch (e) {}
    if (tz.indexOf("Europe/") === 0) return true;
    if (tz === "Atlantic/Reykjavik" || tz === "Atlantic/Canary" ||
        tz === "Atlantic/Faroe" || tz === "Atlantic/Madeira") return true;

    var langs = navigator.languages && navigator.languages.length
      ? navigator.languages
      : [navigator.language || ""];
    for (var i = 0; i < langs.length; i++) {
      var match = String(langs[i] || "").match(/[-_]([A-Za-z]{2})$/);
      if (match && EUROPEAN_REGIONS[match[1].toUpperCase()]) return true;
    }
    return false;
  }

  function selectedCurrency() {
    var forced = "";
    try {
      forced = (new URLSearchParams(window.location.search).get("currency") || "").toLowerCase();
    } catch (e) {}
    if (forced === "eur" || forced === "usd") return forced;
    return isEuropean() ? "eur" : "usd";
  }

  var currency = selectedCurrency();
  var plan = PRICING[currency];

  // Point every Stripe checkout button at the matching annual Payment Link.
  var buyLinks = document.querySelectorAll('a[href*="buy.stripe.com"]');
  for (var i = 0; i < buyLinks.length; i++) {
    buyLinks[i].setAttribute("href", plan.link);
  }

  // For European visitors, display €9.99 everywhere the page shows $9.99.
  if (currency === "eur") {
    var skip = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEXTAREA: 1, CODE: 1 };
    function swapPriceText(node) {
      if (node.nodeType === 3) {
        if (node.nodeValue && node.nodeValue.indexOf("$9.99") !== -1) {
          node.nodeValue = node.nodeValue.replace(/\$9\.99/g, plan.price);
        }
        return;
      }
      if (node.nodeType !== 1 || skip[node.tagName]) return;
      for (var child = node.firstChild; child; child = child.nextSibling) {
        swapPriceText(child);
      }
    }
    if (document.body) swapPriceText(document.body);
  }
})();
