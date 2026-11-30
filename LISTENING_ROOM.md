# Listening room — Volume 01
The homepage uses _includes/tmc-listening-home.html. The separate algorithmic.html preserves the research overview, credits and existing deep links. The former homepage remains overview.html. The landing page contains music and the embedded publication first; all wider website navigation is in its footer.

## Publish the files
Upload the revised 21-page PDF directly to the public website repository at:
assets/publications/TMC_Studies_in_Algorithmic_Composition_Vol_01_Web_Listening_Edition.pdf
A same-origin PDF is required for reliable inline display; the reader also provides a full-document link for browsers (notably mobile Safari) with limited embedded PDF support. A release-only PDF is offered as a download instead.
Create the public release with tag `studies-in-algorithmic-composition-vol-01`, attaching the unchanged WAV as `TMC_Studies_in_Algorithmic_Composition_Vol_01_Take_01.wav`. Optionally add a listening MP3 of the same performance at assets/publications/TMC_Studies_in_Algorithmic_Composition_Vol_01_Take_01.mp3 (under GitHub's file size limit), or to the release with that name. The player requests metadata, selects a random starting point for each new visit, and loops the original recording (or the explicitly labelled listening copy). It attempts audible autoplay where permitted; otherwise Listen starts playback. Pause and Play from 00:00 remain available. No edit is made to the source recording. The audio file's end-to-start join is not guaranteed seamless.
Do not upload private TMC source, sample packs or engineering archives.

## Analytics
GoatCounter is configured with Nick’s confirmed public site code `trimicrocluster` in analytics-config.js. Its dashboard is https://trimicrocluster.goatcounter.com/. Leave empty to disable all analytics. The site honours DNT/GPC, strips query strings from counted paths, and recognises the cover PDF's source=research-pdf referral. The reader tracks aggregate playback start, 1/5/15/30 minute cumulative playback milestones and PDF/audio link clicks. Browser playback is not proof of a person's attention; downloads are link clicks, not proof of a complete file transfer. GitHub release asset download counts are a separate measure.
