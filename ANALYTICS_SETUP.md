# Listening-room analytics

## Status

The source is ready, but visitor collection is **disabled** because the current public `analytics-config.js` contains an empty site code. No GoatCounter account or endpoint was created or invented. No live visitor data has been collected or verified during implementation.

Activation needs only the **public site code from Nick's own GoatCounter account**. This is the part before `.goatcounter.com` in the account's address. Enter that code in `analytics-config.js`; never place an API key in client-side code. Keep collection of individual pageviews disabled in the account settings, so the dashboard remains aggregate.

## Integration

Load `tmc-analytics.js` and then `study-analytics.js` with `defer`. The first script reads `analytics-config.js` automatically. The second attaches to `audio#study-audio` and uses `window.tmcAnalyticsEvent(name)`. No private credentials are needed by the website.

For file and wider-site links, use one of these `data-tmc-event` values:

| Value | Meaning |
| --- | --- |
| `volume-01-pdf-open` | Open the listening document |
| `volume-01-pdf-download` | Select the PDF download link |
| `volume-01-site-explore` | Follow a link to the wider TMC website |

The automatic timestamped notes and read-only progress bar do not generate analytics events; listening-note text and exact timestamps are not transmitted.

## What the dashboard can show

- Page views and referring origins, with query strings removed. The established `source=research-pdf` link is recorded as the fixed source label `Research PDF`.
- Playback started, once per page visit.
- At least 1, 5, 15 or 25 minutes of advancing, unmuted browser playback, once per threshold per page visit.
- PDF-open, PDF-download-link and wider-site-link selections, each once per page visit.

Listening totals use elapsed playback, rather than the player's position. The displayed timeline is read-only. The analytics code also rejects unexpected playhead jumps, so they cannot count as minutes heard. Pauses, buffering and muted playback do not add time. Background playback may count if the browser keeps playing the audio. At changed playback rates, milestones measure real playback time rather than accelerated content duration.

These are browser interaction counts, not proof of attention or completed downloads. Individual listening histories, precise playhead positions, listener names, and custom tracking IDs are not sent. Native looping is retained for playback quality; no loop-completion metric is inferred from a negative time jump because an ordinary seek could create the same signal.

## Privacy and reliability

An empty or malformed site code, Do Not Track, or Global Privacy Control disables the remote analytics script. Queued events are memory-only and discarded when tracking is disabled or blocked. The event API accepts only fixed public event names and titles. Tracking does not delay or gate the player, document or links. Browser blockers may reduce counts.

GoatCounter's documentation explains that its normal statistics are aggregate and that it uses transient in-memory information to deduplicate visitors. Do not describe the network request as sending no IP address: the service receives network requests but says it does not retain visitor IP addresses in its statistics database. Account-level settings still need to match this site's aggregate-only intention.

## Verification completed

The focused implementation tests passed without network requests. They covered forward seeks, large jumps without seeking events, pauses, buffering, mute/unmute, playback-rate changes, loop-position wraps, milestone deduplication, empty-code disabling, DNT/GPC disabling, event-name filtering, early-event queueing, stripped query strings/referrer paths and script-load failure. JavaScript syntax was checked separately. No test events were sent to a real analytics account.

Once the real code is supplied and published, verify the page and one deliberate playback/link event in the account dashboard. This is the outstanding end-to-end check.

## WAV hosting

The final WAV is 471,705,292 bytes, above GitHub's 100 MiB normal-Git file limit. Keep the audio out of Git history. The existing plan uses a GitHub Release attachment, while the smaller PDF is hosted on the same origin as the page. The actual release URL and browser seeking/range behavior must be verified after upload; a generated or guessed URL is not evidence that the asset exists.

## Primary documentation checked on 30 November 2026

- GoatCounter JavaScript API: https://www.goatcounter.com/help/js
- GoatCounter event API: https://www.goatcounter.com/help/events
- GoatCounter privacy and default aggregate behavior: https://www.goatcounter.com/help/privacy
- GitHub file limits: https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github
- GitHub Pages limits: https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits

The existing repository's `LISTENING_ROOM.md`, `analytics-config.js`, `tmc-analytics.js` and `study-downloads.js` were inspected before implementation.
