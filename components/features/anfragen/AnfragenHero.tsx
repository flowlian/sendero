import Image from 'next/image';
import { Container } from '@/components/ui/Container';

interface AnfragenHeroProps {
  title: string;
}

// Placeholder until Julian picks the final photo. The riders are on the right, the title goes left.
const PHOTO_SRC = '/images/senderos/agua/01.webp';

/** Wide photo banner with the page title. Taller on phones, so the title fits. */
export function AnfragenHero({ title }: AnfragenHeroProps) {
  return (
    <section className="relative flex min-h-[540px] items-end overflow-hidden bg-gray-950 md:aspect-[21/9] md:min-h-0 md:items-center">
      <Image src={PHOTO_SRC} alt="" fill priority sizes="100vw" className="object-cover object-[76%_50%] md:object-[50%_60%]" />
      <div
        className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/10 md:bg-gradient-to-r md:from-black/75 md:via-black/40"
        aria-hidden="true"
      />
      <Container className="relative py-10">
        <h1 className="hero-title-animate text-balance md:max-w-[46%] text-[clamp(30px,3.6vw,48px)] font-bold leading-[1.2] text-white">
          {title}
        </h1>
      </Container>
    </section>
  );
}
