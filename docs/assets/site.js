/* Nanotune site: AdSense banners and the footer year.
 *
 * SETUP: replace the placeholders in CONFIG with your own AdSense values
 * (AdSense > Ads > By ad unit > create two "Display ads" units).
 * While CONFIG still holds placeholders no ad code is loaded and no ad boxes are shown.
 * Open the page with ?preview=ads to see where the ads will appear.
 */
(() => {
  "use strict";

  const CONFIG = {
    adsense: {
      client: "ca-pub-1235083363799232",
      slots: {
        top: "9812214604",     // banner below the hero
        bottom: "9812214604"   // banner after the download section / end of articles (same unit)
      }
    }
  };

  const clientOk = /^ca-pub-\d{10,20}$/.test(CONFIG.adsense.client);
  const slotOk = (s) => /^\d{6,}$/.test(s) && !/^0+$/.test(s);
  const preview = new URLSearchParams(location.search).get("preview") === "ads";

  let adScriptRequested = false;
  function loadAdScript() {
    if (adScriptRequested || !clientOk) return;
    adScriptRequested = true;
    // The page already carries the AdSense snippet in its <head>; only add it when it is missing.
    if (document.querySelector('script[src*="adsbygoogle.js"]')) return;
    const s = document.createElement("script");
    s.async = true;
    s.crossOrigin = "anonymous";
    s.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + encodeURIComponent(CONFIG.adsense.client);
    document.head.appendChild(s);
  }

  document.querySelectorAll(".ad[data-ad]").forEach((box) => {
    const slot = CONFIG.adsense.slots[box.dataset.ad];
    const ins = box.querySelector("ins");

    if (!preview && clientOk && slotOk(slot)) {
      ins.dataset.adClient = CONFIG.adsense.client;
      ins.dataset.adSlot = slot;
      loadAdScript();
      // When Google has no ad to show (for example before the site is approved) it marks the unit as "unfilled":
      // remove the labelled box instead of leaving an empty frame on the page.
      new MutationObserver(() => {
        if (ins.dataset.adStatus === "unfilled") box.remove();
      }).observe(ins, { attributes: true, attributeFilter: ["data-ad-status"] });
      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      } catch (e) {
        /* ad blockers or a failed script must never break the page */
      }
    } else if (preview) {
      box.classList.add("ad--preview");
      if (ins) ins.remove();
      const p = document.createElement("span");
      p.textContent = "Espacio publicitario · " + box.dataset.ad;
      box.querySelector(".ad-inner").appendChild(p);
    } else {
      box.remove(); // not configured: show nothing instead of an empty box
    }
  });

  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
})();
