'use client';

/**
 * FloatingPromoVideo (spec V2 §7) — compact floating 9:16 promotional video
 * window. DB-configured via Admin → Marketing → Floating Video Ads; the
 * backend /promo-video/active endpoint decides whether anything shows
 * (enabled + schedule + page + device). Never autoplays with sound; respects
 * reduced motion; dismissal is persisted per campaign.
 */
import { useEffect, useRef, useState } from 'react';
import { X, Play, Pause, Volume2, VolumeX } from 'lucide-react';

interface FloatingVideoAd {
  id: string;
  title: string;
  description?: string | null;
  videoUrl: string;
  posterUrl?: string | null;
  ctaText?: string | null;
  ctaUrl?: string | null;
  position: string;
  desktopWidth: number;
  mobileWidth: number;
}

const DISMISS_KEY = 'saroni-floating-video-dismissed';

export default function FloatingPromoVideo({ page = '' }: { page?: string }) {
  const [ad, setAd] = useState<FloatingVideoAd | null>(null);
  const [dismissed, setDismissed] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [entered, setEntered] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const reduceMotion =
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    // Respect dismissal for this campaign id (persisted until a new campaign id appears)
    fetch(`/api/v1/promo-video/active?page=${encodeURIComponent(page)}&device=desktop`)
      .then((r) => (r.ok ? r.json() : { ad: null }))
      .then((d) => {
        const a = d.ad as FloatingVideoAd | null;
        if (!a) return;
        setAd(a);
        try {
          const seen = JSON.parse(localStorage.getItem(DISMISS_KEY) || '""');
          setDismissed(seen === a.id);
        } catch {
          setDismissed(false);
        }
        // Subtle entrance after mount
        setTimeout(() => setEntered(true), 1200);
      })
      .catch(() => {});
  }, [page]);

  if (!ad || dismissed) return null;

  const close = () => {
    setDismissed(true);
    try {
      localStorage.setItem(DISMISS_KEY, JSON.stringify(ad.id));
    } catch {
      // private mode — dismissal is session-only
    }
  };

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) { v.play().catch(() => {}); setPlaying(true); } else { v.pause(); setPlaying(false); }
  };

  const side = ad.position === 'right' ? 'right-3 sm:right-5' : 'left-3 sm:left-5';
  const width = ad.desktopWidth || 150;

  return (
    <div
      className={`fixed bottom-24 z-40 ${side} transition-all duration-500 ${entered && !reduceMotion ? 'translate-y-0 opacity-100' : reduceMotion ? '' : 'translate-y-6 opacity-0'}`}
      style={{ width: `min(${width}px, 34vw)` }}
      role="complementary"
      aria-label={`Promotional video: ${ad.title}`}
    >
      <div className="relative overflow-hidden rounded-2xl bg-forest shadow-2xl ring-1 ring-forest/10">
        {/* close */}
        <button
          type="button"
          onClick={close}
          aria-label="Close promotional video"
          className="absolute right-1.5 top-1.5 z-20 grid h-7 w-7 place-items-center rounded-full bg-black/45 text-white backdrop-blur transition hover:bg-black/70"
        >
          <X className="h-4 w-4" />
        </button>

        {/* 9:16 portrait stage */}
        <div className="relative aspect-[9/16] w-full bg-ivory">
          <video
            ref={videoRef}
            src={ad.videoUrl}
            poster={ad.posterUrl || undefined}
            className="h-full w-full object-cover"
            playsInline
            muted={muted}
            loop
            preload="none"
            onLoadedData={(e) => { if (!reduceMotion) { e.currentTarget.play().then(() => setPlaying(true)).catch(() => setPlaying(false)); } }}
          />
          {!playing && (
            <button
              type="button"
              onClick={togglePlay}
              aria-label="Play promotional video"
              className="absolute inset-0 z-10 grid place-items-center bg-black/25 transition hover:bg-black/15"
            >
              <span className="grid h-11 w-11 place-items-center rounded-full bg-white/90 text-forest shadow-lg">
                <Play className="h-5 w-5 translate-x-0.5" />
              </span>
            </button>
          )}
        </div>

        {/* controls + copy */}
        <div className="flex items-center gap-1.5 bg-forest px-2 py-1.5">
          <button type="button" onClick={togglePlay} aria-label={playing ? 'Pause' : 'Play'} className="grid h-6 w-6 place-items-center rounded-full text-ivory/90 hover:bg-white/10">
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          </button>
          <button type="button" onClick={() => { setMuted(!muted); if (videoRef.current) videoRef.current.muted = !muted; }} aria-label={muted ? 'Unmute' : 'Mute'} className="grid h-6 w-6 place-items-center rounded-full text-ivory/90 hover:bg-white/10">
            {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
          </button>
          <p className="min-w-0 flex-1 truncate font-sans text-[10px] font-medium text-ivory">{ad.title}</p>
          {ad.ctaText && ad.ctaUrl && (
            <a href={ad.ctaUrl} className="shrink-0 rounded-full bg-champagne px-2 py-0.5 font-sans text-[10px] font-bold text-forest">
              {ad.ctaText}
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
