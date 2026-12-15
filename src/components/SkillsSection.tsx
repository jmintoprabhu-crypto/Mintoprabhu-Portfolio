import { Code2, CircuitBoard, Waves } from 'lucide-react';
import { SKILL_GROUPS } from '../data/portfolioData';

const GROUP_ICONS = [Waves, CircuitBoard, Code2];

export function SkillsSection() {
  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="reveal-section mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
    >
      <div className="mb-10 max-w-2xl">
        <p className="text-sm font-medium text-[var(--accent-copper)]">
          Tools and capabilities
        </p>
        <h2
          id="skills-heading"
          className="mt-1.5 font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl"
        >
          Skills
        </h2>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {SKILL_GROUPS.map((group, idx) => {
          const Icon = GROUP_ICONS[idx] ?? CircuitBoard;
          return (
            <div
              key={group.category}
              className="pcb-card reveal-card rounded-2xl p-6"
            >
              <div className="mb-4 flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--accent-copper-soft)] text-[var(--accent-copper)]"
                >
                  <Icon className="h-4 w-4" />
                </span>
                <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                  {group.category}
                </h3>
              </div>

              <ul className="flex flex-wrap gap-2">
                {group.items.map((item) => (
                  <li
                    key={item}
                    className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)]/75 px-3 py-1.5 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:border-copper/50 hover:text-[var(--text-primary)]"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}
