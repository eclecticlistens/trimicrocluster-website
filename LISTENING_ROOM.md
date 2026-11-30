# Listening room - Volume 01

The homepage uses `_includes/tmc-listening-home.html`. The separate `algorithmic.html` preserves the research overview, credits and existing deep links. The former homepage remains `overview.html`. The landing page contains music, its current listening note and the embedded publication first. Wider website navigation is in the footer.

## Publication files

Host the final 21-page PDF in the website repository at:
`assets/publications/TMC_Studies_in_Algorithmic_Composition_Vol_01_Web_Listening_Edition.pdf`

A same-origin PDF supports inline display. The page also offers Open full PDF and Download PDF for browsers with limited embedded-PDF support.

Attach the unchanged final WAV to public release tag `studies-in-algorithmic-composition-vol-01` using the exact asset name:
`2026-11-30_105826_000.wav`

The publication source is `2026-11-30_105826_000.wav`: 24-bit / 48 kHz stereo PCM, 1637.865333 seconds, 471705292 bytes. Preserve its samples and channel order. Do not transcode to MP3 or add a compressed fallback. The WAV exceeds GitHub's individual repository-file limit, so it belongs in release assets rather than Git history.

`study-config.js` contains only public asset URLs, duration and PDF page count. `assets/publications/take-01-cues.json` provides 13 listening notes on the final WAV clock, with approximately one-second alignment precision. The final Sweep Horns event is omitted from the listening guide because the closing fade leaves too little time for it to make an audible impression.

## Listening behaviour

Each fresh page visit chooses a random nonzero position after the WAV metadata has loaded. Listen remains disabled until the browser confirms that initial seek has completed and audio data is available. A slow initial load offers Try again after 30 seconds; retry retains the selected entry. Clicking Listen begins there; Pause and Listen subsequently resume at the same position. A retry preserves the selected entry. A reload chooses another point.

The performance loops continuously using native audio looping. Elapsed time, total time, the progress bar and timeline markers are display-only. Notes change automatically as playback advances or wraps to the beginning. Hold this note pauses only the explanatory card; Follow playback resumes its automatic updates.

User-approved exclusions: no restart/from-zero button, no seek slider, no clickable timestamps or cue-jump controls, no time query/hash navigation, no native audio controls, no loop-off switch, and no visitor WAV-download button. The browser still needs a user gesture to begin audible playback. The public audio URL is a media source, not access-controlled content.

The PDF timestamps are plain text. The website link in the PDF returns to a new random entry, not a specified timestamp. No audio samples are modified by the player. Its musical end-to-start fade and browser buffering do not promise a perceptually seamless loop.

## Analytics

`analytics-config.js` is configured with Nick’s confirmed public GoatCounter site code `trimicrocluster`; leave it empty to disable all optional analytics. Never put a secret or API key in this public file. The reader observes DNT and GPC. It counts aggregate visits, advancing playback milestones, PDF link clicks and wider-site navigation after activation. Playback counts describe media advancement rather than proof of human attention; a link click does not prove a completed download.

Analytics code and setup notes are maintained separately from the player. The configured account dashboard is https://trimicrocluster.goatcounter.com/.

Do not upload private TMC source, sample packs, engineering archives, workspace files or local preview assets.
