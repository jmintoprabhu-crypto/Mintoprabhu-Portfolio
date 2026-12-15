import { Cpu, Radio } from 'lucide-react';
import { PROJECTS } from '../data/portfolioData';

export function ProjectsSection() {
  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="reveal-section mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
    >
      <div className="mb-10 max-w-2xl">
        <p className="text-sm font-medium text-[var(--accent-copper)]">
          Selected work
        </p>
        <h2
          id="projects-heading"
          className="mt-1.5 font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl"
        >
          Projects
        </h2>
        <p className="mt-2.5 text-base text-[var(--text-secondary)]">
          Embedded prototypes, RF antenna simulations, and sensor-driven automation systems.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {PROJECTS.map((project) => {
          const isRf = project.id === '6g-antenna';
          return (
            <article
              key={project.id}
              className="pcb-card reveal-card group flex flex-col justify-between rounded-2xl p-6 sm:p-7"
            >
              <div>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-strong)] bg-[var(--accent-copper-soft)] text-[var(--accent-copper)] transition-transform duration-200 group-hover:scale-105"
                    >
                      {isRf ? (
                        <Radio className="h-5 w-5" />
                      ) : (
                        <Cpu className="h-5 w-5" />
                      )}
                    </span>
                    <h3 className="font-display text-xl font-bold text-[var(--text-primary)] sm:text-2xl">
                      {project.title}
                    </h3>
                  </div>

                  {project.status && (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-copper/40 bg-[var(--accent-copper-soft)] px-3 py-1 text-xs font-medium text-[var(--accent-copper)]">
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-copper"
                      />
                      {project.status}
                    </span>
                  )}
                </div>

                <ul className="mt-5 space-y-2.5 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-[0.95rem]">
                  {project.summary.map((point, index) => (
                    <li key={index} className="flex items-start gap-2.5">
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-copper/80"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 flex flex-wrap gap-2 border-t border-[var(--border-subtle)] pt-4">
                {project.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)]/70 px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
