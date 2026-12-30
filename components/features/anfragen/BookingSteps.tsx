import { useTranslations } from 'next-intl';
import { ChevronRight } from 'lucide-react';
import { Container } from '@/components/ui/Container';

interface Step {
  title: string;
  text: string;
}

/**
 * How a request becomes a booked trip, in four steps. Step 4 repeats the
 * deposit and balance terms of the AGB (section 2), so change both together.
 * The texts are kept about equally long, so the columns end on the same line.
 */
export function BookingSteps() {
  const t = useTranslations('anfragenPage.steps');
  const steps = t.raw('items') as Step[];

  return (
    <section aria-labelledby="steps-title" className="bg-white py-20">
      <Container>
        <div className="flex items-center gap-6">
          <h2 id="steps-title" className="text-caption font-semibold uppercase tracking-[0.16em] text-primary-500">
            {t('heading')}
          </h2>
          <span aria-hidden="true" className="h-px flex-1 bg-gray-300" />
        </div>

        {/* Four columns only from xl, where every title fits on one line */}
        <ol className="mt-12 grid list-none gap-x-10 gap-y-12 p-0 sm:grid-cols-2 xl:grid-cols-4">
          {steps.map((step, index) => (
            <li key={step.title} className="relative">
              {index > 0 && (
                <ChevronRight
                  aria-hidden="true"
                  className="absolute -left-8 top-1 hidden h-5 w-5 text-silver xl:block"
                />
              )}
              <p aria-hidden="true" className="border-b border-gray-300 pb-3 text-lg text-lava">
                {String(index + 1).padStart(2, '0')}
              </p>
              <h3 className="mt-6 text-lg font-bold leading-snug text-foreground">{step.title}</h3>
              <p className="mt-3 text-base leading-[26px] text-foreground">{step.text}</p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
