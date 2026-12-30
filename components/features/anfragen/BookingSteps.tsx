import { useTranslations } from 'next-intl';
import { ChevronRight } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { Link } from '@/lib/i18n/routing';
import { buildWhatsAppUrl } from '@/lib/contact';

interface TextItem {
  title: string;
  text: string;
}

const linkClass =
  'text-base font-medium text-primary-500 underline underline-offset-4 transition-colors duration-fast hover:text-river-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2';

/**
 * How a request becomes a booked trip: four steps, then what to know beforehand.
 * Deposit, balance, cancellation and insurance repeat the AGB (sections 2, 5, 11
 * and 12), so change both together.
 */
export function BookingSteps() {
  const t = useTranslations('anfragenPage.steps');
  const steps = t.raw('items') as TextItem[];
  const notes = t.raw('goodToKnow.items') as TextItem[];

  return (
    <section aria-labelledby="steps-title" className="bg-white py-20">
      <Container>
        <div className="flex items-center gap-6">
          <h2 id="steps-title" className="text-caption font-semibold uppercase tracking-[0.16em] text-primary-500">
            {t('heading')}
          </h2>
          <span aria-hidden="true" className="h-px flex-1 bg-gray-300" />
        </div>

        <ol className="mt-12 grid list-none gap-x-10 gap-y-12 p-0 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <li key={step.title} className="relative">
              {index > 0 && (
                <ChevronRight
                  aria-hidden="true"
                  className="absolute -left-8 top-1 hidden h-5 w-5 text-silver lg:block"
                />
              )}
              <p aria-hidden="true" className="border-b border-gray-300 pb-3 text-lg text-gray-700">
                {String(index + 1).padStart(2, '0')}
              </p>
              <h3 className="mt-6 text-xl font-bold leading-snug text-foreground">{step.title}</h3>
              <p className="mt-3 text-base leading-[26px] text-foreground">{step.text}</p>
              {index === 0 && (
                <div className="mt-4 flex flex-col items-start gap-3">
                  <a href="#anfrage" className={linkClass}>
                    {t('links.form')}
                  </a>
                  <a
                    href={buildWhatsAppUrl(t('whatsappMessage'))}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={linkClass}
                  >
                    {t('links.whatsapp')}
                  </a>
                </div>
              )}
            </li>
          ))}
        </ol>

        <h3 className="mt-16 text-xl font-bold text-foreground">{t('goodToKnow.heading')}</h3>
        <dl className="mt-6 grid gap-x-10 gap-y-8 md:grid-cols-3">
          {notes.map((note, index) => (
            <div key={note.title}>
              <dt className="text-base font-bold text-foreground">{note.title}</dt>
              <dd className="mt-2 text-base leading-[26px] text-gray-700">
                {note.text}
                {index === notes.length - 1 && (
                  <Link href="/agb" className={`${linkClass} mt-3 block w-fit`}>
                    {t('links.terms')}
                  </Link>
                )}
              </dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}
