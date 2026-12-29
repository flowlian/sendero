import { useTranslations } from 'next-intl';
import { Container } from '@/components/ui/Container';
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/Accordion';

/** Julian answers questions himself */
const CONTACT_EMAIL = 'julian@senderobiketrails.com';

/** Hash of the section */
export const TRIP_FAQ_ANCHOR = 'fragen';

interface TripFaqItem {
  question: string;
  paragraphs: string[];
}

/**
 * Trip FAQ below Termine & Preise: the questions people ask before they request
 * a trip. Questions are h3 buttons under the section's h2, answers open in
 * place (several at once), and the closing line opens an email to Julian.
 */
export function TripFaqSection() {
  const t = useTranslations('tripFaq');
  const items = t.raw('items') as TripFaqItem[];

  return (
    <section
      id={TRIP_FAQ_ANCHOR}
      aria-labelledby="trip-faq-title"
      className="scroll-mt-(--header-height) bg-gray-100 py-20 md:py-28"
    >
      <Container>
        <h2 id="trip-faq-title" className="text-h2 font-bold leading-tight tracking-wide text-balance">
          {t('heading')}
        </h2>

        {/* The floating WhatsApp button would sit on the plus signs on phones */}
        <div data-whatsapp-clear>
          <Accordion type="multiple" className="mt-10 max-w-heading">
            {items.map((item, index) => (
              <AccordionItem key={item.question} value={`${index}`}>
                <AccordionTrigger headingLevel={3} icon="plus">{item.question}</AccordionTrigger>
                <AccordionContent>
                  <div className="flex flex-col gap-4">
                    {item.paragraphs.map((paragraph) => (
                      <p key={paragraph} className="leading-[26px]">
                        {paragraph}
                      </p>
                    ))}
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>

        <p className="mt-10 max-w-text text-base leading-[26px]">
          {t('ctaQuestion')}{' '}
          <a href={`mailto:${CONTACT_EMAIL}`} className="text-primary-500 underline hover:text-river-forest">
            {t('ctaLink')}
          </a>
        </p>
      </Container>
    </section>
  );
}
