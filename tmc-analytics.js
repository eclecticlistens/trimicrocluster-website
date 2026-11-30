/* Optional aggregate analytics. An empty public site code sends no tracking requests. */
(function () {
  "use strict";
  if (window.__tmcAnalyticsInstalled) return;
  window.__tmcAnalyticsInstalled = true;

  const titles = Object.freeze({
    "volume-01-play-start": "Volume 01: playback began",
    "volume-01-play-60s": "Volume 01: 1 minute of playback",
    "volume-01-play-300s": "Volume 01: 5 minutes of playback",
    "volume-01-play-900s": "Volume 01: 15 minutes of playback",
    "volume-01-play-1500s": "Volume 01: 25 minutes of playback",
    "volume-01-loop-on": "Volume 01: loop enabled",
    "volume-01-loop-off": "Volume 01: loop disabled",
    "volume-01-pdf-open": "Volume 01: open listening PDF",
    "volume-01-pdf-download": "Volume 01: PDF download link selected",
    "volume-01-wav-download": "Volume 01: WAV download link selected",
    "volume-01-site-explore": "Volume 01: explore the wider website"
  });
  const pending = [];
  let state = "pending";
  const optedOut = navigator.doNotTrack === "1" || window.doNotTrack === "1" || navigator.globalPrivacyControl === true;

  // Only fixed event names and titles leave the page. No listening-note text, timestamps or listener IDs.
  window.tmcAnalyticsEvent = function (name) {
    if (!Object.prototype.hasOwnProperty.call(titles, name) || state === "disabled" || state === "blocked") return false;
    const event = { path: name, title: titles[name], event: true, no_session: true, referrer: "" };
    if (state === "active" && window.goatcounter && typeof window.goatcounter.count === "function") {
      window.goatcounter.count(event);
      return true;
    }
    if (pending.length < 64) pending.push(event);
    return true;
  };
  window.tmcAnalyticsStatus = function () { return state; };

  function disable(nextState) {
    state = nextState;
    pending.length = 0;
  }
  if (optedOut) { disable("disabled"); return; }

  function start() {
    const code = String(window.TMC_ANALYTICS_CODE || "").trim();
    if (!/^[a-z0-9][a-z0-9-]{1,60}$/.test(code)) { disable("disabled"); return; }
    state = "loading";
    const path = location.pathname.replace(/\/index\.html$/, "/");
    let referrer = "";
    if (new URLSearchParams(location.search).get("source") === "research-pdf") referrer = "Research PDF";
    else {
      try { referrer = document.referrer ? new URL(document.referrer).origin : ""; }
      catch (_) { referrer = ""; }
    }
    window.goatcounter = {
      no_onload: true,
      no_events: true,
      endpoint: "https://" + code + ".goatcounter.com/count",
      path: path,
      referrer: referrer
    };
    const script = document.createElement("script");
    script.src = "https://gc.zgo.at/count.js";
    script.async = true;
    script.onload = function () {
      if (!window.goatcounter || typeof window.goatcounter.count !== "function" || typeof window.goatcounter.url !== "function") { disable("blocked"); return; }
      // GoatCounter includes location.search separately from path; strip it before transport.
      const buildURL = window.goatcounter.url;
      window.goatcounter.url = function (vars) {
        const raw = buildURL.call(window.goatcounter, vars);
        if (!raw) return raw;
        try {
          const url = new URL(raw);
          url.searchParams.delete("q");
          return url.toString();
        } catch (_) { return undefined; }
      };
      state = "active";
      window.goatcounter.count({ path: path, title: document.title, referrer: referrer, event: false });
      pending.splice(0).forEach(function (event) { window.goatcounter.count(event); });
    };
    script.onerror = function () { disable("blocked"); };
    document.head.appendChild(script);
  }

  if (typeof window.TMC_ANALYTICS_CODE !== "undefined") start();
  else {
    const config = document.createElement("script");
    config.src = "analytics-config.js";
    config.async = true;
    config.onload = start;
    config.onerror = function () { disable("disabled"); };
    document.head.appendChild(config);
  }
}());
