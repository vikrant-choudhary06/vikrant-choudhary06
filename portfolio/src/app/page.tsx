import Image from 'next/image';
import Link from 'next/link';
import { PERSONAL_INFO, PROJECTS, REVIEWS, SERVICES, STACK_GROUPS } from '@/data/portfolio-data';
import { TECH_ICONS } from '@/lib/design-data';
import { CodeBackground } from '@/components/CodeBackground';
import { ScrollMovies } from '@/components/ScrollMovies';
import { ContactForm } from '@/components/ContactForm';

const SHORT: Record<string, string> = { 'Cloudflare Workers': 'Workers', 'Tailwind CSS': 'Tailwind', TypeScript: 'TS', JavaScript: 'JS', PostgreSQL: 'Postgres', 'React Native': 'RN', 'Gemini API': 'Gemini' };
const pad = (n: number) => String(n).padStart(2, '0');

/** A strip of three huge lines that slide against each other as you scroll (driven by <ScrollMovies />). */
function Movie({ lines }: { lines: [string, string, string] }) {
  return <div className="movie" aria-hidden="true">
    <div className="mv cond mv-out">{lines[0]}</div>
    <div className="mv cond mv-fill">{lines[1]}</div>
    <div className="mv cond mv-out mv-paint">{lines[2]}</div>
  </div>;
}

export default function Home() {
  const toolCount = STACK_GROUPS.reduce((sum, group) => sum + group.tools.length, 0);
  return <div className="page">
    <ScrollMovies />

    {/* 01 · HERO */}
    <section id="top" className="hero">
      <CodeBackground />
      <div className="hero-inner">
        <header className="topbar wrap">
          <Link href="/" className="cond logo">VK<span className="lime-text">.</span></Link>
          <nav aria-label="Page navigation" className="topnav mono"><a href="#stack">Stack</a><a href="#work">Work</a><a href="#services">Services</a><a className="hire" href="#contact">Hire me →</a></nav>
        </header>
        <div id="main-content" className="wrap hero-grid">
          <div>
            <h1 className="cond hero-name"><span className="line"><span>Vikrant</span></span><span className="line"><span className="lime-text">Kumar</span></span></h1>
            <div className="stickers fade">
              <span className="sticker tilt-l">Backend-focused</span>
              <span className="sticker sticker-solid tilt-r">Full-stack dev</span>
              <span className="sticker tilt-l2">Web · Android · iOS</span>
              <span className="sticker tilt-r2">AI · DevOps · Cloud</span>
            </div>
            <p className="hero-copy fade">I build web, Android and iOS apps, AI automations and the cloud they run on, from the database up.</p>
          </div>
          <div className="hero-photo fade">
            <Image src="/hero-portrait-new.webp" alt="Vikrant Kumar" width={900} height={900} priority sizes="(max-width: 900px) 100vw, 460px" />
            <span className="mono photo-tag">{PERSONAL_INFO.location.toUpperCase()}</span>
          </div>
        </div>
        <Movie lines={['BACKEND · FRONTEND · MOBILE · BACKEND · FRONTEND ·', 'VIKRANT KUMAR ✶ VIKRANT KUMAR ✶ VIKRANT KUMAR ✶', 'FROM THE DATABASE UP · FROM THE DATABASE UP ·']} />
      </div>
    </section>

    <div className="band-wrap" aria-hidden="true"><div className="band cond">
      <span>WEB ✶ ANDROID ✶ iOS ✶ AI AUTOMATION ✶ DEVOPS ✶ CLOUD ✶ OPEN TO WORK ✶&nbsp;</span>
      <span>WEB ✶ ANDROID ✶ iOS ✶ AI AUTOMATION ✶ DEVOPS ✶ CLOUD ✶ OPEN TO WORK ✶&nbsp;</span>
    </div></div>

    {/* 02 · TECH STACK */}
    <section id="stack" className="wrap section">
      <p className="sec-num">02 /</p>
      <div className="sec-head"><h2 className="cond sec-title">Tech stack</h2><span className="mono muted">({toolCount})</span></div>
      <p className="muted lead">Everything here has shipped in a real project. Tap a tile.</p>
      {STACK_GROUPS.map(group => <div key={group.title}>
        <div className="glabel"><span>{group.title.toUpperCase()}</span><span className="dim">{pad(group.tools.length)}</span></div>
        <div className="stg">{group.tools.map(name => <div key={name} className="st" tabIndex={0} aria-label={name}>
          {TECH_ICONS[name] ? <Image src={`/stack/${TECH_ICONS[name]}.svg`} alt="" width={28} height={28} /> : <span className="ini">{name === 'BullMQ' ? 'MQ' : name}</span>}
          <span className="nm">{SHORT[name] ?? name}</span>
        </div>)}</div>
      </div>)}
      <div className="glabel" style={{ marginTop: 28 }}><span>UNDER THE HOOD</span></div>
      <div className="stickers">
        <span className="sticker tilt-l">Write-ahead log</span><span className="sticker sticker-solid tilt-r">MVCC</span><span className="sticker">B+Trees</span>
        <span className="sticker tilt-r2">PG wire protocol</span><span className="sticker sticker-solid tilt-l2">Offline sync</span><span className="sticker tilt-r">Server-sent events</span>
      </div>
    </section>

    <Movie lines={['GO · TYPESCRIPT · PYTHON · GO · TYPESCRIPT · PYTHON ·', 'POSTGRES ✶ REDIS ✶ DOCKER ✶ POSTGRES ✶ REDIS ✶', 'TOOLS THAT SHIP · TOOLS THAT SHIP ·']} />

    {/* 03 · WORK */}
    <section id="work" className="wrap section">
      <p className="sec-num">03 /</p>
      <div className="sec-head"><h2 className="cond sec-title">Work</h2><span className="mono muted">({pad(PROJECTS.length)})</span></div>
      <div className="work-list">{PROJECTS.map((project, index) => <Link key={project.slug} href={`/projects/${project.slug}`} className="proj">
        <span className="mono muted proj-n">{pad(index + 1)}</span>
        <span><span className="cond proj-name">{project.name}</span><span className="muted proj-kind">{project.kind}{project.labels?.includes('Under development') ? ' · in progress' : ''}</span></span>
        <span className="proj-go" aria-hidden="true">↗</span>
      </Link>)}</div>
    </section>

    <Movie lines={['SCHEMAS · QUEUES · APIS · SCHEMAS · QUEUES · APIS ·', 'WEB ✶ ANDROID ✶ iOS ✶ AI ✶ CLOUD ✶ WEB ✶ ANDROID ✶', 'BUILT TO RUN · BUILT TO RUN · BUILT TO RUN ·']} />

    {/* 04 · SERVICES */}
    <section id="services" className="wrap section">
      <p className="sec-num">04 /</p>
      <h2 className="cond sec-title">What I do</h2>
      <p className="muted lead">From the first schema to the app in your hand, and the servers it runs on.</p>
      <div className="svc-grid">{SERVICES.map((service, index) => <div key={service.title} className="svc">
        <div className="svc-top"><span className="svc-n">{pad(index + 1)}</span><h3 className="cond svc-title">{service.title}</h3></div>
        <p className="svc-text">{service.text}</p>
        <p className="mono muted svc-tools">{service.tools}</p>
      </div>)}</div>
    </section>

    <Movie lines={['DESIGN · BUILD · DEPLOY · DESIGN · BUILD · DEPLOY ·', 'SHIP ✶ SCALE ✶ REPEAT ✶ SHIP ✶ SCALE ✶ REPEAT ✶', 'FROM IDEA TO PRODUCTION · FROM IDEA TO PRODUCTION ·']} />

    {/* 05 · REVIEWS */}
    <section id="reviews" className="wrap section">
      <p className="sec-num">05 /</p>
      <div className="sec-head"><h2 className="cond sec-title">Kind words</h2>{REVIEWS.length > 1 && <span className="mono muted">swipe →</span>}</div>
      <div className="rv-row">
        {REVIEWS.map((review, index) => <figure key={review.name} className={`rv ${index === 0 ? 'rv-lime' : ''}`}>
          <span className="cond rv-mark" aria-hidden="true">“</span>
          <blockquote>{review.quote}</blockquote>
          <figcaption className="mono">{review.name}<br /><span>{review.role}</span></figcaption>
        </figure>)}
        {REVIEWS.length === 0 && <a className="rv rv-lime rv-invite" href={`mailto:${PERSONAL_INFO.email}?subject=A%20few%20words%20about%20working%20together`}>
          <span className="cond rv-mark" aria-hidden="true">“</span>
          <span className="rv-invite-text">Worked with me on something? I’d love a line or two about it for this space.</span>
          <span className="mono rv-invite-cta">Send a review →</span>
        </a>}
      </div>
    </section>

    <Movie lines={['WEB · ANDROID · iOS · AI · CLOUD · WEB · ANDROID ·', 'LET’S BUILD ✶ LET’S BUILD ✶ LET’S BUILD ✶', 'YOUR NEXT PROJECT · YOUR NEXT PROJECT ·']} />

    {/* 06 · CONTACT + FOOTER */}
    <ContactForm />
    <footer className="footer">
      <div className="wrap">
        <div className="footer-top"><span className="cond footer-logo">VK<span className="lime-text">.</span></span><a href="#top" className="mono lime-text footer-up">TOP ↑</a></div>
        <nav aria-label="Footer" className="mono footer-nav">
          <a href="#stack">STACK</a><a href={PERSONAL_INFO.github} target="_blank" rel="noreferrer">GITHUB ↗</a>
          <a href="#work">WORK</a><a href={PERSONAL_INFO.linkedin} target="_blank" rel="noreferrer">LINKEDIN ↗</a>
          <a href="#services">SERVICES</a><a href={`mailto:${PERSONAL_INFO.email}`}>EMAIL ↗</a>
        </nav>
        <div className="mono muted footer-bottom"><span>© {new Date().getFullYear()} VIKRANT KUMAR</span><span>{PERSONAL_INFO.location.toUpperCase()}</span></div>
      </div>
    </footer>
  </div>;
}
