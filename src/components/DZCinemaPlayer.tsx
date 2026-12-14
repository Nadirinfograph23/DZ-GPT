import { useEffect, useRef, useState } from 'react';
import Hls from 'hls.js';

type Props = {
  src: string;
  type: 'mp4' | 'hls' | 'mov';
  title: string;
  attribution: string;
  licenseUrl?: string;
  onPublisherFallback?: () => void;
};

const PLAYER_ERROR = 'تعذّر تشغيل هذا المصدر داخل المشغّل. قد يكون الرابط غير متاح أو يمنع المصدر التشغيل المباشر؛ جرّب مشغّل الناشر إن توفر.';

export default function DZCinemaPlayer({ src, type, title, attribution, licenseUrl, onPublisherFallback }: Props) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    let active = true;
    let hls: InstanceType<typeof Hls> | null = null;
    setError('');
    setLoading(true);

    const fail = (message = PLAYER_ERROR) => {
      if (!active) return;
      setError(message);
      setLoading(false);
    };

    if (type === 'hls') {
      if (video.canPlayType('application/vnd.apple.mpegurl')) {
        video.src = src;
      } else if (Hls.isSupported()) {
        hls = new Hls({ enableWorker: true, lowLatencyMode: false });
        hls.loadSource(src);
        hls.attachMedia(video);
        hls.on(Hls.Events.ERROR, (...args: unknown[]) => {
          const data = args[1] as { fatal?: boolean } | undefined;
          if (data?.fatal) fail();
        });
      } else {
        fail('هذا المتصفح لا يدعم صيغة HLS المطلوبة. استخدم مشغّل الناشر إن توفر.');
      }
    } else {
      video.src = src;
    }

    return () => {
      active = false;
      hls?.destroy();
      video.pause();
      video.removeAttribute('src');
      video.load();
    };
  }, [src, type]);

  return (
    <section className="dzc-internal-player" aria-label={`مشغّل DZ CINÉMA: ${title}`}>
      <video
        ref={videoRef}
        controls
        playsInline
        preload="metadata"
        controlsList="nodownload"
        aria-label={title}
        onCanPlay={() => setLoading(false)}
        onPlaying={() => setLoading(false)}
        onError={() => {
          setError(PLAYER_ERROR);
          setLoading(false);
        }}
      />
      {loading && !error && <p className="dzc-player-loading" role="status" aria-live="polite">جاري تجهيز الفيديو…</p>}
      {error && <><p className="dzc-player-error" role="alert">{error}</p>{onPublisherFallback && <button type="button" className="dzc-secondary-button dzc-player-fallback" onClick={onPublisherFallback}>جرّب مشغّل الناشر داخل DZ CINÉMA</button>}</>}
      <div className="dzc-player-attribution">
        <span>{attribution}</span>
        {licenseUrl && <a href={licenseUrl} target="_blank" rel="noreferrer">تفاصيل الرخصة</a>}
      </div>
    </section>
  );
}
