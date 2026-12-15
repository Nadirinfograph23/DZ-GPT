# DZ VISION — Netflix-inspired visual system

## Selected repository
Primary compatible reference: https://github.com/deepanik/Netflix

Why this was selected:
- MIT license is explicitly declared by the repository.
- React 18 + TypeScript + Vite + Tailwind CSS align with the current DZ-GPT frontend stack.
- The reference documents responsive content rows, movie posters/backdrops, detail/trailer modals, search, hover states, and mobile navigation.
- We are adapting the visual and interaction patterns; we are not importing the full project, its API assumptions, authentication, or deployment configuration.

Secondary UX reference: https://github.com/jposn3r/tv-ui
- Its mobile/web/TV modes, portrait poster tiles, touch-first horizontal rows, detail overlay, and performance-minded rendering are useful design references.
- Its repository currently has no clearly surfaced license in the reviewed repository page, so do not copy or vendor its source files unless a compatible license is confirmed.

## Artwork rules
- Prefer official publisher video thumbnails for exact publisher video entries. YouTube video thumbnails use the publisher's video ID, e.g. `https://i.ytimg.com/vi/VIDEO_ID/hqdefault.jpg`; they are paired with the original publisher watch URL and must remain attributed.
- Prefer official studio posters or explicitly reusable open-license artwork for open films. Keep attribution and license metadata with each title.
- For commercial films/series without a verified poster source, integrate TMDB metadata/artwork only through a configured TMDB API key and follow TMDB attribution and image usage requirements. Do not guess poster paths or hotlink arbitrary image-search results.
- Cards without a verified artwork URL retain the existing gradient fallback; never show a random image that misrepresents the title.
- Lazy-load card artwork, use `object-fit: cover`, and keep readable gradient overlays for title legibility.

## Artwork wired in this change
- “حيوانات ترى المستقبل” — exact Al Jazeera Documentary publisher video thumbnail; source video ID `MU6_ZT5zo_s`.

These are exact video-backed artwork entries, not generic channel thumbnails. Their thumbnails do not prove that the embedded video is available in Algeria.

## UI changes
- Title cards render verified title artwork when available, with a dark cinematic overlay.
- Detail artwork uses the same title-specific image.
- Existing mobile/desktop layout, catalog navigation, favorites, and source verification remain in place.

## Not claimed complete
- No full catalog-wide artwork mapping yet.
- No new TMDB API key or server proxy is introduced.
- No internal player or territory playback test is added by this visual-only change.
- The hero/banner still needs a selected, verified title image and responsive art direction in the next visual pass.


## Hero artwork
- Selecting the hero opens that same catalogue title's detail panel; no playback claim is implied.
- The image is eagerly loaded because it is above the fold; card artwork remains lazy-loaded.


## DZ VISION brand and Arabic animation
- The user-facing product name is DZ VISION. Keep the existing /dz-cinema route and dzc-* CSS identifiers for compatibility; they are internal implementation names, not visible branding.
- The home experience prioritizes documentaries while retaining anime, animation, children's programming, films, and trailers.
- A dedicated Arabic-dubbed animation shelf/section is added. The first exact entry is Spacetoon's official Calimero episode collection.
- Its card and details use the exact YouTube publisher thumbnail derived from video ID 8EUAg8A8HdY; the player remains the official publisher embed.
- Never substitute a channel avatar, unrelated poster, or guessed artwork for a title-specific thumbnail. Keep the existing neutral gradient fallback until matching official/reusable art is found.

- The Arabic animation source shelf also includes the verified official channels Cartoon Network MENA, Nickelodeon Arabia, and Majid Kids. Only exact publisher videos with matching video-ID thumbnails are promoted to title cards; the channel links remain discovery sources.
- Added two Cartoon Network MENA Ben 10 compilation entries with exact official video IDs and matching thumbnail URLs. Their descriptions explicitly identify them as selected episode compilations, not full-series availability.

- Added two exact Majid Kids Arabic full-episode records (Zakia the Smart and Fateen) with publisher video IDs and matching YouTube thumbnails. Their publisher channel is verified; playback remains via the publisher's own player.

## Updated playback decision — YouTube inside DZ VISION
- YouTube-backed documentaries, animation and trailers play inside the DZ VISION detail/player experience through the official YouTube privacy-enhanced embed (youtube-nocookie.com).
- A small non-interactive DZ VISION watermark is rendered as an interface overlay; it does not modify the publisher video, hide YouTube branding/controls, remove ads, or bypass territory and embed restrictions.
- The same player component is used for official trailers and full publisher videos. Direct MP4/HLS remains a separate path only for sources with explicit playback permission.
- The hero uses an exact verified documentary thumbnail. No Blender content is included in the catalogue.