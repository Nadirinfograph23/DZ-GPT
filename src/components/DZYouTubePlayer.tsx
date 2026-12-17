const VIDEO_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;

type Props = {
  videoId?: string;
  playlistId?: string;
  title: string;
  attribution: string;
  autoplay?: boolean;
};

/** Official YouTube embed rendered inside DZ VISION. The watermark is UI-only. */
export default function DZYouTubePlayer({ videoId, playlistId, title, attribution, autoplay = false }: Props) {
  const validVideoId = Boolean(videoId && VIDEO_ID_PATTERN.test(videoId));
  const validPlaylistId = Boolean(playlistId && /^[A-Za-z0-9_-]{10,}$/.test(playlistId));
  if (!validVideoId && !validPlaylistId) {
    return <section className="dzv-youtube-player" role="alert">تعذر تشغيل هذا المحتوى: معرّف YouTube غير صالح.</section>;
  }
  const embedUrl = validPlaylistId
    ? `https://www.youtube-nocookie.com/embed/videoseries?list=${encodeURIComponent(playlistId!)}&rel=0&playsinline=1${autoplay ? '&autoplay=1' : ''}`
    : `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&playsinline=1${autoplay ? '&autoplay=1' : ''}`;

  return (
    <section className="dzv-youtube-player" aria-label={`مشغّل DZ VISION: ${title}`}>
      <div className="dzv-player-brandbar"><span className="dzv-watermark"><b>DZ</b> VISION</span><span className="dzv-youtube-source">مصدر الفيديو: YouTube</span></div>
      <div className="dzv-youtube-frame">
        <iframe
          title={title}
          src={embedUrl}
          loading={autoplay ? 'eager' : 'lazy'}
          referrerPolicy="strict-origin-when-cross-origin"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      </div>
      <p className="dzv-youtube-attribution">{attribution}</p>
    </section>
  );
}