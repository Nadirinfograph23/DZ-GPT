# DZ VISION — Documentary library expansion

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

## Channel → playlist discovery workflow

The documentary discovery directory exports `DOCUMENTARY_PLAYLIST_DIRECTORIES` from `src/lib/dz-cinema-documentary.js`. It starts from the official channel and opens that channel's own Playlists tab for:
- Al Jazeera Documentary
- National Geographic Abu Dhabi
- DW Documentary
- PBS Terra

Editorial workflow:
1. Open the official publisher channel.
2. Review its Playlists tab and choose a topic/series playlist.
3. Prefer complete episodes and full-length films; exclude trailers, promos, Shorts, and duplicate uploads.
4. Sort a playlist by newest when discovering new material, then preserve series/episode order when curating a season.
5. Verify each candidate's exact watch URL, video ID, title, language, duration, publication date when available, and matching YouTube thumbnail.
6. Add only exact title records to both the main catalogue and documentary taxonomy; never treat a playlist index as a playable video.
7. Check embed availability in Algeria before presenting an item as playable.

The current playlist directory stores official channel playlist-index URLs, not guessed playlist IDs. The current workflow is a curated discovery path; it does not claim automatic background playlist synchronization.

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


## مصادر وثائقية إضافية موثقة — 14 ديسمبر 2026

- أضيفت قناة PBS Terra الرسمية (`https://www.youtube.com/@pbsterra`) إلى تصنيفات الطبيعة والعلوم والتكنولوجيا والحقائق والكوارث والهندسة، بالاستناد إلى صفحة PBS Digital Studios الرسمية التي تصفها بأنها قناة العلوم والطبيعة التابعة لها، وإلى بيانات قناة YouTube الموثقة.
- أضيفت Free Documentary — History (`https://www.youtube.com/@FreeDocumentaryHistory`) إلى تصنيفي التاريخ والحقائق؛ القناة تعرض نفسها كجزء من شبكة Free Documentary التابعة لـ Quintus Studios. لا تُضاف فيديوهاتها إلى كتالوج التشغيل قبل تثبيت رابط الفيديو الكامل من القناة المالكة.
- هذه إضافات لمصادر اكتشاف فقط؛ لا تعني أن كل فيديو متاح في الجزائر أو قابل للتضمين، ولا تمنح حق إعادة البث أو إزالة الإعلانات.


## قنوات الطبيعة والمحيطات — Free Documentary

- **Free Documentary — Nature**: `https://www.youtube.com/@FreeDocumentaryNature` — أفلام عن الحياة البرية والأنظمة البيئية والحيوانات، ضمن شبكة Quintus Studios.
- **Free Documentary — Ocean**: `https://www.youtube.com/@FreeDocumentaryOcean` — وثائقيات المحيطات والحياة البحرية والبيئات العميقة، ضمن الشبكة نفسها.
- أضيف المصدران إلى فئات الوثائقيات وإلى allowlist فاحص المصادر. تظل روابط القنوات للفهرسة والاكتشاف؛ يجب تسجيل رابط فيديو محدد وصورته من القناة المالكة قبل إدراج أي عنوان كمحتوى قابل للتشغيل.


## عنوان محدد — Free Documentary Nature: بحر باندا

- العنوان: **The Banda Sea: Life in the Deepest Sea on Earth** / «بحر باندا | الحياة في أعمق بحار العالم».
- الناشر: Free Documentary — Nature، قناة موثقة تابعة لشبكة Quintus Studios.
- الفيديو الرسمي: `https://www.youtube.com/watch?v=aHuLeiTBR_U`.
- الصورة المصغرة: `https://i.ytimg.com/vi/aHuLeiTBR_U/hqdefault.jpg`، مشتقة من معرّف الفيديو نفسه.
- التصنيفات: الحيوانات والطبيعة، الحقائق والاكتشافات. الوصف المنشور يتناول بحر باندا في إندونيسيا والحياة البحرية والشعاب وأسماك القرش.
- التشغيل عبر مشغّل الناشر؛ لا يوجد `playbackUrl` داخلي، ولا ادعاء بأن الفيديو متاح في الجزائر قبل اختباره.


## Arabic-dubbed animation — 14 December 2026
- Added a dedicated animation-ar section for Arabic-dubbed cartoons, separate from general animation and Japanese anime.
- Added the official Spacetoon source: https://www.youtube.com/@spacetoonyoutube.
- Added one exact publisher title: كاليميرو | مغامرات الصداقة, official video https://www.youtube.com/watch?v=8EUAg8A8HdY.
- Its thumbnail is the matching publisher image https://i.ytimg.com/vi/8EUAg8A8HdY/hqdefault.jpg; do not replace it with a generic cartoon image.
- This is an official publisher embed, not a redistributed stream. Availability, embedding and ads remain under the publisher's policies and may vary by territory.
- Expand this shelf only with exact official Arabic-dubbed episode/video URLs and matching artwork; channel pages are discovery sources, not title records.

## Expanded Arabic animation publishers — 14 December 2026
- Official discovery channels: Spacetoon (@spacetoonyoutube), Cartoon Network MENA (@CartoonNetworkMENA), Nickelodeon Arabia (@NickelodeonArabia), and Majid Kids (@MajidKids).
- Exact video entries: Spacetoon Calimero collection (8EUAg8A8HdY); Cartoon Network MENA Ben 10 classic compilation (TMIzM9oIZjE); Cartoon Network MENA Ben 10 season-start/end compilation (CqnTLtJN0_8).
- Each title card uses the thumbnail derived from its exact official video ID. The Ben 10 videos are compilations of selected episodes, not a claim that every episode is available.
- All entries use the official publisher embed. Do not proxy video data, bypass DRM/region restrictions, or treat channel membership/availability as a redistribution license.

- Added two exact full-episode records from the verified Majid Kids channel: زكية الذكية | محل الألعاب (x2s2lgMs6II) and فطين | كرات فطين (8NoBhui-Lx4). Each uses the thumbnail generated from its own official video ID.


## Documentary language expansion — 14 December 2026
- Added two verified DW publisher videos: one English documentary on the emerging space-power competition (GC7w_HFW64I) and one Arabic documentary on journalists and German intelligence (sT82OsL0OlQ).
- Added a verified National Geographic Abu Dhabi documentary on the lost worlds of the Mediterranean (IKfy_U2-b5Q).
- Added a verified French-language ARTE documentary, Hackers : L’intimité violée (pmn3RGokZOM), with its publisher's stated replay window through 21 January 2027.
- All four records carry exact publisher URLs, language metadata, and thumbnails derived from the matching video IDs. Playback remains on the publisher's embed; no regional availability is presumed.


## Additional verified Al Jazeera documentaries — 14 December 2026
- **آخر نصف ساعة | ماذا حدث في دمشق ليلة سقوط الأسد؟** — official publisher video: https://www.youtube.com/watch?v=2J1aMpvqfrw; published 13 December 2026; duration 49:07. Categories: history and facts.
- **أكبر إنزال بحري في التاريخ | لماذا عجز هتلر عن صده؟** — official publisher video: https://www.youtube.com/watch?v=CNEB6Xmwyzc; published 9 December 2026; duration 42:09. Categories: history, facts and engineering.
- Both titles were confirmed on the verified Al Jazeera Documentary channel. Each card uses the exact matching thumbnail `https://i.ytimg.com/vi/<videoId>/hqdefault.jpg` and the official publisher embed only. These are catalogue additions, not a claim that playback has been tested in Algeria or that redistribution is permitted.

## Playback and animation update
- Official YouTube documentaries, cartoons, anime and trailers use the shared DZ VISION YouTube player component with a non-interactive DZ VISION watermark overlay.
- The watermark is part of the player interface only; original publisher video, YouTube ads/branding, embed permissions and regional availability remain unchanged.
- Animation discovery must produce exact publisher-owned video records with matching thumbnails. Channel directory links alone are not catalogued as episodes.
- Blender Studio and Blender Open Movies are excluded from the library and source directory by product scope.
## Verified YouTube animation expansion — 14 December 2026
- The visible catalogue now excludes title placeholders that do not have an exact publisher video ID and matching video thumbnail. This prevents source-directory entries from masquerading as playable library items.
- Added official Spacetoon items: Slugterra full-episode stream (CawP1UFWjlI), Hani the Tiger clip (TdbUh7Lu4cU), Saud Rescue Center Part 2 Episode 1 (C8QwGxIwaU4), Adventures Palace Season 6 Episodes 7 and 8 (5VOmTAg4w5c; s6hxR_h5mRY), and Saud Rescue Center Episode 8 (EPkhIJktJYQ).
- Added WB Kids full-episode compilation for Tom & Jerry Gokko and Looney Tunes Gokko (Yijgc5ShFws).
- Each card uses the exact thumbnail derived from its own publisher video ID and opens in the unified DZ VISION YouTube player. Publisher availability and embed permission still need real-device testing in Algeria.

## National Geographic Abu Dhabi — إضافات موثقة
أضيفت حلقتان كاملتان من قناة ناشونال جيوغرافيك أبوظبي الرسمية ضمن «تحقيقات الكوارث الجوية»:
- **الانهيار فوق كاتماندو** — https://www.youtube.com/watch?v=yQ-v7ItXdBM — 42:18 — نُشرت 31 أكتوبر 2026.
- **اضطرابات في ممر الطائرات** — https://www.youtube.com/watch?v=qjrP6A5qvLw — 42:23 — نُشرت 29 سبتمبر 2026.
لكل حلقة معرّف فيديو وصورة مصغرة مشتقة من المعرّف نفسه. الإضافة لا تعني ضمان التضمين أو الإتاحة داخل الجزائر قبل الاختبار.

## دليل صنّاع المحتوى العرب
يصدر الملف `src/lib/dz-cinema-documentary.js` قائمة `ARAB_CREATOR_DIRECTORIES` كدليل اكتشاف منفصل عن ناشري الوثائقيات:
- **Joe HaTTab | جو حطاب** — وثائقيات السفر والشعوب والقصص الإنسانية: https://www.youtube.com/@JoeHattab
- **Khoubai | خُبيب** — صانع محتوى جزائري، رحلات ومغامرات واستكشاف الجزائر وإفريقيا: https://www.youtube.com/@Khoubai
- **Mehdi Chettah | مهدي شطاح** — وثائقيات ميدانية وبلدان وثقافات نادرة الزيارة: https://www.youtube.com/@mehdi_chettah

روابط القنوات وقوائم التشغيل مداخل اكتشاف فقط، وليست بطاقات تشغيل أو تصريحاً بإعادة نشر المحتوى. عند انتقاء فيديو من أحد المبدعين، يجب التأكد من أنه فيديو طويل محدد، ومن عنوانه ومدته وصورته ورابطه الأصلي، ثم إدراجه في الكتالوج بصفته تضميناً من الناشر. لا تُنشأ بطاقات تلقائية من كل فيديو أو Shorts.


واجهة DZ VISION تعرض الآن قسم تنقّل مستقل «المدوّنون العرب» ببطاقات روابط القنوات وقوائم التشغيل، بينما تبقى فيديوهاتهم الفردية خارج كتالوج التشغيل حتى التحقق من كل عنوان. هذا القسم لا ينسخ الفيديوهات ولا يدّعي تشغيلها داخلياً.


## Arabic animation and classic anime discovery — 15 December 2026
- Added a dedicated discovery shelf inside «الرسوم المتحركة بالعربية» for Captain Majid, Detective Conan, Tiger Mask, Senan and Chibi Maruko-chan.
- Captain Majid links to the official channel's playlist index: https://www.youtube.com/@CaptainMajidArabic/playlists. Search metadata confirms a Season 1 playlist with 55 videos, but the indexed playlist ID was not exposed reliably, so the app does not hardcode a guessed playlist ID. The channel description identifies the rights holders; each episode still requires an Algeria embed check.
- Added the verified Spacetoon channel directory: https://www.youtube.com/@SpacetoonYouTube. Its official YouTube descriptions identify it as Spacetoon and feature Detective Conan content; it also promotes Maruko's theme song. These references establish the publisher directory, not a claim that complete episodes for every series are available as public playlists. Tiger Mask and Senan remain targeted discovery searches pending a verified authorized channel.
- This is a discovery directory, not an episode catalogue. A title becomes playable only after its exact video URL, publisher, matching thumbnail, language, duration where available, and embed availability are checked. No unauthorized mirrors, downloads, video proxying, or DRM/region bypass.

- Added three exact Spacetoon publisher videos to the Arabic animation catalogue: Romeo and the Black Brothers episodes 1 and 2, plus Anne of Green Gables (ذات الشعر الأحمر) episode 1. Each has the exact YouTube video ID and matching YouTube thumbnail URL; none has a guessed duration.
- Source evidence: Spacetoon verified publisher uploads at https://www.youtube.com/watch?v=3eS7JevK3Dk, https://www.youtube.com/watch?v=Iont5G3Yv6o, and https://www.youtube.com/watch?v=JMW6ks3HA40. These are publisher-hosted embeds, not redistributed media.

## Classic animation source expansion — 15 December 2026

The Arabic animation discovery shelf now includes five additional requested classics:
- **Tom & Jerry** — WB Kids official channel and playlists. An exact WB Kids compilation was verified: https://www.youtube.com/watch?v=t0Q2otsqC4I. It is a compilation of classic moments, not a claim that every episode is available as an individual full episode.
- **The Pink Panther** — official channel https://www.youtube.com/@pinkpanther and its playlists. The channel description identifies it as the official Pink Panther channel; video language must be checked individually.
- **Al-Manahil (المناهل)** — discovery-only search links plus STARZPLAY's official series listing https://starzplay.com/ar/series/al-manahel/708132904350. A YouTube upload of episode 1 was found on a channel not established as the rights holder, so it was deliberately not made playable.
- **Ask Labiba (اسألوا لبيبة)** — discovery-only search links plus an ArabicCartoon episode index https://arabiccartoon.org/tvshows/إسألوا-لبيبة/. Availability there may require subscription/rental; it is not treated as a free YouTube source.
- **Uncle Wahid (العم وحيد)** — discovery-only until the exact series identity and authorized publisher are resolved. No video IDs or thumbnails were guessed.

The directory UI now shows an optional secondary platform/reference link. Search-only sources remain separate from playable catalogue items. Official YouTube channel discovery does not imply that all content is Arabic, free, embed-enabled, or available in Algeria.

## DZ VISION internal-only playback rule — 15 December 2026

User requirement: viewers must watch inside DZ VISION only. The UI must not expose outbound channel, playlist, or third-party streaming links as viewing alternatives. Discovery-only titles may be shown as "in preparation" / "internal playback only" records, but must not be represented as playable. A catalogue item becomes playable only when it has an exact publisher video ID and matching thumbnail, and the existing DZ VISION player embeds it in-app. Never redirect a viewer to YouTube, STARZPLAY, or another website to watch.

### Newly added official animation videos
- **Tom & Jerry — 85 Years of Tom and Jerry!** — WB Kids verified publisher, video ID `695GrfOHN6o`, English compilation. This is a retrospective compilation, not an Arabic-dubbed episode.
- **Pink Panther — Pink is in Season** — Official Pink Panther verified publisher, video ID `C_IwmjYZnnk`, English compilation of short stories. Not Arabic-dubbed.
Both have exact YouTube publisher thumbnails and are catalogued for the existing embedded DZ VISION player. Regional playback and embed availability still require testing in Algeria. No external viewing link is presented in the app.

- **Katuri (كاتوري)** — Spacetoon verified channel, video ID `IY7cSDUluSY`, Arabic-dubbed compilation published 2026-06-07. The publisher description points to full Katuri episode collections, but this exact video is treated only as a compilation/highlight, not the complete series.

## Further verified WB Kids additions — 15 December 2026

Two additional publisher-confirmed Tom & Jerry videos were added to the main DZ VISION catalogue:
- **The Tom and Jerry Show MARATHON — Seasons 1–4** — video ID `m1juNRRnU2o`, WB Kids verified channel, published 12 September 2026. Publisher description says it covers seasons 1–4; duration reported by a video index is 1:00:53. English audio.
- **Pumpkin Spice — Tom and Jerry Gokko FULL EPISODES** — video ID `NFPo9SRS5hI`, WB Kids publisher, published 30 October 2026, duration 19:16. English audio.

Both use the exact YouTube video thumbnail and the existing DZ VISION embedded player. Neither is represented as Arabic-dubbed. These are separate from the previously added 85-years retrospective compilation and must not be confused with the complete original classic series.

## Cartoon Network MENA Arabic full episodes — 15 December 2026

Two complete episodes from the verified Cartoon Network MENA YouTube publisher were added to the Arabic animation catalogue:
- **Regular Show: The Lost Tapes — Cleaning House** — `DTmvQFVw68I`, published 25 September 2026.
- **Regular Show: The Lost Tapes — Fix the Tape & Skips Party** — `JcvOaWtbPiU`, published 11 May 2026.

The official publisher's metadata identifies the channel as Cartoon Network MENA and describes the uploads as full episodes. Exact thumbnails are generated from the matching video IDs. Both are embedded through the existing DZ VISION player; test availability in Algeria before claiming universal playback.


## Sami the Amateur Scientist — 15 December 2026

Added **سامي هاوي التجارب العلمية** to the Arabic animation/classic-program discovery shelf. Search results include archival uploads from accounts that are not verified rights holders; therefore the entry is search-only and is not added to the playable catalogue. No third-party embed or outbound viewing link is exposed in the app. Add an episode to the internal DZ VISION player only after confirming an authorized publisher and an embed-compatible exact video.

## Expanded documentary publisher shelves — 15 December 2026

Added requested source coverage for the Egyptian AlWathaeqya channel, Quest Arabiya, Animal Planet, HISTORY, Asharq Documentary, Al Jazeera 360, Discovery, RT Arabic, and Shahid's documentary catalogue. Verified YouTube playlist directories are registered for AlWathaeqya, Quest Arabiya, Animal Planet, HISTORY, Asharq Documentary, Al Jazeera 360, and DW Arabic; DW Arabic remains a separate verified publisher source. Discovery and RT Arabic are represented as publisher discovery sources pending confirmation of a suitable current official YouTube playlist; Shahid remains a platform catalogue and is not treated as a public YouTube playlist.

Three exact publisher uploads were added to the playable index: AlWathaeqya's **السادات والمعركة** (`4NbeDiJ6hyM`) and **آخر أيام الجماعة** (`V11-QEIHww8`), plus DW Arabic's **المخاوف من الذكاء الاصطناعي** (`lXobxamMTk8`). Each uses its matching YouTube thumbnail URL and the existing in-app publisher embed. Availability in Algeria and embed permission must still be tested at playback time. No outbound viewing links are exposed in the documentary source panel; source cards are informational and playback remains inside DZ VISION.

Artwork rule: use the exact video thumbnail associated with each video ID; request `maxresdefault` only where the publisher supplies it, with `hqdefault` as the reliable fallback. Never use unrelated poster art or a playlist thumbnail as if it represented an individual film.


## Additional verified Arabic documentary films — 15 December 2026

Two further publisher uploads have been added to the in-app catalogue:
- **يونيو.. ساعات الخلاص** — AlWathaeqya verified publisher video `AU8tFYc8Ioc`, published 24 June 2026. Its exact video thumbnail is used; the duration is left unspecified because it was not confirmed in the indexed metadata.
- **أنا ابنة ستالين** — Asharq Documentary verified publisher video `aXjHZw8SfEY`; the official channel upload and its matching thumbnail were verified. The indexed episode duration is 52:58.

Both records use `publisher-embed` and remain subject to embed and regional availability checks at playback time. No external viewing destination is shown to users.


## Additional DW Arabic documentary additions — 15 December 2026

Two more long-form documentary records from the verified DW Documentary Arabic publisher were added:
- **علم الأدلة الجنائية الحديث في عصر الذكاء الاصطناعي** — video `b4xHD81Iolw`, published 12 July 2026. It covers modern forensic investigation, digital crime-scene reconstruction, and AI-assisted evidence manipulation detection.
- **التعايش مع الحزن.. كيف نعيش بعد فقدان من نحب؟** — video `Fh9LqnSDPdo`, published 15 November 2026. It follows personal and social approaches to bereavement and grief.

Both use exact publisher video IDs and matching `hqdefault` thumbnails, and are routed through the existing in-app publisher embed. Durations were left unspecified because they were not confirmed. Playback and regional availability still require runtime verification in Algeria.


## 2026-12-15 — CINÉMA: إعلانات الأفلام والمسلسلات وعلامة «جديد»

- أضيف قسم مستقل `CINÉMA` إلى التنقل والصفحة الرئيسية، منفصل عن قسم الأفلام الكاملة.
- أضيفت إعلانات ناشرين رسمية محددة بمعرّف فيديو وصورة مطابقة وتاريخ نشر: `How To Train Your Dragon 2` من Universal Pictures (10 ديسمبر 2026)، و`Dune: Part Three` من Warner Bros. (27 أكتوبر 2026). الإعلان لا يُقدّم على أنه الفيلم الكامل.
- أضيف STUDIOCANAL إلى دليل ناشري الإعلانات. دليل المصادر داخل DZ VISION معلوماتي ولا يفتح صفحات مشاهدة خارجية.
- أضيفت علامة «جديد» موحدة إلى بطاقات كل الأقسام للعناوين التي تحمل `publishedAt` ضمن آخر 14 يوماً. عند إضافة فيديو جديد لأي قسم، يمرر تاريخ نشره فتظهر العلامة تلقائياً.
- هذا التحديث يطبق العلامة على البيانات المفهرسة ولا ينفذ مراقبة دورية تلقائية لقنوات YouTube؛ ذلك يتطلب جدولة/مصدر تغذية على Worker، وهو خارج هذا التغيير المعزول.
- التشغيل عبر مشغل DZ VISION المضمّن الرسمي؛ لا تنزيل أو إعادة استضافة أو تجاوز قيود الناشر. إتاحة التشغيل في الجزائر تحتاج اختباراً فعلياً.


## 2026-12-15 — اكتشاف دوري للمحتوى من القنوات الرسمية

- أضيفت مهمة GitHub Actions مجدولة كل ست ساعات مع تشغيل يدوي (`workflow_dispatch`).
- تقرأ المهمة RSS العام لقنوات YouTube الرسمية في دليل الأفلام والرسوم المتحركة والوثائقيات والناشرين، وكذلك قنوات صناع المحتوى العرب والقنوات العربية المعتمدة للرسوم المتحركة، وتجمع المنشورات خلال آخر 14 يوماً. لا تحتاج مفتاح YouTube API.
- تحفظ النتائج في `public/dz-cinema-feed.json` عبر Pull Request آلي قابل للمراجعة، بدلاً من تعديل قائمة التشغيل تلقائياً أو نشر بيانات غير مفحوصة.
- تعرض DZ VISION العناصر المكتشفة ضمن أقسامها كمرشحين مع شارة «قيد المراجعة»؛ لا يمكن فتحها أو حفظها أو تشغيلها حتى مراجعتها واعتمادها. يظل كتالوج التشغيل المعتمد منفصلاً.
- يقتصر فحص القناة على RSS المنشور وبيانات الفيديو الأساسية والصورة المطابقة. لا يثبت RSS أن الفيديو طويل أو كامل أو قابل للتضمين أو متاح في الجزائر؛ لذلك لا ترفع المهمة أي عنصر تلقائياً إلى قائمة التشغيل.
- لا يتفعّل `schedule` أو `workflow_dispatch` إلا بعد دمج ملف سير العمل إلى الفرع الافتراضي للمستودع. لا يحدث أي تشغيل مجدول أو نشر تلقائي قبل ذلك.

- أضيفت ثلاثة إعلانات رسمية أخرى إلى قسم CINÉMA بعد التحقق من القناة ومعرّف الفيديو: Godzilla x Kong: Supernova (Warner Bros., 8 ديسمبر 2026)، وSpider-Man: Beyond the Spider-Verse (Sony Pictures Entertainment, 7 ديسمبر 2026)، إضافة إلى How To Train Your Dragon 2 وDune: Part Three. جميعها إعلانات منفصلة وليست أفلاماً كاملة.


## DZ VISION section consolidation — 18 December 2026
- Arabic-dubbed cartoon videos are now part of the single `animation` / «كرتون» section; the separate `animation-ar` navigation/category has been retired.
- Existing playlist-index and publisher-feed records that still carry the legacy `animation-ar` value are normalized into `animation` by the DZ VISION page, preserving their videos and playback links.
- New playlist-index entries default to `animation` when no section is explicitly provided.
- CINÉMA now includes additional official publisher trailers with their own YouTube IDs and thumbnails; each remains a trailer, not a full film or series episode.


## قسم قصص الأنبياء — 21 ديسمبر 2026
- أضيف رف مستقل داخل صفحة الوثائقيات باسم «قصص الأنبياء | وثائقيات تمثيلية موثّقة».
- الاختيار الرئيسي هو سلسلة «قصص الأنبياء» من محطة مشكاة للإنتاج التاريخي الموثّق؛ صفحة السلسلة الرسمية تعرض الحلقات وتربط كل حلقة بفيديو YouTube محدد.
- أضيف الموسم الأول بترتيب الناشر: آدم، ابنا آدم، إدريس، نوح (جزآن)، هود، صالح — سبع حلقات بروابط فيديو ومعرّفات وصور مصغّرة مطابقة.
- السلسلة تستخدم تمثيلاً فنياً للأحداث وسرداً موثقاً من القرآن وصحيح السنة، مع بيان درجات الأخبار، ومن دون تصوير الأنبياء أو الملائكة.
- كل حلقة مرتبطة بـ `seriesId` و`seasonNumber` و`episodeNumber` لتظهر ضمن صفحة مواسم وحلقات موحدة، والتشغيل عبر مشغّل YouTube الرسمي داخل DZ VISION.
- روابط المصدر: https://www.mishkat.qa/anbiya ، https://www.youtube.com/watch?v=KXpeY-UjGSA ، https://www.youtube.com/watch?v=zOzG09U8lt0 ، https://www.youtube.com/watch?v=6IGIS4ZgLp4 ، https://www.youtube.com/watch?v=ihnrT6Sq4J4 ، https://www.youtube.com/watch?v=jdxfrUgEVSE ، https://www.youtube.com/watch?v=sXGtyfB1hsI ، https://www.youtube.com/watch?v=EI1G1u40FTA
- لا يُفترض أن التضمين أو الإتاحة الجغرافية مضمونة؛ يلزم اختبار التشغيل الفعلي في الجزائر. لا يعاد رفع الفيديو أو تمرير بياناته عبر Worker.


## إصلاح غلاف «دليل المسافر بين الكواكب — المشتري» — 21 ديسمبر 2026
- تم تحديد الفيديو في فهرس قوائم YouTube بالمعرّف `588g6JBGugg`.
- أضيف غلاف بديل عالي الدقة من NASA/Juno يصوّر مركبة Juno فوق المشتري بدلاً من الاعتماد على صورة YouTube المصغرة غير المتاحة.
- الاستثناء محفوظ في واجهة البطاقات والواجهة البارزة، وكذلك في مولّد فهرس القوائم حتى لا يختفي عند إعادة التوليد.
- مصدر الصورة: NASA Science, Jupiter Arrival — https://science.nasa.gov/svs/jupiter-arrival/ (1920×1080: https://assets.science.nasa.gov/content/dam/science/cds/svs/a010000/a011500/a011548/c-1920.jpg).
- غلاف DZ VISION الأسود الذي يحمل الشعار يبقى الملاذ الأخير عندما لا توجد صورة مناسبة أو يتعذر تحميلها.
