
import { useParams, Link } from "react-router-dom";
import { useEffect, useState, useRef } from "react";
import { RevealOnScroll } from "../components/RevealOnScroll";
import { projects, UNPUBLISHED } from "@/data/projects";
import { BlockRenderer } from "@/components/ProjectBlocks";
import { ExternalLink, ChevronLeft } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { TalentAxisCaseStudy, TalentAxisSidebar } from "@/components/TalentAxisCaseStudy";
import { ManasCaseStudy, ManasSidebar } from "@/components/ManasCaseStudy";
import { v1Path } from "@/lib/routes";

const ProjectDetail = () => {
  const { projectId } = useParams();
  const project = projectId && !UNPUBLISHED.has(projectId) ? projects[projectId] : null;

  const [activeSection, setActiveSection] = useState<number>(-1);
  const sectionRefs = useRef<(HTMLDivElement | null)[]>([]);
  const chapterListRef = useRef<HTMLDivElement>(null);
  const isProtected = project?.isProtected ?? false;
  const [isUnlocked, setIsUnlocked] = useState(() => {
    if (!project?.isProtected) return true;
    return sessionStorage.getItem(`unlocked_${project.id}`) === 'true';
  });
  const [password, setPassword] = useState('');
  const [passwordError, setPasswordError] = useState(false);

  const handlePasswordSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (import.meta.env.DEV && password.toLowerCase() === 'saycheez' && project) {
      sessionStorage.setItem(`unlocked_${project.id}`, 'true');
      setIsUnlocked(true);
      setPasswordError(false);
      return;
    }
    setPasswordError(true);
  };

  useEffect(() => {
    window.scrollTo(0, 0);
    if (!project && projectId) {
      console.error(`Project with ID ${projectId} not found`);
    }
  }, [projectId, project]);

  // Reset to overview (-1) when near top
  useEffect(() => {
    const onScroll = () => {
      if (window.scrollY < 120) setActiveSection(-1);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!project) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = Number(entry.target.getAttribute('data-index'));
            setActiveSection(index);
          }
        });
      },
      { rootMargin: '-20% 0px -60% 0px' }
    );

    sectionRefs.current.forEach((ref) => {
      if (ref) observer.observe(ref);
    });

    return () => observer.disconnect();
  }, [project]);

  // Keep the highlighted chapter visible in longer case studies.
  useEffect(() => {
    const list = chapterListRef.current;
    const active = list?.querySelector<HTMLElement>('.case-study-chapter.is-active');
    if (!list || !active) return;

    const top = active.getBoundingClientRect().top - list.getBoundingClientRect().top + list.scrollTop;
    const bottom = top + active.offsetHeight;
    if (top < list.scrollTop) {
      list.scrollTo({ top: Math.max(0, top - 8), behavior: 'smooth' });
    } else if (bottom > list.scrollTop + list.clientHeight) {
      list.scrollTo({ top: bottom - list.clientHeight + 8, behavior: 'smooth' });
    }
  }, [activeSection, projectId]);

  if (!project) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-center px-8 bg-background">
        <h1 className="text-[28px] font-medium tracking-tight leading-[1.1] text-foreground mb-4">Project Not Found</h1>
        <p className="text-muted-foreground mb-8">Sorry, the project you're looking for doesn't exist.</p>
        <Link to={v1Path()} className="text-foreground font-medium border-b-2 border-foreground pb-1">Back to Home</Link>
      </div>
    );
  }

  if (isProtected && !isUnlocked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-foreground px-6 font-vietnam">
        <div className="fixed right-5 top-5"><ThemeToggle /></div>
        <div className="w-full max-w-md rounded-[28px] border border-border bg-card p-7 sm:p-10 text-center shadow-2xl">
          <div className="text-3xl mb-5" aria-hidden="true">🔒</div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight mb-3">Protected Case Study</h1>
          <p className="text-sm sm:text-base leading-6 text-muted-foreground mb-8">This client project contains confidential work. Enter the shared portfolio password to continue.</p>
          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <label htmlFor="case-study-password" className="sr-only">Case study password</label>
            <input
              id="case-study-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => { setPassword(event.target.value); setPasswordError(false); }}
              placeholder="Enter password"
              className={`w-full h-12 rounded-2xl border bg-background px-4 text-center text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary ${passwordError ? 'border-red-500' : 'border-border'}`}
            />
            {passwordError && <p role="alert" className="text-sm text-red-400">Incorrect password. Please try again.</p>}
            <button type="submit" className="w-full h-12 rounded-full bg-foreground text-background text-sm font-medium hover:opacity-90 transition-opacity">View Case Study</button>
            <Link to={v1Path()} className="flex h-11 items-center justify-center text-sm text-muted-foreground hover:text-foreground">Back to portfolio</Link>
          </form>
        </div>
      </div>
    );
  }

  const isTalentAxis = project.id === 'talentaxis';
  const isManas = project.id === 'manasclinic';
  const CustomStudy = isTalentAxis ? TalentAxisCaseStudy : isManas ? ManasCaseStudy : null;
  const CustomSidebar = isTalentAxis ? TalentAxisSidebar : isManas ? ManasSidebar : null;
  const isSnackHack = project.id === 'snackhack';
  const isTutorOnboarding = project.id === 'tutoronboarding';
  const problemBlock = project.blocks?.find((block) => block.type === 'problem-statement');
  const impactBlock = project.blocks?.find((block) => block.type === 'impact');
  const projectHighlights = [
    project.role ? { label: 'Role', value: project.role } : null,
    project.industry ? { label: 'Industry', value: project.industry } : null,
    (project.duration || project.timeline) ? { label: 'Duration', value: project.duration || project.timeline || '' } : null,
    project.type ? { label: 'Type', value: project.type } : null,
    project.platforms ? { label: 'Platform', value: project.platforms } : null,
    project.clientWebsite ? {
      label: 'Live website',
      value: project.clientWebsite.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''),
      url: project.clientWebsite,
    } : null,
    project.links?.[0]?.url ? { label: 'Resources', value: project.links[0].text, url: project.links[0].url } : null,
  ].filter((item): item is { label: string; value: string; url?: string } => Boolean(item));

  // Resolve the active titled block index for sidebar highlighting
  const getActiveTitledIndex = () => {
    if (activeSection === -1) return -1;
    let lastTitledIndex = 0;
    project.blocks?.forEach((block, idx) => {
      if (block.title) lastTitledIndex = idx;
      if (idx === activeSection) return;
    });
    return project.blocks?.reduce((acc, block, idx) => {
      if (block.title) lastTitledIndex = idx;
      if (idx === activeSection) return lastTitledIndex;
      return acc;
    }, 0) ?? 0;
  };

  const activeTitledIndex = getActiveTitledIndex();
  const getNavLabel = (title: string) => {
    if (!isTutorOnboarding) return title;
    const tutorLabels: Record<string, string> = {
      'The Problem & Challenge': 'Problem',
      'Design Strategy': 'Strategy',
      'The Confidence Layer': 'Confidence layer',
      'Key Product Decisions': 'Decisions',
      'Reducing Pricing Uncertainty': 'Pricing',
      'Accelerating Completion with AI': 'AI assistance',
      'From Setup to Submission': 'Journey',
      'Explore the Complete Journey': 'Prototype',
      'Projected Impact · Not Yet Measured': 'Impact',
      'Retrospective & Learnings': 'Learnings',
    };
    return tutorLabels[title] || title;
  };

  return (
    <div
      data-cs="true"
      className="project-detail-container min-h-screen font-vietnam"
      style={{ background: '#000000', color: '#FFFFFF', ['--accent-color' as any]: project.accentColor || '#3b82f6' }}
    >

      {/* Navigation */}
      <nav className="fixed top-0 left-0 w-full z-50 px-4 sm:px-8 py-4 sm:py-5 flex items-center justify-between backdrop-blur-[12px] transition-all duration-300"
        style={{ background: 'rgba(0,0,0,0.8)', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
        <div className="flex items-center gap-3 min-w-0 flex-1 lg:flex-none">
          <Link to={v1Path()} state={{ restoreScroll: true }} className="case-study-back flex items-center gap-2 flex-shrink-0" style={{ color: '#fff' }}>
            <div className="case-study-back-icon w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 hover:bg-white/10"
              style={{ border: '1px solid rgba(255,255,255,0.15)' }}>
              <ChevronLeft className="w-3.5 h-3.5" />
            </div>
            <span className="text-[14px] sm:text-[16px] tracking-[0.18em] uppercase font-light" style={{ color: 'rgba(255,255,255,0.45)' }}>Back</span>
          </Link>
          <span className="lg:hidden text-white/45 font-light text-[15px] border-l border-white/15 pl-3 truncate">
            {project.navTitle || project.title}
          </span>
        </div>
        <div className="hidden lg:block absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-center text-[16px] tracking-[0.18em] uppercase font-light" style={{ color: 'rgba(255,255,255,0.4)' }}>
          {project.navTitle || project.title}
        </div>
        <div className="flex-1 flex justify-end"><ThemeToggle /></div>
      </nav>

      {/* Full-width layout with padding */}
      <div className="w-full px-6 md:px-10 lg:px-14 xl:px-20 pt-24 pb-20">

        {/* Two-column layout: sidebar + content — from the very top */}
        <div className="flex gap-10 lg:gap-14 xl:gap-20 relative">

          {/* LEFT SIDEBAR — sticky, visible from hero */}
          <aside className="hidden lg:block w-44 xl:w-52 flex-shrink-0">
            <div ref={chapterListRef} className="sticky top-28 flex flex-col gap-1">

              {/* pt spacer to roughly align with hero title */}
              <div className="h-14" />

              {CustomSidebar ? <CustomSidebar /> : <>

              {/* Overview — active during hero */}
              <div
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className={`case-study-chapter flex items-start gap-3 cursor-pointer transition-all duration-300 py-1 ${
                  activeSection === -1 ? 'is-active opacity-100' : 'opacity-40 hover:opacity-65'
                }`}
              >
                <span className="text-[13px] tabular-nums pt-px flex-shrink-0 font-light" style={{ color: activeSection === -1 ? 'rgba(255,255,255,0.5)' : 'rgba(255,255,255,0.3)' }}>
                  00
                </span>
                <span className="text-[13px] uppercase leading-tight tracking-[0.12em] font-light" style={{ color: activeSection === -1 ? '#fff' : 'rgba(255,255,255,0.5)' }}>
                  Overview
                </span>
              </div>

              {/* Block-based nav items */}
              {(() => {
                let navCounter = 0;
                return project.blocks?.map((block, index) => {
                  if (!block.title) return null;
                  navCounter++;
                  const chapterNum = String(navCounter).padStart(2, '0');
                  const isActive = activeTitledIndex === index;
                  return (
                    <div
                      key={index}
                      onClick={() => sectionRefs.current[index]?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
                      className={`case-study-chapter flex items-start gap-3 cursor-pointer transition-all duration-300 py-1 ${isActive ? 'is-active opacity-100' : 'opacity-40 hover:opacity-65'}`}
                    >
                      <span className="text-[13px] tabular-nums pt-px flex-shrink-0 font-light" style={{ color: isActive ? 'rgba(255,255,255,0.5)' : 'rgba(255,255,255,0.3)' }}>
                        {chapterNum}
                      </span>
                      <span className="text-[13px] uppercase leading-tight tracking-[0.12em] font-light" style={{ color: isActive ? '#fff' : 'rgba(255,255,255,0.5)' }}>
                        {getNavLabel(block.title)}
                      </span>
                    </div>
                  );
                });
              })()}
              </>}
            </div>
          </aside>

          {/* MAIN CONTENT */}
          <div className="flex-1 min-w-0">
            {CustomStudy ? <CustomStudy /> : <>

            {/* Project Hero */}
            <div className="mb-10 md:mb-12 pt-16">
              <RevealOnScroll>
                <p className="text-[13px] tracking-[0.22em] uppercase font-light mb-5" style={{ color: 'rgba(255,255,255,0.35)' }}>
                  {project.type || project.industry} · Case Study
                </p>
                <h1 className="dt-display text-white mb-7 w-full">
                  {isTutorOnboarding ? 'Designing a faster, more trustworthy tutor onboarding experience' : (() => {
                    const [lead, ...rest] = project.title.split('. ');
                    if (!rest.length) return project.title;
                    return (
                      <>
                        {lead}.{' '}
                        <span className="dt-accent">{rest.join('. ')}</span>
                      </>
                    );
                  })()}
                </h1>
              </RevealOnScroll>

              <RevealOnScroll delay={100}>
                <div className={isTutorOnboarding ? '' : 'pt-10'} style={isTutorOnboarding ? undefined : { borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                  <p className="text-[18px] md:text-[21px] w-full leading-[1.6] font-light" style={{ color: 'rgba(255,255,255,0.55)' }}>
                    {isTutorOnboarding
                      ? 'An eight-step onboarding journey with a dedicated success state, designed to reduce form fatigue while improving profile quality and verification confidence.'
                      : project.intro}
                  </p>
                  {isTutorOnboarding && (
                    <div className="mt-8 flex flex-wrap gap-x-10 gap-y-4 border-t border-white/10 pt-6">
                      {[
                        ['Role', project.role?.split('·')[0]?.trim()],
                        ['Duration', project.duration || project.timeline],
                        ['Platform', project.platforms],
                      ].map(([label, value]) => value && (
                        <div key={label} className="min-w-[130px]">
                          <span className="block text-[11px] uppercase tracking-[0.18em] text-white/30 mb-1.5">{label}</span>
                          <span className="text-[14px] text-white/70">{value}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </RevealOnScroll>
            </div>

            {/* Featured image — the visual opener for every case study */}
            <RevealOnScroll delay={140}>
              <div className={`overflow-hidden mb-12 group ${isSnackHack ? 'w-fit mx-auto p-5 rounded-[24px]' : 'rounded-[24px] aspect-[16/9] w-full'}`}
                style={{ background: '#161819' }}>
                <img
                  src={project.headerImage}
                  alt={`${project.title} featured project visual`}
                  className={`w-full transition-transform [transition-duration:3000ms] ${project.id === 'tutoronboarding' ? 'scale-[1.3] group-hover:scale-[1.36]' : 'group-hover:scale-105'} ${isSnackHack ? 'h-auto object-contain' : 'h-full object-cover'}`}
                />
              </div>
            </RevealOnScroll>

            {/* A single source of truth for project facts */}
            <section className={`${isTutorOnboarding ? 'hidden' : 'mb-20'} border-y border-white/10`} aria-labelledby="project-highlights">
              <h2 id="project-highlights" className="sr-only">Project highlights</h2>
              <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {projectHighlights.map((item) => (
                  <div key={item.label} className="min-w-0 border-b border-r border-white/10 px-5 py-6 md:px-7">
                    <div className="mb-2 text-[13px] font-light uppercase tracking-[0.22em] text-white/30">{item.label}</div>
                    {item.url ? (
                      <a href={item.url} target="_blank" rel="noopener noreferrer"
                        className="group/link flex items-center gap-1.5 break-words text-[15px] font-medium leading-snug text-white transition-opacity hover:opacity-60">
                        {item.value}
                        <ExternalLink className="h-3 w-3 flex-shrink-0 transition-transform group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5" />
                      </a>
                    ) : (
                      <div className="break-words text-[15px] font-medium leading-snug text-white">{item.value}</div>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* Recruiter-friendly executive summary */}
            {isTutorOnboarding && (
              <RevealOnScroll delay={160}>
                <section className="mb-20 md:mb-28 border-y border-white/10" aria-labelledby="tutor-overview">
                  <h2 id="tutor-overview" className="sr-only">Project overview</h2>
                  <div className="grid md:grid-cols-3">
                    {[
                      ['Context', 'Locate Tutors needed to onboard educators with enough information to build credible, searchable profiles.'],
                      ['Challenge', 'Long forms and unclear verification requirements created fatigue before tutors could see the value of completing their profile.'],
                      ['Design direction', 'Break the journey into manageable steps, make progress visible, and explain why sensitive information is needed.'],
                    ].map(([label, copy], index) => (
                      <article key={label} className={`py-7 md:py-9 md:px-8 ${index > 0 ? 'border-t md:border-t-0 md:border-l border-white/10' : ''}`}>
                        <p className="mb-4 text-[11px] uppercase tracking-[0.2em] text-white/30">{label}</p>
                        <p className="text-[15px] md:text-[16px] leading-7 text-white/65">{copy}</p>
                      </article>
                    ))}
                  </div>
                </section>
              </RevealOnScroll>
            )}

            {!isTutorOnboarding && <RevealOnScroll delay={160}>
              <section className="mb-20 rounded-[24px] border border-white/10 bg-white/[0.025] p-6 md:p-10" aria-labelledby="case-study-summary">
                <div className="flex flex-col lg:flex-row lg:items-start gap-8 lg:gap-14">
                  <div className="lg:w-[38%]">
                    <p className="text-[13px] tracking-[0.22em] uppercase font-light text-white/35 mb-3">Executive summary</p>
                    <h2 id="case-study-summary" className="text-[26px] md:text-[34px] font-semibold text-white tracking-[-0.03em] leading-tight">
                      The case in two minutes
                    </h2>
                    <p className="mt-5 text-[15px] leading-7 text-white/50">
                      {project.focus || 'End-to-end product design from problem framing through validation and delivery.'}
                    </p>
                  </div>
                  <div className="flex-1 grid sm:grid-cols-2 gap-8">
                    <div>
                      <h3 className="text-[13px] tracking-[0.18em] uppercase text-white/35 mb-3">Problem and stakes</h3>
                      <p className="text-[15px] leading-7 text-white/65">
                        {problemBlock?.highlight || project.intro}
                      </p>
                    </div>
                    <div>
                      <h3 className="text-[13px] tracking-[0.18em] uppercase text-white/35 mb-3">
                        {impactBlock?.title || 'Outcome'}
                      </h3>
                      {impactBlock ? (
                        <ul className="space-y-2 text-[15px] leading-6 text-white/65">
                          {impactBlock.items.slice(0, 3).map((item) => <li key={item}>• {item}</li>)}
                        </ul>
                      ) : (
                        <p className="text-[15px] leading-7 text-white/65">See the validation and outcome evidence in the full case study below.</p>
                      )}
                    </div>
                  </div>
                </div>
                {impactBlock && (
                  <p className="mt-8 pt-5 border-t border-white/10 text-[13px] leading-6 text-white/35">
                    Evidence is labeled in context below. Usability-test, pilot, operational, and projected results are not presented as equivalent forms of validation.
                  </p>
                )}
              </section>
            </RevealOnScroll>}

            {/* Content Blocks */}
            {project.blocks && project.blocks.length > 0 && (
              <section className="pb-32 pt-4" aria-labelledby="full-case-study">
                <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 pb-8 mb-16 border-b border-white/10">
                  <div>
                    <p className="text-[13px] tracking-[0.22em] uppercase font-light text-white/35 mb-3">Full case study</p>
                    <h2 id="full-case-study" className="text-[26px] md:text-[36px] font-semibold tracking-[-0.03em] text-white">Decisions, evidence, and delivery</h2>
                  </div>
                  <p className="text-sm leading-6 text-white/40 max-w-sm">Follow the story from context to validation, or use the chapter navigation to jump to the evidence you need.</p>
                </div>
                {project.blocks.map((block, index) => {
                  const getDynamicMargin = () => {
                    if (index === 0) return '';
                    const isVstate = project.id?.includes('vstate');
                    const isNewSection = !!block.title;
                    if (isVstate) return isNewSection ? 'mt-20 md:mt-28' : 'mt-8 md:mt-12';
                    if (isNewSection) return 'mt-24 md:mt-32';
                    if (['image', 'prototype', 'wireframes', 'user-flow-popup'].includes(block.type)) return 'mt-12 md:mt-20';
                    return 'mt-8 md:mt-12';
                  };
                  return (
                    <div
                      key={index}
                      id={`section-${index}`}
                      data-index={index}
                      ref={(el) => (sectionRefs.current[index] = el)}
                      className={`scroll-mt-32 ${getDynamicMargin()}`}
                    >
                      <BlockRenderer block={block} accentColor={project.accentColor} projectId={project.id} />
                    </div>
                  );
                })}
              </section>
            )}

            {/* Legacy content fallback */}
            {!project.blocks && project.sections && (
              <div className="max-w-3xl space-y-24 pb-40">
                {project.sections.map((section, index) => (
                  <RevealOnScroll key={index} delay={index * 100}>
                    <div className="space-y-6">
                      <h2 className="text-[22px] sm:text-[28px] font-semibold text-white" style={{ letterSpacing: '-0.02em' }}>{section.title}</h2>
                      <p className="text-[16px] leading-[1.75] font-light" style={{ color: 'rgba(255,255,255,0.5)' }}>{section.content}</p>
                    </div>
                  </RevealOnScroll>
                ))}
              </div>
            )}
            </>}

          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="case-study-footer relative min-h-screen flex flex-col overflow-hidden border-t border-white/10">

        <div className="cinematic-bg absolute inset-0 z-0 pointer-events-none">
          <div className="absolute inset-0" style={{ background: "radial-gradient(60% 55% at 50% 45%, hsl(var(--primary) / 0.10) 0%, transparent 70%)" }} />
          <div className="absolute inset-0" style={{ background: "rgba(0,0,0,0.55)" }} />
        </div>

        <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-6 gap-8 py-24">

          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/15 text-base font-light tracking-[-0.01em] text-white/60">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            Open to UX design opportunities
          </span>

          <h2 className="text-[22px] sm:text-[28px] md:text-[40px] lg:text-[48px] font-medium leading-[1.25] tracking-[-0.02em] text-white max-w-[720px]">
            Looking for a designer who can bring clarity to complex products?
          </h2>

          <a
            href="mailto:sanket.donekar@gmail.com"
            className="light-footer-cta relative overflow-hidden px-8 py-3.5 rounded-full text-base font-medium tracking-[-0.01em] text-white hover:bg-white/[0.08] transition-all"
            style={{ border: '1px solid rgba(255,255,255,0.3)' }}
          >
            <span className="btn-shine pointer-events-none absolute inset-0 w-1/3 bg-gradient-to-r from-transparent via-white/30 to-transparent" />
            Discuss a UX design role
          </a>

          <div className="flex items-center gap-5 mt-2">
            <a href="https://www.linkedin.com/in/sanketworks/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="text-white/40 hover:text-white/70 transition-colors">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>
            </a>
            <span className="w-px h-4 bg-white/20" />
            <a href="mailto:sanket.donekar@gmail.com" aria-label="Email" className="text-white/40 hover:text-white/70 transition-colors">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
              </svg>
            </a>
            <span className="w-px h-4 bg-white/20" />
            <a href="https://dribbble.com/sanket_works" target="_blank" rel="noopener noreferrer" aria-label="Dribbble" className="text-white/40 hover:text-white/70 transition-colors">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M8.56 2.75c4.37 6.03 6.02 9.42 8.03 17.72m2.54-15.38c-3.72 4.35-8.94 5.66-16.88 5.85m19.5 1.9c-3.5-.93-6.63-.82-8.94 0-2.58.92-5.01 2.86-7.44 6.32"/></svg>
            </a>
          </div>

        </div>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center gap-2 lg:gap-0 px-8 lg:px-16 py-5 border-t border-white/10">
          <a href="mailto:sanket.donekar@gmail.com" className="text-[13px] font-light tracking-[-0.01em] text-white/35 hover:text-white/55 transition-colors lg:pr-5">
            sanket.donekar@gmail.com
          </a>
          <span className="hidden lg:block w-px h-3.5 bg-white/20 flex-shrink-0" />
          <span className="text-[13px] font-light tracking-[-0.01em] text-white/35 lg:px-5">
            © 2026 Sanket Donekar
          </span>
          <span className="hidden lg:block w-px h-3.5 bg-white/20 flex-shrink-0" />
          <a href="/Sanket_Donekar_UX_Designer_CV.pdf" target="_blank" rel="noopener noreferrer" className="text-[13px] font-light tracking-[-0.01em] text-white/35 hover:text-white/55 transition-colors lg:pl-5">
            Resume →
          </a>
        </div>

      </footer>
    </div>
  );
};

export default ProjectDetail;
