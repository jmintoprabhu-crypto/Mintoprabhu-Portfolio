import { FlaskConical } from 'lucide-react';
import { EXPERIENCE_ITEM } from '../data/portfolioData';

export function ExperienceSection() {
  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      className="reveal-section mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
    >
      <div className="mb-10 max-w-2xl">
        <p className="text-sm font-medium text-[var(--accent-copper)]">
          Research and lab work
        </p>
        <h2
          id="experience-heading"
          className="mt-1.5 font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl"
        >
          Experience
        </h2>
      </div>

      <article className="pcb-card reveal-card rounded-2xl p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div className="flex items-start gap-3.5">
            <span
              aria-hidden="true"
              className="mt-0.5 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--border-strong)] bg-[var(--accent-copper-soft)] text-[var(--accent-copper)]"
            >
              <FlaskConical className="h-5 w-5" />
            </span>
            <div>
              <h3 className="font-display text-xl font-bold text-[var(--text-primary)] sm:text-2xl">
                {EXPERIENCE_ITEM.role}
              </h3>
              <p className="mt-1 text-base font-medium text-[var(--text-secondary)]">
                {EXPERIENCE_ITEM.organization}
              </p>
            </div>
          </div>

          <span className="inline-flex w-fit items-center rounded-full border border-copper/40 bg-[var(--accent-copper-soft)] px-3.5 py-1 text-sm font-medium text-[var(--accent-copper)]">
            {EXPERIENCE_ITEM.period}
          </span>
        </div>

        <p className="mt-5 max-w-3xl text-base leading-relaxed text-[var(--text-secondary)]">
          {EXPERIENCE_ITEM.description}
        </p>
      </article>
    </section>
  );
}
