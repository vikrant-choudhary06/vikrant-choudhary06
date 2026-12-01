import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Mail, MapPin } from 'lucide-react';
import { PERSONAL_INFO, STACK } from '@/data/portfolio-data';
import { TECH_ICONS } from '@/lib/design-data';

const nameOf = (item: (typeof STACK)[number]['items'][number]) => typeof item === 'string' ? item : item.name;
const initials = (name: string) => name === 'HLS.js' ? 'HLS' : name === 'SQL' ? 'SQL' : name === 'Wails' ? 'W' : name.split(/\s+/).map(word => word[0]).join('').slice(0, 3);

export function ProfileSidebar() {
  const groups = STACK.slice(0, 5).map(group => ({ title: group.title, tools: Array.from(new Set(group.items.map(nameOf))) }));
  const total = new Set(groups.flatMap(group => group.tools)).size;
  return <aside className="profile-sidebar" aria-label="Profile and technology stack">
    <div className="profile-main">
      <Link href="/" aria-label="Vikrant Kumar, home" className="portrait-link" data-c="B1" data-act="image" data-label="Avatar"><div className="portrait-circle"><Image src="/hero-portrait-new.webp" alt="Vikrant Kumar wearing glasses and a navy shirt" fill priority sizes="150px" className="profile-image" /></div><span className="available-dot" title="Open to work" /></Link>
      <h1 data-c="B2" data-speed="20">{PERSONAL_INFO.name}</h1>
      <a className="github-handle" href={PERSONAL_INFO.github} target="_blank" rel="noreferrer" data-c="B3" data-speed="45"><Image src="/stack/github.svg" alt="" width={13} height={13} /> vikrant-choudhary06 <ArrowUpRight size={11} /></a>
      <p className="pronouns" data-c="B4" data-speed="30">he / him</p>
      <p className="tagline" data-c="B5" data-speed="34">Code that calculates.<br /><span>Software that scales.</span></p>
      <p className="location" data-c="B6" data-speed="35"><MapPin size={12} />{PERSONAL_INFO.location}</p>
      <div className="social-links" data-c="B7" data-act="frame" data-label="Links"><a href={PERSONAL_INFO.github} target="_blank" rel="noreferrer" aria-label="GitHub"><Image src="/stack/github.svg" alt="" width={16} height={16} /></a><a href={PERSONAL_INFO.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><Image src="/stack/linkedin.svg" alt="" width={16} height={16} /></a><a href={`mailto:${PERSONAL_INFO.email}`} aria-label="Email"><Mail size={16} /></a></div>
    </div>
    <section className="stack-panel" aria-labelledby="stack-label" data-c="D1" data-delay=".2" data-act="frame" data-label="Toolkit"><div className="stack-heading"><h2 id="stack-label" data-c="D2" data-speed="22">The toolkit</h2><span>{total} tools</span></div>
      {groups.map((group, index) => <div key={group.title} className="tool-group">
        <h3 data-c={`D${10 + index * 2}`} data-speed="40"><span>{group.title}</span><span>{group.tools.length}</span></h3>
        <div className="tech-grid" data-c={`D${11 + index * 2}`} data-act="stamp" data-label={`${group.title} icons`}>{group.tools.map(name => <div key={name} className="tech-badge" tabIndex={0} aria-label={name}><span className="tech-circle">{TECH_ICONS[name] ? <Image src={`/stack/${TECH_ICONS[name]}.svg`} alt="" width={20} height={20} /> : <span className="tech-initials">{initials(name)}</span>}</span><span className="tech-tip" aria-hidden="true">{name}</span></div>)}</div>
      </div>)}
      <p className="stack-note">From the interface to the infrastructure.</p>
    </section>
    <div className="sidebar-note" data-c="D30" data-speed="80"><span className="tiny-dot" />Open to internships<br /><span className="note-indent">& freelance collaborations.</span><a href={`mailto:${PERSONAL_INFO.email}`}>Let’s talk <ArrowUpRight size={13} /></a></div>
  </aside>;
}
