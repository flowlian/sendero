import type { ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Container } from '@/components/ui/Container';
import { CookieSettingsButton } from '@/components/features/cookie-consent/CookieSettingsButton';

type Item = { label: string; text: string };

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-body font-bold">{title}</h2>
      {children}
    </section>
  );
}

export default function DatenschutzPage() {
  const t = useTranslations('datenschutz');

  const textSection = (key: 'visit' | 'requests' | 'news' | 'trip' | 'whatsapp') => (
    <Section title={t(`${key}.title`)}>
      {(t.raw(`${key}.paragraphs`) as string[]).map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
    </Section>
  );

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main id="main-content" className="flex-1 pt-[116px]">
        <section className="py-16 md:py-24">
          <Container>
            <div className="max-w-text flex flex-col gap-8">
              <h1 className="text-h1 font-bold text-foreground">{t('title')}</h1>

              <div className="flex flex-col gap-6 text-body text-foreground leading-relaxed">
                <p>{t('intro')}</p>

                <Section title={t('controller.title')}>
                  <address className="not-italic">
                    Julian Perez, sendero bike trails
                    <br />
                    Pettenkoferstraße 6
                    <br />
                    {t('controller.city')}
                    <br />
                    {t('controller.emailLabel')}: julian@senderobiketrails.com
                  </address>
                </Section>

                {textSection('visit')}
                {textSection('requests')}
                {textSection('news')}
                {textSection('trip')}

                <Section title={t('cookies.title')}>
                  {(t.raw('cookies.items') as Item[]).map(({ label, text }) => (
                    <p key={label}>
                      <strong>{label}:</strong> {text}
                    </p>
                  ))}
                  <p>
                    {t('cookies.change')}{' '}
                    <CookieSettingsButton className="text-primary-500 underline" />
                  </p>
                </Section>

                {textSection('whatsapp')}

                <Section title={t('recipients.title')}>
                  <p>{t('recipients.intro')}</p>
                  <ul className="flex list-disc flex-col gap-1 pl-5">
                    {(t.raw('recipients.items') as Item[]).map(({ label, text }) => (
                      <li key={label}>
                        <strong>{label}:</strong> {text}
                      </li>
                    ))}
                  </ul>
                  <p>{t('recipients.transfer')}</p>
                </Section>

                <Section title={t('rights.title')}>
                  <p>{t('rights.overview')}</p>
                  <p className="font-bold">{t('rights.objection')}</p>
                  <p>{t('rights.contact')}</p>
                  <p>{t('rights.authority')}</p>
                  <p>{t('rights.automated')}</p>
                </Section>

                <Section title={t('updated.title')}>
                  <p>{t('updated.text')}</p>
                </Section>
              </div>
            </div>
          </Container>
        </section>
      </main>
      <Footer />
    </div>
  );
}
