import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { EceBackground } from './components/EceBackground';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ProjectsSection } from './components/ProjectsSection';
import { SkillsSection } from './components/SkillsSection';
import { ExperienceSection } from './components/ExperienceSection';
import { EducationSection } from './components/EducationSection';
import { ContactSection } from './components/ContactSection';
import { useTheme } from './hooks/useTheme';
import { usePrefersReducedMotion } from './hooks/useMotionPreferences';

gsap.registerPlugin(ScrollTrigger);

export function App() {
  const { theme, toggleTheme } = useTheme();
  const reducedMotion = usePrefersReducedMotion();
  const appRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (reducedMotion || !appRef.current) return;

    const ctx = gsap.context(() => {
      // One smooth intro animation on load
      gsap.from('.hero-intro', {
        y: 18,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      });

      gsap.from('.hero-stage', {
        y: 20,
        opacity: 0,
        duration: 0.75,
        delay: 0.15,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      });

      // Scroll-driven transitions between sections
      const sections = gsap.utils.toArray<HTMLElement>('.reveal-section');
      sections.forEach((section) => {
        const cards = section.querySelectorAll('.reveal-card');
        if (cards.length > 0) {
          gsap.from(cards, {
            y: 22,
            opacity: 0,
            duration: 0.55,
            stagger: 0.08,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: section,
              start: 'top 84%',
              once: true,
            },
          });
        }
      });
    }, appRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <div
      ref={appRef}
      className="relative min-h-screen text-[var(--text-primary)] transition-colors duration-200"
    >
      <EceBackground theme={theme} />

      <div className="relative z-10 flex min-h-screen flex-col">
        <Navbar theme={theme} onToggleTheme={toggleTheme} />
        <main id="main-content" className="flex-1">
          <HeroSection theme={theme} />
          <ProjectsSection />
          <SkillsSection />
          <ExperienceSection />
          <EducationSection />
          <ContactSection />
        </main>
      </div>
    </div>
  );
}

export default App;
