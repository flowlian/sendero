import { getImageProps } from 'next/image';
import { PHONE_PORTRAIT } from '@/lib/media';

/**
 * First frame of the hero video, shown until the video can play, so slow
 * connections see the mountains instead of black. Phones held upright get the
 * portrait cut that matches their video.
 */
export default function HeroStill() {
  const shared = { alt: '', fill: true, loading: 'eager', fetchPriority: 'high' } as const;
  const { props: phone } = getImageProps({ ...shared, src: '/hero-still-phone.jpg', sizes: '100vw' });
  const { props: wide } = getImageProps({ ...shared, src: '/hero-still.jpg', sizes: '100vw' });

  return (
    <picture>
      <source media={PHONE_PORTRAIT} srcSet={phone.srcSet} sizes={phone.sizes} />
      <img {...wide} className="object-cover" />
    </picture>
  );
}
