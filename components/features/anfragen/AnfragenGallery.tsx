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
  '/images/anfragen/gallery-trail.jpg',
  '/images/anfragen/gallery-guanabana.jpg',
  '/images/anfragen/gallery-gastfreundschaft.jpg',
  '/images/anfragen/gallery-tempo.jpg',
];

export function AnfragenGallery({ heading, items }: AnfragenGalleryProps) {
  return (
    <section className="py-20">
      <Container>
        <h2 className="text-h2 mb-8 max-w-heading font-normal text-foreground">{heading}</h2>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-8">
          {items.map((item, index) => (
            <figure key={item.caption} className="m-0 flex flex-col gap-3">
              <div className="relative aspect-square overflow-hidden rounded-md bg-gray-200">
                <Image
                  src={IMAGE_SRCS[index % IMAGE_SRCS.length]}
                  alt={item.alt}
                  fill
                  sizes="(min-width: 1100px) 25vw, (min-width: 560px) 50vw, 100vw"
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
