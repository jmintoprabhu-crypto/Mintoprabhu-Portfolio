import { Award, GraduationCap, Languages, Wrench } from 'lucide-react';
import { EDUCATION_ACTIVITIES } from '../data/portfolioData';

const ITEM_ICONS = [GraduationCap, Award, Wrench, Languages];

export function EducationSection() {
  return (
    <section
      id="education"
      aria-labelledby="education-heading"
      className="reveal-section mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
    >
      <div className="mb-10 max-w-2xl">
        <p className="text-sm font-medium text-[var(--accent-copper)]">
          Academic background
        </p>
        <h2
          id="education-heading"
          className="mt-1.5 font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl"
        >
          Education and activities
        </h2>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {EDUCATION_ACTIVITIES.map((entry, idx) => {
          const Icon = ITEM_ICONS[idx] ?? GraduationCap;
          return (
            <div
              key={entry.title}
              className="pcb-card reveal-card flex items-start gap-4 rounded-2xl p-6"
            >
              <span
                aria-hidden="true"
                className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--border-strong)] bg-[var(--accent-copper-soft)] text-[var(--accent-copper)]"
              >
                <Icon className="h-5 w-5" />
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                    {entry.title}
                  </h3>
                  {entry.period && (
                    <span className="text-xs font-medium text-[var(--accent-copper)]">
                      {entry.period}
                    </span>
                  )}
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {entry.detail}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
