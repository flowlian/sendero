import Image from 'next/image';
import { Container } from '@/components/ui/Container';

interface GalleryItem {
  caption: string;
  alt: string;
}

interface AnfragenGalleryProps {
  heading: string;
  items: GalleryItem[];
}

const IMAGE_SRCS = [
  '/images/senderos/volcan/03.webp',
  '/images/anfragen/gallery-gastfreundschaft.jpg',
  '/images/anfragen/gallery-tempo.jpg',
];

export function AnfragenGallery({ heading, items }: AnfragenGalleryProps) {
  return (
    <section className="bg-white py-20 md:py-28">
      <Container>
        <h2 className="text-h2 font-bold leading-tight tracking-wide mb-10 max-w-heading">{heading}</h2>
        <div className="grid gap-8 sm:grid-cols-3">
          {items.map((item, index) => (
            <figure key={item.caption} className="m-0 flex flex-col gap-3">
              <div className="relative aspect-square overflow-hidden bg-gray-200">
                <Image
                  src={IMAGE_SRCS[index % IMAGE_SRCS.length]}
                  alt={item.alt}
                  fill
                  sizes="(min-width: 1280px) 363px, (min-width: 640px) 33vw, 100vw"
                  className="object-cover"
                />
              </div>
              <figcaption className="text-base leading-[26px] text-gray-700">{item.caption}</figcaption>
            </figure>
          ))}
        </div>
      </Container>
    </section>
  );
}
