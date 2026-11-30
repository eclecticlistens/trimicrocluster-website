/* Random-entry WAV playback with read-only time and automatic listening notes. */
(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const audio = $("study-audio"), player = $("study-player"), play = $("study-play");
  if (!audio || !player || !play) return;
  const config = window.TMC_STUDY || {};
  const progress = $("study-progress"), elapsed = $("study-elapsed"), total = $("study-duration");
  const status = $("study-asset-status"), retry = $("study-retry"), frame = $("study-pdf-frame");
  const pdfOpen = $("study-pdf-open"), follow = $("study-follow"), markers = $("study-markers"), cueList = $("study-cue-list");
  const cueTitle = $("study-cue-title"), cueText = $("study-cue-text"), cueTime = $("study-cue-time");
  const cueStatus = $("study-cue-status"), cueContext = $("study-cue-context"), cuePage = $("study-cue-page");
  let duration = Number(config.duration) || 1637.8653333333334;
  let cues = [], currentCue = null, following = true, entryTime = null, ready = false, positioning = false;
  let failed = false, cueTimingValid = true, loadTimer = null;

  function safeURL(value) {
    if (!value) return null;
    try { const url = new URL(String(value), location.href); return /^https?:$/.test(url.protocol) ? url.href : null; }
    catch (_) { return null; }
  }
  function timeLabel(value) {
    const seconds = Math.max(0, Math.floor(Number(value) || 0));
    return String(Math.floor(seconds / 60)).padStart(2, "0") + ":" + String(seconds % 60).padStart(2, "0");
  }
  function readableTime(value) {
    const seconds = Math.max(0, Math.floor(value || 0));
    return Math.floor(seconds / 60) + " minutes " + seconds % 60 + " seconds";
  }
  function setStatus(text) { if (status.textContent !== text) status.textContent = text; }
  function clearLoadTimer() { if (loadTimer !== null) { clearTimeout(loadTimer); loadTimer = null; } }
  function watchLoading() {
    clearLoadTimer();
    loadTimer = setTimeout(() => fail("The recording is taking longer to load. Press Try again to load your starting point."), 30000);
  }
  const audioUrl = safeURL(config.audioUrl), pdfUrl = safeURL(config.pdfUrl), cuesUrl = safeURL(config.cuesUrl);

  function cueAt(time) {
    let found = null;
    for (const cue of cues) { if (cue.time <= time + .04) found = cue; else break; }
    return found;
  }
  function renderCue(cue, time) {
    if (!cue || !cueTimingValid) return;
    if (!currentCue || currentCue.id !== cue.id) {
      currentCue = cue;
      cueTitle.textContent = cue.title; cueText.textContent = cue.text;
      cueTime.textContent = cue.displayTime || timeLabel(cue.time);
      const context = [cue.subsystem, cue.layer].filter(Boolean).join(" · ");
      cueContext.textContent = context; cueContext.hidden = !context;
      const page = Number(cue.pdfPage);
      cuePage.hidden = !(pdfUrl && Number.isInteger(page) && page > 0 && page <= Number(config.pdfPages || 1000));
      cuePage.textContent = "In the companion PDF · page " + page;
      cueList.querySelectorAll("li[data-cue-id]").forEach(item => item.setAttribute("aria-current", String(item.dataset.cueId === cue.id)));
    }
    cueStatus.textContent = !following ? "Note held for reading" : time <= cue.end ? "At this point" : "Most recent listening note";
  }
  function updateTime() {
    const time = positioning ? entryTime : audio.currentTime || 0;
    total.textContent = timeLabel(duration);
    if (entryTime === null) return;
    elapsed.textContent = timeLabel(time); progress.value = time; progress.max = duration;
    progress.setAttribute("aria-valuetext", readableTime(time) + " of " + readableTime(duration));
    const cue = cueAt(time);
    if (following) renderCue(cue, time);
    markers.querySelectorAll("span[data-cue-id]").forEach(marker => marker.setAttribute("aria-current", String(Boolean(cue && marker.dataset.cueId === cue.id))));
  }
  function fail(message) {
    clearLoadTimer();
    failed = true; ready = false; positioning = false; play.disabled = true;
    player.setAttribute("aria-busy", "false"); retry.hidden = false;
    setStatus(message);
  }
  function prepareEntry() {
    if (!Number.isFinite(audio.duration) || audio.duration <= 2) {
      fail("The recording metadata could not be read. Please try again."); return;
    }
    duration = audio.duration;
    cueTimingValid = Math.abs(duration - Number(config.duration)) < .5;
    if (!cueTimingValid) {
      fail("The recording does not match this listening edition. Please try again later."); return;
    }
    if (entryTime === null) {
      const margin = Math.min(5, duration / 4);
      entryTime = margin + Math.random() * (duration - margin * 2);
    }
    ready = false; positioning = true; play.disabled = true;
    watchLoading();
    setStatus("Finding your starting point…");
    try { audio.currentTime = entryTime; }
    catch (_) { fail("The recording could not open at its starting point. Please try again."); }
    updateTime();
  }
  function confirmEntry() {
    if (!positioning || audio.seeking || audio.readyState < 2) return;
    if (Math.abs(audio.currentTime - entryTime) > .25) {
      fail("The starting point could not be reached. Please try again."); return;
    }
    clearLoadTimer();
    positioning = false; ready = true; failed = false; play.disabled = false;
    player.setAttribute("aria-busy", "false"); retry.hidden = true;
    setStatus("Your entry point is " + timeLabel(audio.currentTime) + ". Press Listen to join.");
    updateTime();
  }
  function startPlaying() {
    // Never play from 00:00 while the random seek is still pending.
    if (!ready || positioning || failed) return;
    const request = audio.play();
    if (request && request.catch) request.catch(error => {
      if (error.name === "AbortError") return;
      play.textContent = "Listen";
      setStatus("Press Listen to join the recording at " + timeLabel(audio.currentTime) + ".");
    });
  }
  function renderMarkers() {
    markers.replaceChildren(); cueList.replaceChildren();
    let previousTime = -100, row = 0;
    cues.forEach(cue => {
      row = cue.time - previousTime < duration * .025 ? 1 - row : 0; previousTime = cue.time;
      const marker = document.createElement("span"); marker.className = "cue-marker";
      marker.dataset.cueId = cue.id; marker.dataset.row = String(row);
      marker.style.left = Math.min(100, cue.time / duration * 100) + "%";
      marker.title = (cue.displayTime || timeLabel(cue.time)) + ": " + cue.title; markers.appendChild(marker);
      const item = document.createElement("li"), time = document.createElement("time"), title = document.createElement("span");
      item.className = "cue-list-item"; item.dataset.cueId = cue.id;
      time.textContent = cue.displayTime || timeLabel(cue.time); time.dateTime = "PT" + Math.floor(cue.time) + "S";
      title.textContent = cue.title; item.append(time, title); cueList.appendChild(item);
    });
    $("study-cue-count").textContent = "(" + cues.length + ")"; updateTime();
  }

  play.addEventListener("click", () => { if (audio.paused) startPlaying(); else audio.pause(); });
  follow.addEventListener("click", () => {
    following = !following;
    follow.textContent = following ? "Hold this note" : "Follow playback";
    if (following) updateTime(); else cueStatus.textContent = "Note held for reading";
    if (!audio.paused) setStatus(following ? "Playing continuously · the notes follow the recording." : "Playing continuously · this note is held for reading.");
  });
  retry.addEventListener("click", () => {
    failed = false; ready = false; positioning = false; retry.hidden = true; play.disabled = true;
    player.setAttribute("aria-busy", "true"); setStatus("Loading the recording…"); watchLoading(); audio.load();
  });
  audio.addEventListener("loadedmetadata", prepareEntry);
  audio.addEventListener("seeked", () => {
    confirmEntry();
    updateTime();
  });
  audio.addEventListener("loadeddata", confirmEntry);
  audio.addEventListener("canplay", confirmEntry);
  audio.addEventListener("playing", () => {
    play.textContent = "Pause"; play.setAttribute("aria-label", "Pause the recording");
    player.setAttribute("aria-busy", "false"); setStatus(following ? "Playing continuously · the notes follow the recording." : "Playing continuously · this note is held for reading.");
  });
  audio.addEventListener("pause", () => {
    play.textContent = "Listen"; play.setAttribute("aria-label", "Resume the recording");
    if (!failed) setStatus("Paused at " + timeLabel(audio.currentTime) + ". Listen resumes here.");
  });
  audio.addEventListener("waiting", () => { if (!audio.paused) setStatus("Loading audio at " + timeLabel(audio.currentTime) + "…"); });
  audio.addEventListener("timeupdate", updateTime);
  audio.addEventListener("error", () => fail("The recording could not load. Please try again."));

  if (pdfUrl) {
    pdfOpen.href = pdfUrl; pdfOpen.hidden = false;
    frame.src = pdfUrl + "#view=FitH"; frame.hidden = false;
    $("study-pdf-placeholder").hidden = true; $("study-pdf-help").hidden = false;
    if (Number(config.pdfPages) > 0) $("study-pdf-label").textContent = "Illustrated companion · " + config.pdfPages + " pages";
    const link = document.createElement("a"); link.href = pdfUrl; link.textContent = "Download PDF";
    link.setAttribute("download", ""); link.dataset.tmcEvent = "volume-01-pdf-download"; $("study-downloads").appendChild(link);
  } else $("study-pdf-placeholder").textContent = "The listening PDF is not available yet.";
  if (audioUrl) { audio.controls = false; audio.loop = true; watchLoading(); audio.src = audioUrl; }
  else fail("The recording is not available yet.");

  if (cuesUrl) fetch(cuesUrl, { credentials: "same-origin" }).then(response => {
    if (!response.ok) throw new Error("Cue file unavailable");
    return response.json();
  }).then(data => {
    if (!Array.isArray(data.cues)) throw new Error("Cue data unavailable");
    cues = data.cues.filter(cue => Number.isFinite(cue.time) && cue.time >= 0 && cue.time < duration && typeof cue.title === "string" && typeof cue.text === "string").map((cue, index) => ({
      id: String(cue.id || "cue-" + index), time: cue.time, end: Number.isFinite(cue.end) ? Math.max(cue.time, cue.end) : cue.time + 25,
      displayTime: typeof cue.displayTime === "string" ? cue.displayTime : timeLabel(cue.time), title: cue.title, text: cue.text,
      subsystem: typeof cue.subsystem === "string" ? cue.subsystem : "", layer: typeof cue.layer === "string" ? cue.layer : "", pdfPage: cue.pdfPage
    })).sort((a, b) => a.time - b.time);
    renderMarkers();
  }).catch(() => {
    cueStatus.textContent = "Listening guide"; cueTitle.textContent = "Read alongside the recording";
    cueText.textContent = "The automatic notes could not load. The same listening moments are available in the PDF.";
    follow.hidden = true; $("study-cue-details").hidden = true;
  });
  updateTime();
}());
