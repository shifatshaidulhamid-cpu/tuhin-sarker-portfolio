/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback } from 'react';
import { ArrowDown, ArrowRight, Award, Menu, X, Mail, MapPin } from 'lucide-react';
import KineticGrid from './components/ui/kinetic-grid';
import { ChefBrushReveal } from './components/ChefBrushReveal';
import { DishLightbox } from './components/DishLightbox';
import {
  CONTACT_INFO,
  DIPLOMA_ITEMS,
  EXPERIENCE_ITEMS,
  NAV_ITEMS,
  PageId,
  PROJECTS,
  PROJECT_CATEGORIES,
  ProjectCategory,
  ProjectItem,
  SKILL_ITEMS,
} from './data/portfolio';

export default function App() {
  const [activePage, setActivePage] = useState<PageId>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [projectFilter, setProjectFilter] = useState<ProjectCategory>('all');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  // Track active section while scrolling
  useEffect(() => {
    const sections = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(
      (el): el is HTMLElement => el !== null
    );
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          setActivePage(visible[0].target.id as PageId);
        }
      },
      {
        rootMargin: '-25% 0px -45% 0px',
        threshold: [0.1, 0.25, 0.5, 0.75],
      }
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  const scrollToSection = useCallback((id: PageId | 'footer-contact') => {
    setMobileMenuOpen(false);
    if (id !== 'footer-contact') {
      setActivePage(id);
      if (window.location.hash !== `#${id}`) {
        window.history.replaceState(null, '', `#${id}`);
      }
    }
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const filteredProjects =
    projectFilter === 'all'
      ? PROJECTS
      : PROJECTS.filter((item) => item.category === projectFilter);

  return (
    <KineticGrid globalColor="default" className="text-[#F5F5F7]">
      <div className="flex min-h-screen w-full flex-col">
        {/* Classic 3-Zone Sticky Navigation over KineticGrid */}
        <header className="sticky top-0 z-40 border-b border-white/10 bg-[#161618]/80 backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-[1320px] items-center justify-between gap-8 px-5 sm:px-8 lg:px-12">
            <button
              type="button"
              onClick={() => scrollToSection('home')}
              className="font-serif text-xl font-semibold tracking-tight text-[#F5F5F7] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Tuhin Sarker
            </button>

            <nav
              aria-label="Primary navigation"
              className="hidden items-center gap-6 text-sm font-medium md:flex lg:gap-8"
            >
              {NAV_ITEMS.map((item) => {
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => scrollToSection(item.id)}
                    aria-current={isActive ? 'location' : undefined}
                    className={`relative py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'font-semibold text-white'
                        : 'text-[#A1A1AA] hover:text-white'
                    }`}
                  >
                    {item.label}
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 -bottom-[2px] h-[2px] bg-[#4A9EFF]"
                      />
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => scrollToSection('footer-contact')}
                className="hidden h-10 items-center justify-center bg-[#4A9EFF] px-5 text-xs font-semibold tracking-[0.06em] text-[#111110] transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A9EFF] md:inline-flex whitespace-nowrap shrink-0 cursor-pointer"
              >
                Contact
              </button>
              <button
                type="button"
                aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={mobileMenuOpen}
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className="flex h-10 w-10 items-center justify-center text-[#F5F5F7] md:hidden"
              >
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>

          {mobileMenuOpen && (
            <nav
              aria-label="Mobile navigation"
              className="border-t border-white/10 bg-[#161618]/95 px-5 py-5 backdrop-blur-md md:hidden"
            >
              <div className="flex flex-col space-y-3">
                {NAV_ITEMS.map((item) => {
                  const isActive = activePage === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => scrollToSection(item.id)}
                      aria-current={isActive ? 'location' : undefined}
                      className={`py-1.5 text-left font-serif text-xl font-medium transition-colors ${
                        isActive ? 'text-[#4A9EFF]' : 'text-[#F5F5F7] hover:text-[#4A9EFF]'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => scrollToSection('footer-contact')}
                  className="mt-2 inline-flex h-11 w-full items-center justify-center bg-[#4A9EFF] px-6 text-xs font-semibold tracking-[0.06em] text-[#111110] transition-colors hover:bg-white"
                >
                  Contact
                </button>
              </div>
            </nav>
          )}
        </header>

        <main className="flex-1">
          {/* PAGE 1: HOME — Upper Title + Interactive Character Flanked by 4 Culinary Stickers */}
          <section
            id="home"
            className="scroll-mt-16 snap-start border-b border-white/10 pt-6 pb-0 sm:pt-7 lg:flex lg:min-h-[calc(100svh-4rem)] lg:flex-col lg:justify-between"
          >
            <div className="mx-auto flex w-full max-w-[1320px] flex-1 flex-col justify-between px-5 sm:px-8 lg:px-12">
              {/* Upper Site Title */}
              <div className="text-center">
                <p className="text-[11px] font-medium tracking-[0.22em] text-[#4A9EFF] uppercase sm:text-xs">
                  Professional Chef
                </p>
                <h1
                  className="mt-1 font-serif font-semibold tracking-[0.02em] text-white leading-[0.94] uppercase"
                  style={{ fontSize: 'clamp(2.6rem, 5.8vw, 4.9rem)', textWrap: 'balance' }}
                >
                  TUHIN SARKER
                </h1>
              </div>

              {/* Commanding Interactive Portrait with Flanking Stickers */}
              <div className="mt-3 grid grid-cols-1 items-end gap-6 lg:mt-0 lg:grid-cols-12 lg:gap-4">
                {/* Left Rail */}
                <div className="order-3 flex flex-col items-center pb-8 text-center lg:order-1 lg:col-span-3 lg:items-start lg:pb-14 lg:text-left">
                  <p className="max-w-[26ch] text-sm leading-relaxed text-[#A1A1AA]">
                    Culinary skills, real dish photography, and kitchen experience.
                  </p>
                  <div className="mt-5 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => scrollToSection('skills')}
                      className="inline-flex h-10 items-center gap-2 bg-[#4A9EFF] px-5 text-xs font-semibold tracking-[0.06em] text-[#111110] transition-colors hover:bg-white whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Explore Skills
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Center Stage: WA0005 <-> WA0006 Interactive Portrait + 4 Stickers */}
                <div className="relative order-1 flex flex-col items-center justify-end lg:order-2 lg:col-span-6">
                  {/* LEFT SIDE STICKERS: WA0007 (Tomato) & WA0009 (Charcuterie Dish) */}
                  <img
                    src="/images/stickers/tomato.png"
                    alt=""
                    aria-hidden="true"
                    data-testid="sticker-tomato"
                    className="animate-sticker-a pointer-events-none absolute left-0 top-[14%] z-20 w-[68px] select-none drop-shadow-[0_12px_24px_rgba(0,0,0,0.45)] sm:left-2 sm:w-[96px] lg:-left-10 lg:top-[8%] lg:w-[116px] xl:-left-16 xl:w-[128px]"
                  />
                  <img
                    src="/images/stickers/charcuterie.png"
                    alt=""
                    aria-hidden="true"
                    data-testid="sticker-charcuterie"
                    className="animate-sticker-b pointer-events-none absolute bottom-[14%] left-0 z-20 w-[76px] select-none drop-shadow-[0_14px_26px_rgba(0,0,0,0.5)] sm:left-2 sm:w-[104px] lg:-left-12 lg:bottom-[30%] lg:w-[122px] xl:-left-16 xl:w-[136px]"
                  />

                  {/* RIGHT SIDE STICKERS: WA0008 (Chef Knife) & WA0010 (Carrot) */}
                  <img
                    src="/images/stickers/knife.png"
                    alt=""
                    aria-hidden="true"
                    data-testid="sticker-knife"
                    className="animate-sticker-b pointer-events-none absolute right-0 top-[12%] z-20 w-[74px] select-none drop-shadow-[0_12px_24px_rgba(0,0,0,0.45)] sm:right-2 sm:w-[102px] lg:-right-10 lg:top-[7%] lg:w-[124px] xl:-right-16 xl:w-[138px]"
                  />
                  <img
                    src="/images/stickers/carrot.png"
                    alt=""
                    aria-hidden="true"
                    data-testid="sticker-carrot"
                    className="animate-sticker-a pointer-events-none absolute bottom-[15%] right-1 z-20 w-[54px] select-none drop-shadow-[0_14px_26px_rgba(0,0,0,0.5)] sm:right-3 sm:w-[76px] lg:-right-6 lg:bottom-[44%] lg:w-[88px] xl:-right-10 xl:w-[98px]"
                  />

                  <ChefBrushReveal />
                </div>

                {/* Right Rail */}
                <div className="order-2 flex flex-col items-center justify-end pb-2 text-center lg:order-3 lg:col-span-3 lg:items-end lg:pb-10 lg:text-right">
                  <p className="font-serif text-lg font-semibold text-white whitespace-nowrap">
                    ONE CHEF. TWO LOOKS.
                  </p>
                  <div className="mt-2 max-w-[34ch] border-t border-white/12 pt-2.5 text-xs leading-relaxed text-[#D4D4D8]/90 sm:text-[13px] lg:w-full lg:max-w-[34ch] lg:text-[12px] lg:leading-[1.58]">
                    <p>
                      HI ! I&apos;m Tuhin Sarker, a passionate Assistant Chef dedicated to the art of cooking and culinary excellence. With one year of professional experience at SARA Resort and a diploma from Titus Culinary Academy, I have developed skills in food preparation, cooking techniques, knife handling, and kitchen hygiene. I believe in discipline, creativity, teamwork, and continuous learning, and I strive to bring quality and passion to every dish I prepare.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* PAGE 2: SKILLS — Five Core Culinary Skills */}
          <section
            id="skills"
            className="scroll-mt-16 snap-start border-b border-white/10 py-16 sm:py-20 lg:flex lg:min-h-[calc(100svh-4rem)] lg:items-center lg:py-16"
          >
            <div className="mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-12">
              <div className="flex flex-col justify-between gap-4 border-b border-white/12 pb-6 md:flex-row md:items-end">
                <div className="max-w-2xl">
                  <p className="text-xs font-medium tracking-[0.14em] text-[#4A9EFF] uppercase">
                    02 · Skills
                  </p>
                  <h2 className="mt-1.5 font-serif text-4xl font-semibold tracking-tight text-white sm:text-5xl">
                    Culinary Skills
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => scrollToSection('projects')}
                  className="inline-flex h-10 items-center gap-2 self-start border border-white/20 bg-[#1C1C20]/60 px-5 text-xs font-medium tracking-[0.06em] text-white backdrop-blur-sm transition-colors hover:border-[#4A9EFF] hover:text-[#4A9EFF] md:self-auto whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Next: Projects
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
                {SKILL_ITEMS.map((skill, idx) => (
                  <article
                    key={skill.id}
                    className="flex flex-col border border-white/10 bg-[#1C1C20]/85 p-4 transition-colors hover:border-[#4A9EFF]/40"
                  >
                    {skill.image ? (
                      <div className="aspect-[4/3] w-full overflow-hidden bg-[#121214]">
                        <img
                          src={skill.image}
                          alt={skill.imageAlt || skill.title}
                          referrerPolicy="no-referrer"
                          className={`h-full w-full ${
                            skill.isPortrait ? 'object-contain object-center' : 'object-cover object-center'
                          }`}
                        />
                      </div>
                    ) : (
                      <div className="flex aspect-[4/3] w-full flex-col justify-between bg-[#121214] p-6 text-white">
                        <span className="text-xs font-medium tracking-[0.16em] text-white/60 uppercase tabular-nums">
                          Skill 0{idx + 1}
                        </span>
                        <p className="font-serif text-3xl font-semibold leading-tight">
                          {skill.title}
                        </p>
                      </div>
                    )}

                    <div className="mt-4 flex items-baseline justify-between gap-3">
                      <h3 className="font-serif text-2xl font-semibold text-white">
                        {skill.title}
                      </h3>
                      <span className="text-xs font-medium text-[#4A9EFF] tabular-nums">
                        0{idx + 1}
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">
                      {skill.description}
                    </p>
                    <p className="mt-3 text-xs text-[#D4D4D8]/75">
                      {skill.points.join(' · ')}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          </section>

          {/* PAGE 3: PROJECTS — Categorized Real Photo Collection */}
          <section
            id="projects"
            className="scroll-mt-16 snap-start border-b border-white/10 py-16 sm:py-20 lg:flex lg:min-h-[calc(100svh-4rem)] lg:items-center lg:py-16"
          >
            <div className="mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-12">
              <div className="flex flex-col justify-between gap-6 border-b border-white/12 pb-6 lg:flex-row lg:items-end">
                <div className="max-w-xl">
                  <p className="text-xs font-medium tracking-[0.14em] text-[#4A9EFF] uppercase">
                    03 · Projects
                  </p>
                  <h2 className="mt-1.5 font-serif text-4xl font-semibold tracking-tight text-white sm:text-5xl">
                    Project Collection
                  </h2>
                </div>

                {/* Scroll-safe single-line category filter tabs */}
                <div
                  role="tablist"
                  aria-label="Filter projects by category"
                  className="flex flex-nowrap items-center gap-1 overflow-x-auto border border-white/15 bg-[#1C1C20]/80 p-1 backdrop-blur-sm"
                >
                  {PROJECT_CATEGORIES.map((tab) => {
                    const isActive = projectFilter === tab.value;
                    return (
                      <button
                        key={tab.value}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => setProjectFilter(tab.value)}
                        className={`h-9 px-3.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          isActive
                            ? 'bg-[#4A9EFF] font-semibold text-[#111110]'
                            : 'text-[#A1A1AA] hover:text-white'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filteredProjects.map((project) => (
                  <article
                    key={project.id}
                    className="group flex flex-col border border-white/10 bg-[#1C1C20]/85 p-4 transition-colors hover:border-[#4A9EFF]/45"
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedProject(project)}
                      className="flex h-full flex-col text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4A9EFF] cursor-pointer"
                    >
                      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#121214]">
                        <img
                          src={project.image}
                          alt={project.title}
                          referrerPolicy="no-referrer"
                          className={`h-full w-full transition-transform duration-500 ease-out group-hover:scale-[1.03] ${
                            project.isPortrait ? 'object-contain object-center' : 'object-cover object-center'
                          }`}
                        />
                      </div>
                      <p className="mt-3.5 text-xs font-medium text-[#4A9EFF]">
                        {project.categoryLabel}
                      </p>
                      <h3 className="mt-1 font-serif text-xl font-semibold text-white transition-colors group-hover:text-[#4A9EFF]">
                        {project.title}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-[#A1A1AA]">
                        {project.summary}
                      </p>
                    </button>
                  </article>
                ))}
              </div>
            </div>
          </section>

          {/* PAGE 4: EXPERIENCE — 1 Year of SARA Resort, Gazipur with Logo & Aerial Photo */}
          <section
            id="experience"
            className="scroll-mt-16 snap-start border-b border-white/10 py-16 sm:py-20 lg:flex lg:min-h-[calc(100svh-12rem)] lg:items-center lg:py-20"
          >
            <div className="mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-12">
              <div className="border-b border-white/12 pb-6">
                <p className="text-xs font-medium tracking-[0.14em] text-[#4A9EFF] uppercase">
                  04 · Experience
                </p>
                <h2 className="mt-1.5 font-serif text-4xl font-semibold tracking-tight text-white sm:text-5xl">
                  Work Experience
                </h2>
              </div>

              <div className="mt-10 space-y-8">
                {EXPERIENCE_ITEMS.map((entry) => (
                  <article
                    key={entry.organization}
                    className="grid grid-cols-1 gap-8 border border-white/10 bg-[#1C1C20]/85 p-6 sm:p-8 lg:grid-cols-12 lg:items-center lg:gap-10"
                  >
                    {/* Left: Details + Resort Logo */}
                    <div className="lg:col-span-7">
                      <div className="flex items-center gap-4">
                        {entry.logoImage && (
                          <div className="h-16 w-16 shrink-0 overflow-hidden border border-white/15 bg-[#EFE6D5] p-1">
                            <img
                              src={entry.logoImage}
                              alt={entry.logoAlt || `${entry.organization} logo`}
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-contain"
                            />
                          </div>
                        )}
                        <div>
                          <p className="text-sm font-semibold text-[#4A9EFF] tabular-nums">
                            {entry.duration}
                          </p>
                          <p className="text-sm text-[#A1A1AA]">{entry.location}</p>
                        </div>
                      </div>

                      <h3 className="mt-6 font-serif text-3xl font-semibold text-white sm:text-4xl">
                        {entry.organization}
                      </h3>
                      <p className="mt-1.5 text-sm font-medium text-[#D4D4D8]">
                        {entry.role}
                      </p>
                      <p className="mt-4 max-w-[60ch] text-sm leading-relaxed text-[#A1A1AA] sm:text-[15px]">
                        {entry.description}
                      </p>
                      <ul className="mt-6 space-y-2.5 text-sm text-[#F5F5F7]">
                        {entry.highlights.map((item) => (
                          <li key={item} className="flex items-start gap-2.5">
                            <span
                              className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#4A9EFF]"
                              aria-hidden="true"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Right: Aerial Resort Photo */}
                    {entry.photoImage && (
                      <div className="lg:col-span-5">
                        <div className="overflow-hidden border border-white/15 bg-[#121214]">
                          <img
                            src={entry.photoImage}
                            alt={entry.photoAlt || entry.organization}
                            referrerPolicy="no-referrer"
                            className="aspect-[4/5] w-full object-cover object-center sm:aspect-[4/3] lg:aspect-[4/5]"
                          />
                        </div>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </div>
          </section>

          {/* PAGE 5: DIPLOMA & CERTIFICATE — Titu's Culinary Center */}
          <section
            id="diploma"
            className="scroll-mt-16 snap-start py-16 sm:py-20 lg:flex lg:min-h-[calc(100svh-12rem)] lg:items-center lg:py-20"
          >
            <div className="mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-12">
              <div className="border-b border-white/12 pb-6">
                <p className="text-xs font-medium tracking-[0.14em] text-[#4A9EFF] uppercase">
                  05 · Diploma &amp; Certificate
                </p>
                <h2 className="mt-1.5 font-serif text-4xl font-semibold tracking-tight text-white sm:text-5xl">
                  Diploma &amp; Certificate
                </h2>
              </div>

              <div className="mt-10 space-y-8">
                {DIPLOMA_ITEMS.map((entry) => (
                  <article
                    key={entry.academy}
                    className="grid grid-cols-1 gap-8 border border-white/10 bg-[#1C1C20]/85 p-6 sm:p-8 lg:grid-cols-12 lg:items-center lg:gap-10"
                  >
                    {/* Left: Diploma & Academy Details */}
                    <div className="lg:col-span-6">
                      <div className="inline-flex h-12 w-12 items-center justify-center border border-[#4A9EFF]/35 bg-[#4A9EFF]/10 text-[#4A9EFF]">
                        <Award className="h-6 w-6" aria-hidden="true" />
                      </div>

                      <h3 className="mt-5 font-serif text-3xl font-semibold text-white sm:text-4xl">
                        {entry.academy}
                      </h3>
                      <p className="mt-1.5 text-sm font-medium text-[#4A9EFF]">
                        {entry.principalRole}: {entry.principal}
                      </p>
                      <p className="mt-4 max-w-[58ch] text-sm leading-relaxed text-[#A1A1AA] sm:text-[15px]">
                        {entry.description}
                      </p>
                      <ul className="mt-6 space-y-2.5 text-sm text-[#F5F5F7]">
                        {entry.highlights.map((item) => (
                          <li key={item} className="flex items-start gap-2.5">
                            <span
                              className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#4A9EFF]"
                              aria-hidden="true"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Right: Certificate Presentation Photo */}
                    <div className="lg:col-span-6">
                      <div className="overflow-hidden border border-white/15 bg-[#121214]">
                        <img
                          src={entry.image}
                          alt={entry.imageAlt}
                          referrerPolicy="no-referrer"
                          className="block h-auto w-full object-contain"
                        />
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        </main>

        {/* Footer with Email & Location */}
        <footer
          id="footer-contact"
          className="border-t border-white/10 bg-[#141416]/90 py-10 backdrop-blur-md"
        >
          <div className="mx-auto flex max-w-[1320px] flex-col justify-between gap-8 px-5 sm:px-8 md:flex-row md:items-center lg:px-12">
            <div>
              <p className="font-serif text-xl font-semibold text-white">
                {CONTACT_INFO.name}
              </p>
              <div className="mt-3 flex flex-col gap-2 text-sm text-[#A1A1AA] sm:flex-row sm:items-center sm:gap-6">
                <a
                  href={`mailto:${CONTACT_INFO.email}`}
                  className="inline-flex items-center gap-2 transition-colors hover:text-[#4A9EFF]"
                >
                  <Mail className="h-4 w-4 shrink-0 text-[#4A9EFF]" />
                  <span>{CONTACT_INFO.email}</span>
                </a>
                <span className="inline-flex items-center gap-2">
                  <MapPin className="h-4 w-4 shrink-0 text-[#4A9EFF]" />
                  <span>{CONTACT_INFO.location}</span>
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-sm text-[#A1A1AA]">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollToSection(item.id)}
                  className={`transition-colors hover:text-white cursor-pointer ${
                    activePage === item.id ? 'font-medium text-white' : ''
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </footer>

        {/* Project Photo Lightbox */}
        <DishLightbox
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
        />
      </div>
    </KineticGrid>
  );
}
