import Image from 'next/image';
import { Signature } from './Signature';

interface AnfragenIntroProps {
  title: string;
  paragraphs: string[];
  photoAlt: string;
}

const PHOTO_SRC = '/images/anfragen/julian-portrait.jpg';

/** Julian's note next to the request form: portrait, message and signature, all in one narrow column. */
export function AnfragenIntro({ title, paragraphs, photoAlt }: AnfragenIntroProps) {
  return (
    <div className="max-w-[300px]">
      <div className="relative aspect-[4/5] overflow-hidden bg-gray-200">
        <Image src={PHOTO_SRC} alt={photoAlt} fill sizes="300px" className="object-cover object-[50%_10%]" />
      </div>
      <h2 className="text-h2 mt-8 text-balance font-bold leading-tight tracking-wide text-foreground">{title}</h2>
      <div className="mt-4 flex flex-col gap-5">
        {paragraphs.map((paragraph) => (
          <p key={paragraph} className="text-base leading-[26px] text-foreground">
            {paragraph}
          </p>
        ))}
        {/* The thank-you message carries its own signature */}
        <div className="group-has-[[data-request-sent]]:hidden">
          <Signature />
        </div>
      </div>
    </div>
  );
}
