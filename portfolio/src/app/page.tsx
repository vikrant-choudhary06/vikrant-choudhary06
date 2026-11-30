import Image from 'next/image';
import Link from 'next/link';
import { Suspense } from 'react';
import { ArrowDown, ArrowDownRight, ArrowUpRight, Check, Code2, CornerDownRight, Star } from 'lucide-react';
import { PERSONAL_INFO, PROJECTS } from '@/data/portfolio-data';
import { PROJECT_LOGOS } from '@/lib/design-data';
import { ProfileSidebar } from '@/components/ProfileSidebar';
import { GitHubActivity } from '@/components/GitHubActivity';
import { ContactForm } from '@/components/ContactForm';
import { CursorBuild } from '@/components/CursorBuild';

// Light tint of a project's brand colour for the little browser preview on its card.
const tint = (color?: string) => color ? `color-mix(in srgb, ${color} 20%, white)` : '#f5fbff';
const firstSentence = (text: string) => text.split(/(?<=[.!?])\s/)[0];

export default function Home() {
  const [featured, ...rest] = PROJECTS;
  const shot = featured.images[0];
  return <div className="site-shell">
    <CursorBuild />
    <header className="site-header" data-c="A1" data-act="frame" data-label="Header">
      <Link href="/" className="wordmark" data-c="A2" data-speed="14">vikrant</Link>
      <nav aria-label="Page navigation" data-c="A3" data-speed="45"><a href="#about">About</a><a className="nav-hide" href="#activity">Activity</a><a href="#projects">Projects</a><a className="nav-cta" href="#contact">Let’s talk</a></nav>
    </header>
    <div className="portfolio-grid"><ProfileSidebar /><main id="main-content" className="main-column">
      <section id="about" className="panel about-panel" aria-labelledby="about-heading" data-c="E1" data-delay=".3" data-act="frame" data-label="About">
        <div className="about-copy">
          <span className="avail" data-c="E2" data-act="frame" data-label="Badge"><span className="pulse-dot" />Open to internships &amp; freelance</span>
          <h2 id="about-heading" className="about-name" data-c="E3" data-speed="18">Vikrant<br /><span className="headline-accent">Kumar.</span></h2>
          <div className="about-bio">
            <p className="eyebrow"><span className="tiny-dot" /> ABOUT ME</p>
            <p data-c="E4" data-speed="170">I’m <strong>Vikrant</strong>, a backend-focused full-stack developer and <a href="https://miidaystudio.online/" target="_blank" rel="noreferrer">founder of MiidayStudio <ArrowUpRight size={12} /></a>.</p>
            <p data-c="E5" data-speed="170">I build fast web applications, fine-tune databases, and connect the details that make a product work.</p>
            <div className="about-signoff"><CornerDownRight size={14} /><span>Built from an idea. Made to work.</span></div>
            <div className="hero-cta" data-c="E6" data-act="frame" data-label="Buttons">
              <a className="btn-primary" href="#projects">See projects <ArrowDown size={15} /></a>
              <a className="btn-ghost" href={`mailto:${PERSONAL_INFO.email}`}>Hire me <ArrowUpRight size={15} /></a>
            </div>
          </div>
        </div>
        <div className="sketch-portrait" data-c="C1" data-act="image" data-label="Sketch" data-delay=".9"><Image src="/vikrant-sketch.png" alt="Mirrored pencil sketch of Vikrant Kumar" width={1024} height={1024} sizes="(max-width: 480px) 85vw, 230px" className="sketch-image" /></div>
      </section>
      <Suspense fallback={<section className="panel activity-loading" aria-label="Loading GitHub activity"><p className="eyebrow">GITHUB ACTIVITY</p><p>Fetching the latest contributions<span className="loading-dots">…</span></p><div className="loading-bars" aria-hidden="true">{Array.from({ length: 26 }, (_, i) => <span key={i} />)}</div></section>}><GitHubActivity /></Suspense>
      <section id="projects" className="panel projects-panel" aria-labelledby="projects-heading" data-c="V" data-act="frame" data-label="Projects">
        <div className="section-top"><div><p className="eyebrow">THINGS I’VE PUT INTO THE WORLD</p><h2 id="projects-heading" data-c="W" data-speed="18">Selected projects<span className="heading-period">.</span></h2></div><span className="project-count">{String(PROJECTS.length).padStart(2, '0')} projects <ArrowDownRight size={14} /></span></div>
        <div className="featured" data-c="W" data-act="frame" data-label="Featured">
          <div>
            <span className="featured-tag"><Star size={10} /> FEATURED · 01</span>
            <h3 data-c="W" data-speed="16">{featured.name}</h3>
            <p className="kind">{featured.kind}</p>
            <p className="problem">{featured.summary} {firstSentence(featured.problem)}</p>
            <ul>{featured.decisions.slice(0, 3).map(decision => <li key={decision.title}><Check size={14} />{decision.title}</li>)}</ul>
            <div className="project-tech">{featured.stack.slice(0, 5).map(tech => <span key={tech}>{tech}</span>)}</div>
            <div className="featured-links">
              <Link className="btn-primary" href={`/projects/${featured.slug}`}>Read the case study <ArrowUpRight size={15} /></Link>
              {featured.links.live && <a className="btn-ghost" href={featured.links.live} target="_blank" rel="noreferrer">Open live app <ArrowUpRight size={15} /></a>}
            </div>
          </div>
          {shot && <div className="featured-shot">
            <div className="shot-bar" aria-hidden="true"><i /><i /><i /><span>{featured.links.live?.replace(/^https?:\/\//, '') ?? featured.slug}</span></div>
            <Image src={shot.src} alt={shot.alt} width={1919} height={1079} sizes="(max-width: 1000px) 90vw, 420px" />
          </div>}
        </div>
        <div className="project-list">{rest.map((project, index) => <Link className="project-row group" key={project.slug} href={`/projects/${project.slug}`} data-c="V" data-act="frame" data-label={`Card · ${project.name}`}>
          <span className="project-index">{String(index + 2).padStart(2, '0')}</span>
          <div className="project-copy"><div className="project-title-line"><h3 data-c="W" data-speed="16">{project.name}</h3>{project.labels?.includes('Under development') && <span className="project-status">in progress</span>}</div><p>{project.summary}</p><div className="project-tech">{project.stack.slice(0, 3).map(tech => <span key={tech}>{tech}</span>)}</div></div>
          <div className="project-thumb" aria-hidden="true"><div className="tb"><i /><i /><i /></div><div className="tbody" style={{ background: tint(project.color) }}><Image src={PROJECT_LOGOS[project.slug]} alt="" width={38} height={38} /></div></div>
          <ArrowUpRight className="project-arrow" size={18} />
        </Link>)}</div>
        <div className="projects-footnote"><Code2 size={14} /><p>Real problems. Thoughtful decisions. Working software.</p></div>
      </section>
      <ContactForm />
      <footer className="site-footer"><span>© {new Date().getFullYear()} Vikrant Kumar</span><span>Made with intention. <span aria-hidden="true">↗</span></span><a href="#about">Back to top ↑</a></footer>
    </main></div>
  </div>;
}
