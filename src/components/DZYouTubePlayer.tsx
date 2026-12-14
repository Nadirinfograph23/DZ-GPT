const VIDEO_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;

type Props = {
  videoId: string;
  title: string;
  attribution: string;
};

/** Official YouTube embed rendered inside DZ VISION. The watermark is UI-only. */
export default function DZYouTubePlayer({ videoId, title, attribution }: Props) {
  if (!VIDEO_ID_PATTERN.test(videoId)) {
    return <section className="dzv-youtube-player" role="alert">تعذر تشغيل هذا الفيديو: معرّف YouTube غير صالح.</section>;
  }

  return (
    <section className="dzv-youtube-player" aria-label={`مشغّل DZ VISION: ${title}`}>
      <div className="dzv-player-brandbar"><span className="dzv-watermark"><b>DZ</b> VISION</span><span className="dzv-youtube-source">مصدر الفيديو: YouTube</span></div>
      <div className="dzv-youtube-frame">
        <iframe
          title={title}
          src={`https://www.youtube-nocookie.com/embed/${videoId}?rel=0&playsinline=1`}
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      </div>
      <p className="dzv-youtube-attribution">{attribution}</p>
    </section>
  );
}