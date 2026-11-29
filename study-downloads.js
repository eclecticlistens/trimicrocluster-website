/* Show only assets from the public, specifically named listening-edition release.
   No media is fetched until the listener chooses to play or download it. */
(function () {
  "use strict";
  var status = document.getElementById("study-asset-status");
  var downloads = document.getElementById("study-downloads");
  var audio = document.getElementById("study-audio");
  if (!status || !downloads || !audio) return;
  var repo = "eclecticlistens/trimicrocluster-website";
  var tag = "studies-in-algorithmic-composition-vol-01";
  var names = {
    pdf: "TMC_Studies_in_Algorithmic_Composition_Vol_01_Listening_Edition.pdf",
    wav: "TMC_Studies_in_Algorithmic_Composition_Vol_01_Take_01.wav",
    mp3: "TMC_Studies_in_Algorithmic_Composition_Vol_01_Take_01.mp3"
  };
  var releasePrefix = "https://github.com/" + repo + "/releases/download/" + tag + "/";
  function validAsset(assets, name) {
    return assets.find(function (a) {
      return a.name === name && a.state === "uploaded" && a.size > 0 &&
        a.browser_download_url === releasePrefix + encodeURIComponent(name);
    });
  }
  function addLink(label, url) {
    var a = document.createElement("a");
    a.href = url;
    a.textContent = label;
    downloads.appendChild(a);
    downloads.hidden = false;
  }
  function archiveLink() {
    addLink("Publication downloads archive", "https://github.com/" + repo + "/releases");
  }
  fetch("https://api.github.com/repos/" + repo + "/releases/tags/" + tag, {
    credentials: "omit",
    headers: { "Accept": "application/vnd.github+json" }
  }).then(function (response) {
    if (!response.ok) throw Error("Release is not available");
    return response.json();
  }).then(function (release) {
    if (release.draft || release.tag_name !== tag || !Array.isArray(release.assets)) throw Error("Release is not published");
    var pdf = validAsset(release.assets, names.pdf);
    var wav = validAsset(release.assets, names.wav);
    var mp3 = validAsset(release.assets, names.mp3);
    if (pdf) addLink("Read / download the illustrated PDF", pdf.browser_download_url);
    if (wav) addLink("Download original WAV", wav.browser_download_url);
    if (wav || mp3) {
      audio.src = (mp3 || wav).browser_download_url;
      audio.hidden = false;
      audio.addEventListener("error", function () {
        audio.hidden = true;
        status.textContent = "Streaming is unavailable in this browser. Use the original WAV download.";
        status.hidden = false;
      });
    }
    if (pdf && wav) status.textContent = "Listen to the original performance alongside the illustrated research volume. The WAV is the original recording.";
    else if (pdf) status.textContent = "The illustrated research volume is available. The original recording is being prepared for hosting.";
    else if (wav) status.textContent = "The original recording is available. The illustrated publication is being prepared for hosting.";
    else { status.textContent = "The recording and publication are being prepared for hosting."; archiveLink(); }
  }).catch(function () {
    status.textContent = "The original WAV and illustrated PDF are being prepared for hosting, or the downloads archive is temporarily unavailable.";
    archiveLink();
  });
}());
