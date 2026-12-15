import { lazy, Suspense } from 'react';
import { ArrowDownRight, Mail } from 'lucide-react';
import { CONTACT_INFO, HERO_CONTENT } from '../data/portfolioData';
import { ThemeMode } from '../hooks/useTheme';

const EceWorkbenchCanvas = lazy(() =>
  import('./EceWorkbenchCanvas').then((mod) => ({
    default: mod.EceWorkbenchCanvas,
  }))
);

interface HeroSectionProps {
  theme: ThemeMode;
}

export function HeroSection({ theme }: HeroSectionProps) {
  return (
    <section
      id="top"
      aria-labelledby="hero-heading"
      className="relative mx-auto max-w-6xl px-4 pb-16 pt-10 sm:px-6 sm:pb-24 sm:pt-14 lg:px-8 lg:pt-20"
    >
      <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-7">
          <div className="hero-intro mb-6 flex items-center gap-4 sm:gap-5">
            <div className="relative shrink-0">
              <div
                aria-hidden="true"
                className="absolute -inset-1 rounded-full border border-copper/50"
              />
              <picture>
                <source srcSet={HERO_CONTENT.portraitSrc} type="image/webp" />
                <img
                  src={HERO_CONTENT.portraitFallbackSrc}
                  alt={HERO_CONTENT.portraitAlt}
                  width={96}
                  height={96}
                  decoding="async"
                  loading="eager"
                  className="relative h-20 w-20 rounded-full border-2 border-copper object-cover object-top shadow-lg sm:h-24 sm:w-24"
                />
              </picture>
            </div>

            <div>
              <p className="font-display text-xl font-bold tracking-tight text-[var(--text-primary)] sm:text-2xl">
                {HERO_CONTENT.name}
              </p>
              <p className="mt-0.5 text-sm font-medium text-[var(--accent-copper)]">
                Electronics and Communication Engineering
              </p>
            </div>
          </div>

          <h1
            id="hero-heading"
            className="hero-intro font-display text-4xl font-bold leading-[1.08] tracking-tight text-[var(--text-primary)] sm:text-5xl lg:text-[3.4rem]"
          >
            {HERO_CONTENT.headline}
          </h1>

          <p className="hero-intro mt-5 max-w-2xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
            {HERO_CONTENT.intro}
          </p>

          <div className="hero-intro mt-8 flex flex-wrap items-center gap-3.5">
            <a
              href="#projects"
              className="focus-ring inline-flex items-center gap-2 rounded-xl bg-copper px-5 py-3 text-sm font-semibold text-pcb-deep shadow-sm transition-all duration-150 hover:bg-copper-light active:scale-[0.98]"
            >
              <span>{HERO_CONTENT.primaryCta}</span>
              <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
            </a>

            <a
              href={`mailto:${CONTACT_INFO.email}`}
              className="focus-ring inline-flex items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 py-3 text-sm font-semibold text-[var(--text-primary)] transition-all duration-150 hover:border-copper hover:bg-[var(--accent-copper-soft)] active:scale-[0.98]"
            >
              <Mail className="h-4 w-4 text-[var(--accent-copper)]" aria-hidden="true" />
              <span>{HERO_CONTENT.secondaryCta}</span>
            </a>
          </div>
        </div>

        <div className="hero-stage lg:col-span-5">
          <div className="pcb-card relative overflow-hidden rounded-2xl p-3 sm:p-4">
            <div className="flex items-center justify-between px-2 pb-1 text-xs font-medium text-[var(--text-muted)]">
              <span>ECE Engineering Workbench</span>
              <span className="text-[var(--accent-copper)]">Drag or zoom 3D</span>
            </div>

            <Suspense
              fallback={
                <div className="flex h-[340px] w-full items-center justify-center sm:h-[400px] lg:h-[450px]">
                  <div className="h-28 w-28 animate-pulse rounded-full border-2 border-copper/40" />
                </div>
              }
            >
              <EceWorkbenchCanvas theme={theme} />
            </Suspense>

            <p className="px-2 pt-1.5 text-center text-xs text-[var(--text-muted)]">
              Raspberry Pi, Arduino Uno, 7.2 GHz AMC antenna, HC-SR04, DHT22, IR sensor, DIP IC and resistors
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
