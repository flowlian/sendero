import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Container } from '@/components/ui/Container';
import { CookieSettingsButton } from '@/components/features/cookie-consent/CookieSettingsButton';
import { legalMetadata } from '@/lib/seo/legalMetadata';

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-body font-bold">{title}</h2>
      {children}
    </section>
  );
}

export function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return legalMetadata('datenschutz', params);
}

export default function DatenschutzPage() {
  const t = useTranslations('datenschutz');

  const textSection = (key: 'visit' | 'requests' | 'trip' | 'recipients') => (
    <Section title={t(`${key}.title`)}>
      <p>{t(`${key}.text`)}</p>
    </Section>
  );

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main id="main-content" className="flex-1 pt-(--header-height)">
        <section className="py-16 md:py-24">
          <Container>
            <div className="max-w-text flex flex-col gap-8">
              <h1 className="text-h1 font-bold text-foreground">{t('title')}</h1>

              <div className="flex flex-col gap-6 text-body text-foreground leading-relaxed">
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
                {textSection('trip')}

                <Section title={t('cookies.title')}>
                  <p>
                    {t('cookies.text')}{' '}
                    <CookieSettingsButton className="text-primary-500 underline" />
                  </p>
                </Section>

                {textSection('recipients')}

                <Section title={t('rights.title')}>
                  <p>{t('rights.overview')}</p>
                  <p className="font-bold">{t('rights.objection')}</p>
                  <p>{t('rights.contact')}</p>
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
