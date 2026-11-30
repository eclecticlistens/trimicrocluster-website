/* Aggregate listening interactions. Seeks do not count as time spent listening. */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory();
  else {
    const api = factory();
    root.TMCStudyAnalytics = api;
    const boot = function () { api.install(root.document, root); };
    if (root.document.readyState === "loading") root.document.addEventListener("DOMContentLoaded", boot, { once: true });
    else boot();
  }
}(typeof window !== "undefined" ? window : this, function () {
  "use strict";
  function bindAudio(audio, emit, now) {
    const milestones = [60, 300, 900, 1500];
    const reached = new Set();
    let heard = 0;
    let previous = null;
    let started = false;
    const clock = now || function () { return performance.now(); };
    const audible = function () {
      return !audio.paused && !audio.seeking && !audio.muted && audio.volume > 0 && audio.readyState >= 2 && audio.playbackRate > 0;
    };
    const baseline = function () { previous = audible() ? { time: audio.currentTime, wall: clock(), rate: audio.playbackRate } : null; };
    function sample() {
      const wallNow = clock();
      const timeNow = audio.currentTime;
      if (audible() && previous) {
        const wall = (wallNow - previous.wall) / 1000;
        const advance = timeNow - previous.time;
        // A long position jump with little wall-clock time is a seek, not playback.
        if (wall >= 0 && advance > 0 && advance <= wall * previous.rate + 0.5) {
          heard += Math.min(wall, advance / previous.rate);
          milestones.forEach(function (seconds) {
            if (heard + 0.001 >= seconds && !reached.has(seconds)) {
              reached.add(seconds);
              emit("volume-01-play-" + seconds + "s");
            }
          });
        }
      }
      previous = audible() ? { time: timeNow, wall: wallNow, rate: audio.playbackRate } : null;
    }
    const handlers = {
      playing: function () { if (!started) { started = true; emit("volume-01-play-start"); } baseline(); },
      timeupdate: sample,
      seeking: function () { previous = null; },
      seeked: baseline,
      pause: function () { previous = null; },
      waiting: function () { previous = null; },
      stalled: function () { previous = null; },
      ended: function () { previous = null; },
      emptied: function () { previous = null; },
      volumechange: baseline,
      ratechange: baseline
    };
    Object.keys(handlers).forEach(function (type) { audio.addEventListener(type, handlers[type]); });
    return {
      getHeardSeconds: function () { return heard; },
      destroy: function () { Object.keys(handlers).forEach(function (type) { audio.removeEventListener(type, handlers[type]); }); }
    };
  }

  function install(document, root) {
    if (document.__tmcStudyAnalyticsInstalled) return;
    document.__tmcStudyAnalyticsInstalled = true;
    const sent = new Set();
    function emit(name) {
      if (typeof root.tmcAnalyticsEvent === "function") root.tmcAnalyticsEvent(name);
    }
    function once(name) {
      if (sent.has(name)) return;
      sent.add(name);
      emit(name);
    }
    const audio = document.getElementById("study-audio");
    if (audio) bindAudio(audio, once, function () { return root.performance.now(); });

    document.addEventListener("click", function (event) {
      const target = event.target && event.target.closest ? event.target.closest("[data-tmc-event]") : null;
      if (!target) return;
      const name = target.getAttribute("data-tmc-event");
      if (/^volume-01-(pdf-open|pdf-download|wav-download|site-explore)$/.test(name)) once(name);
    });
    document.addEventListener("tmc:loop-change", function (event) {
      if (event.detail && typeof event.detail.enabled === "boolean") once("volume-01-loop-" + (event.detail.enabled ? "on" : "off"));
    });
  }
  return { bindAudio: bindAudio, install: install };
}));
