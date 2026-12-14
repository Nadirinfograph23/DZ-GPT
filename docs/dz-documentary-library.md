# DZ DOCUMENTARY — Library expansion

## Agreed editorial taxonomy
The documentary area is organized into six primary categories:
1. Animals and nature
2. Technology and inventions
3. History and civilizations
4. Facts and discoveries
5. Accidents and disasters
6. Engineering and mega-projects

Arabic labels, keyword tags, publisher directory, and exact publisher-owned video entries live in `src/lib/dz-cinema-documentary.js`.

## Initial source directory
- National Geographic Abu Dhabi — Arabic wildlife, science, technology, engineering, travel, culture, investigations, and history.
- Al Jazeera Documentary — Arabic history, culture, science, environment, travel, and human stories.
- DW Documentary Arabic and international — technology, science, nature, history, crime, and society.
- Free Documentary — long-form documentaries.
- FRONTLINE PBS — investigative documentaries.
- PBS NOVA — science and technology.
- Smithsonian Channel — history, nature, and science.

## Playback and rights rules
- Only exact videos published by the rights holder or authorized publisher may be added as title entries.
- Channel pages and playlists are discovery sources, not playable-title records.
- YouTube playback is a publisher player/embed, not a native DZ CINÉMA stream. Publisher ads, regional restrictions, and embedding policy remain in force.
- Do not proxy video bytes through the Cloudflare Worker.
- Do not label a title as playable until the exact video is checked in Algeria and the player path is verified.
- Attribution is retained, but attribution alone does not grant redistribution rights.
- No DRM circumvention, geo-block bypass, or unauthorized mirrors.

## First exact documentary entry
- Al Jazeera Documentary: “حيوانات ترى المستقبل | هل تستطيع الحيوانات التنبؤ بالعواصف والزلازل؟”
- Publisher URL: https://www.youtube.com/watch?v=MU6_ZT5zo_s
- Published: 2025-11-26
- Categories: animals and nature; facts and discoveries.
- This is an exact publisher video record. It is not yet marked as guaranteed playable in Algeria.

## Research references
- National Geographic Abu Dhabi official channel: https://www.youtube.com/@natgeoabudhabime
- Al Jazeera Documentary official channel: https://www.youtube.com/@aljazeeradocumentary
- DW Documentary Arabic: https://www.youtube.com/@dwdocarabia
- DW Documentary: https://www.youtube.com/@DWDocumentary
- Free Documentary: https://www.youtube.com/@FreeDocumentary
- FRONTLINE PBS: https://www.youtube.com/@frontline
- PBS NOVA: https://www.youtube.com/@novapbs
- Smithsonian Channel: https://www.youtube.com/@SmithsonianChannel

## Next implementation stage
Integrate the documentary taxonomy and publisher records into the DZ CINÉMA page, add category chips and search over category keywords, then implement the publisher iframe/player path with strict YouTube host validation. Add more exact video records only after gathering exact publisher video IDs and checking availability in Algeria.
