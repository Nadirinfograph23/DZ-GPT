import { useEffect, useRef, useState } from 'react';
import Hls from 'hls.js';

type Props = {
  src: string;
  type: 'mp4' | 'hls';
  title: string;
  attribution: string;
  licenseUrl?: string;
};

export default function DZCinemaPlayer({ src, type, title, attribution, licenseUrl }: Props) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    let hls: InstanceType<typeof Hls> | null = null;
    setError('');

    if (type === 'hls') {
      if (video.canPlayType('application/vnd.apple.mpegurl')) {
        video.src = src;
      } else if (Hls.isSupported()) {
        hls = new Hls({ enableWorker: true, lowLatencyMode: false });
        hls.loadSource(src);
        hls.attachMedia(video);
        hls.on(Hls.Events.ERROR, (...args: unknown[]) => {
          const data = args[1] as { fatal?: boolean } | undefined;
          if (data?.fatal) setError('تعذّر تحميل البث. تحقق من توفر المصدر أو استخدم رابط الناشر.');
        });
      } else {
        setError('هذا المتصفح لا يدعم صيغة HLS المطلوبة.');
      }
    } else {
      video.src = src;
    }

    return () => {
      hls?.destroy();
      video.removeAttribute('src');
      video.load();
    };
  }, [src, type]);

  return (
    <section className="dzc-internal-player" aria-label={`مشغّل DZ CINÉMA: ${title}`}>
      <video ref={videoRef} controls playsInline preload="metadata" controlsList="nodownload" aria-label={title} />
      {error && <p className="dzc-player-error" role="alert">{error}</p>}
      <div className="dzc-player-attribution">
        <span>{attribution}</span>
        {licenseUrl && <a href={licenseUrl} target="_blank" rel="noreferrer">تفاصيل الرخصة</a>}
      </div>
    </section>
  );
}
