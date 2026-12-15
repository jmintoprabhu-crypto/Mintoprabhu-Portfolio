import { Check, Copy, ExternalLink, Github, Linkedin, Mail } from 'lucide-react';
import { useState } from 'react';
import { CONTACT_INFO } from '../data/portfolioData';

export function ContactSection() {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_INFO.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback: open mail client if clipboard access is blocked
      window.location.href = `mailto:${CONTACT_INFO.email}`;
    }
  };

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="reveal-section mx-auto max-w-6xl px-4 pb-20 pt-16 sm:px-6 sm:pb-24 sm:pt-20 lg:px-8"
    >
      <div className="pcb-card reveal-card rounded-2xl p-6 sm:p-10">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <p className="text-sm font-medium text-[var(--accent-copper)]">
              Get in touch
            </p>
            <h2
              id="contact-heading"
              className="mt-1.5 font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl"
            >
              Contact
            </h2>
            <p className="mt-3 max-w-md text-base leading-relaxed text-[var(--text-secondary)]">
              Open to internships and collaborative hardware or RF engineering projects. Reach out directly by email or connect on GitHub and LinkedIn.
            </p>
          </div>

          <div className="flex flex-col gap-3 lg:col-span-6">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 px-4 py-3.5">
              <a
                href={`mailto:${CONTACT_INFO.email}`}
                className="focus-ring flex items-center gap-3 rounded-md text-sm font-medium text-[var(--text-primary)] hover:text-[var(--accent-copper)] sm:text-base"
              >
                <Mail
                  className="h-5 w-5 shrink-0 text-[var(--accent-copper)]"
                  aria-hidden="true"
                />
                <span>{CONTACT_INFO.email}</span>
              </a>

              <button
                type="button"
                onClick={handleCopyEmail}
                className="focus-ring inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-copper/60 hover:text-[var(--text-primary)] active:scale-95"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-copper" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <a
                href={CONTACT_INFO.github}
                target="_blank"
                rel="noopener noreferrer"
                className="focus-ring group flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 px-4 py-3.5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-copper/60"
              >
                <span className="flex items-center gap-2.5">
                  <Github
                    className="h-5 w-5 text-[var(--accent-copper)]"
                    aria-hidden="true"
                  />
                  <span>GitHub</span>
                </span>
                <ExternalLink
                  className="h-4 w-4 text-[var(--text-muted)] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </a>

              <a
                href={CONTACT_INFO.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="focus-ring group flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 px-4 py-3.5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-copper/60"
              >
                <span className="flex items-center gap-2.5">
                  <Linkedin
                    className="h-5 w-5 text-[var(--accent-copper)]"
                    aria-hidden="true"
                  />
                  <span>LinkedIn</span>
                </span>
                <ExternalLink
                  className="h-4 w-4 text-[var(--text-muted)] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </a>
            </div>
          </div>
        </div>
      </div>

      <footer className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-6 text-xs text-[var(--text-muted)] sm:flex-row">
        <p>Mintoprabhu J — Bengaluru, India</p>
        <p>RF Antennas, Embedded Systems, Hardware</p>
      </footer>
    </section>
  );
}
