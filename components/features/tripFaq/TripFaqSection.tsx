import { useTranslations } from 'next-intl';
import { Container } from '@/components/ui/Container';
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/Accordion';

/** Questions land in Julian's inbox */
const CONTACT_EMAIL = 'julian@senderobiketrails.com';

/** Hash of the section */
export const TRIP_FAQ_ANCHOR = 'fragen';

interface TripFaqItem {
  question: string;
  paragraphs: string[];
}

interface TripFaqGroup {
  title: string;
  items: TripFaqItem[];
}

/**
 * Trip FAQ below Termine & Preise: the questions people ask before they request
 * a trip, in three groups (the trip, safety, preparation). Group names are h3,
 * questions h4 buttons; answers open in place (several at once), and the
 * closing line opens an email. What people only need once they have booked
 * (full packing list, money, visa) goes into a PDF instead.
 */
export function TripFaqSection() {
  const t = useTranslations('tripFaq');
  const groups = t.raw('groups') as TripFaqGroup[];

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
        <div data-whatsapp-clear className="mt-10 flex flex-col gap-10 md:gap-14">
          {groups.map((group) => (
            <div key={group.title} className="grid gap-x-8 gap-y-4 lg:grid-cols-[1fr_2fr]">
              <h3 className="text-lg font-bold text-primary-500 lg:pt-3">{group.title}</h3>
              <Accordion type="multiple">
                {group.items.map((item) => (
                  <AccordionItem key={item.question} value={item.question}>
                    <AccordionTrigger headingLevel={4} icon="plus">{item.question}</AccordionTrigger>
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
          ))}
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
