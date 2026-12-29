'use client';

import { useEffect, useRef, useState } from 'react';
import { PHONE_PORTRAIT } from '@/lib/media';

interface HeroVideoProps {
  webmSrc?: string;
  mp4Src?: string;
  /** Smaller portrait cut for phones held upright; used instead of the two above */
  phoneWebmSrc?: string;
  phoneMp4Src?: string;
}


export default function HeroVideo({ webmSrc = '/hero.webm', mp4Src = '/hero.mp4', phoneWebmSrc, phoneMp4Src }: HeroVideoProps) {
  const [isVideoReady, setIsVideoReady] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const onStateChange = () => {
      if (video.readyState >= 3) {
        setIsVideoReady(true);
        video.play().catch(() => {});
      }
    };

    onStateChange();
    video.addEventListener('readystatechange', onStateChange);

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && video.paused) {
          video.play().catch(() => {});
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(video);

    return () => {
      video.removeEventListener('readystatechange', onStateChange);
      observer.disconnect();
    };
  }, []);

  return (
    <video
      ref={videoRef}
      autoPlay
      loop
      muted
      playsInline
      preload="auto"
      onCanPlay={() => {
        setIsVideoReady(true);
        videoRef.current?.play().catch(() => {});
      }}
      onPlaying={() => setIsVideoReady(true)}
      className={`absolute inset-0 h-full w-full object-cover pointer-events-none transition-opacity duration-1000 ${
        isVideoReady ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {phoneWebmSrc && <source src={phoneWebmSrc} type="video/webm" media={PHONE_PORTRAIT} />}
      {phoneMp4Src && <source src={phoneMp4Src} type="video/mp4" media={PHONE_PORTRAIT} />}
      <source src={webmSrc} type="video/webm" />
      <source src={mp4Src} type="video/mp4" />
    </video>
  );
}
