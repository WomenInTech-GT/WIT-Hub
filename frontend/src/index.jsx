import React, { useMemo, useState } from 'react';
import imagePhoto from '../images/image.jpg';
import { usePublishedCatalog } from './publishedCatalog.js';

const categories = ['All opportunities', 'Events', 'Internships', 'Projects'];

const resources = [
    {
        icon: '✎',
        label: 'CAREER RESOURCES',
        title: 'Prepare for your next step',
        description: 'Explore guidance for résumés, portfolios, interviews, and finding your direction.',
        href: 'career-resources.html',
        readTime: 'Explore resources',
    },
    {
        icon: '✳',
        label: 'EVENTS',
        title: 'Meet and learn together',
        description: 'Find workshops, meetups, panels, and other ways to connect with your community.',
        href: 'events.html',
        readTime: 'Explore events',
    },
    {
        icon: '↗',
        label: 'PROJECTS',
        title: 'Build something you can share',
        description: 'Discover student projects and hands-on ideas to grow your skills.',
        href: 'projects.html',
        readTime: 'Explore projects',
    },
];

function OpportunityCard({ opportunity, index, isDemo }) {
    const tone = ['mint', 'lilac', 'peach', 'butter'][index % 4];
    const icon = opportunity.type === 'Events' ? '✳' : opportunity.type === 'Projects' ? '↗' : '⌘';
    const dateValue = opportunity.type === 'Events' ? opportunity.start_date : opportunity.deadline_date;
    const date = dateValue
        ? new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(`${dateValue}T12:00:00`))
        : null;
    const details = [opportunity.organization, opportunity.location, opportunity.year, date]
        .filter(Boolean)
        .join(' · ');
    return (
        <article className="card opportunity-card">
            <div className={`opportunity-art ${tone}`} aria-hidden="true">
                <span>{icon}</span>
                <span className="preview-sticker">{isDemo ? 'UNVERIFIED DEMO' : 'CURATED'}</span>
            </div>
            <div className="card-body">
                <span className="tag">{opportunity.type}</span>
                <h3>{opportunity.title}</h3>
                <p>{opportunity.description}</p>
                <div className="card-bottom">
                    <span>{details || opportunity.category}</span>
                    <a href={opportunity.url} target="_blank" rel="noopener noreferrer" aria-label={`Official details: ${opportunity.title}`}>
                        Details <span aria-hidden="true">↗</span>
                    </a>
                </div>
            </div>
        </article>
    );
}

export default function Page() {
    const { catalog, isDemo, status, error, retry } = usePublishedCatalog();
    const [query, setQuery] = useState('');
    const [category, setCategory] = useState(isDemo ? 'All demo listings' : categories[0]);
    const opportunities = useMemo(() => [
        ...catalog.internships.map((item) => ({ ...item, type: 'Internships' })),
        ...catalog.events.map((item) => ({ ...item, type: 'Events' })),
        ...catalog.projects.map((item) => ({ ...item, type: 'Projects' })),
        ...catalog.opportunities.map((item) => ({ ...item, type: 'Opportunities' })),
        ...catalog.programs.map((item) => ({ ...item, type: 'Programs' })),
        ...catalog.resources.map((item) => ({ ...item, type: 'Resources' })),
    ], [catalog]);
    const allCategory = isDemo ? 'All demo listings' : categories[0];
    const filterCategories = isDemo
        ? [allCategory, ...new Set(opportunities.map((item) => item.type))]
        : categories;
    const filteredOpportunities = useMemo(() => {
        const normalizedQuery = query.trim().toLowerCase();
        return opportunities.filter((opportunity) => {
            const matchesCategory = category === allCategory || opportunity.type === category;
            const searchableText = [
                opportunity.type,
                opportunity.title,
                opportunity.description,
                opportunity.category,
                opportunity.organization,
                opportunity.location,
                opportunity.team,
                ...(opportunity.tags ?? []),
                ...(opportunity.technologies ?? []),
            ].filter(Boolean).join(' ').toLowerCase();
            return matchesCategory && searchableText.includes(normalizedQuery);
        });
    }, [allCategory, category, opportunities, query]);

    return (<>
        <main className="container">
            <section className="hero">
                <div>
                    <p className="eyebrow">— &nbsp; BUILD. CONNECT. GROW.</p>
                    <h1>Resources by<br />Women in Tech, for women in tech</h1>
                    <p className="intro">Find events, internships, projects, and career resources curated by Women in Tech.
                        Built to help you grow, connect, and move forward.</p>
                    <form className="search" action="#opportunities" onSubmit={(event) => {
                        event.preventDefault();
                        document.getElementById('opportunities')?.scrollIntoView({ behavior: 'smooth' });
                    }}>
                        <span aria-hidden="true">⌕</span>
                        <input
                            aria-label="Search opportunities"
                            placeholder="Try “design”, “entry level”, or “remote”"
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                        />
                        <button aria-label="Search">→</button>
                    </form>
                    <a className="help" href={`quiz.html${isDemo ? '?demo=1' : ''}`}>✧ &nbsp; Not sure where to start? &nbsp;Find something for me →</a>
                </div>
                <div className="hero-visual">
                    <img src={imagePhoto} alt="Students spending time together on campus" />
                    <span className="photo-label">☀ &nbsp; A little curiosity goes a long way.</span>
                    <div className="note"><span>↗</span>
                        <div>You don’t need it all figured out.<small>Just a good place to begin.</small></div>
                    </div>
                    <p className="caption">FIND YOUR PEOPLE. BUILD YOUR FUTURE.</p>
                </div>
            </section>
            <section className="opportunities" id="opportunities">
                <p className="eyebrow">GOOD PLACES TO START</p>
                <div className="section-heading">
                    <h2>Small steps. Real possibilities.</h2><a href="#cards">Explore all opportunities →</a>
                </div>
                <div className={`preview-note${isDemo ? ' demo-preview-note' : ''}`} role="note">
                    <span aria-hidden="true">✳</span>
                    <p>{isDemo
                        ? <><strong>Unverified demo preview.</strong> These draft listings are for demonstration only; details may be incomplete or out of date. They have not been approved for publication, and student-project publication permission is unconfirmed.</>
                        : <><strong>Only approved content is shown.</strong> Listings appear here after editorial review and approval.</>}
                    </p>
                </div>
                <div className="filters">
                    <div className="tabs" role="group" aria-label="Filter opportunities by category">
                        {filterCategories.map((item) => (
                            <button
                                key={item}
                                className={category === item ? 'active' : ''}
                                type="button"
                                aria-pressed={category === item}
                                onClick={() => setCategory(item)}
                            >
                                {item}
                            </button>
                        ))}
                    </div>
                    <small>◉ &nbsp;Curated by women in tech</small>
                </div>
                {status === 'loading' && <p className="catalog-status" role="status">Loading {isDemo ? 'demo' : 'approved'} opportunities…</p>}
                {status === 'error' && (
                    <div className="catalog-error" role="alert">
                        <p>Catalog content could not be loaded: {error}</p>
                        <button type="button" onClick={retry}>Try again</button>
                    </div>
                )}
                {status === 'success' && filteredOpportunities.length > 0 && (
                    <div className="cards" id="cards" aria-label={isDemo ? 'Unverified demo listings' : 'Approved opportunities'}>
                        {filteredOpportunities.map((opportunity, index) => (
                            <OpportunityCard key={opportunity.id} opportunity={opportunity} index={index} isDemo={isDemo} />
                        ))}
                    </div>
                )}
                {status === 'success' && filteredOpportunities.length === 0 && (
                    <p className="opportunity-empty" role="status">
                        {opportunities.length === 0
                            ? isDemo ? 'No draft listings are available for this demo.' : 'No published opportunities yet. Approved content will appear here.'
                            : 'No matches yet. Try another search or category.'}
                    </p>
                )}
                {status === 'success' && opportunities.length > 0 && (
                    <p className="opportunity-count" role="status" aria-live="polite">
                        Showing {filteredOpportunities.length} of {opportunities.length} {isDemo ? 'demo listings' : 'approved listings'}
                    </p>
                )}
            </section>
            <section className="match" id="match">
                <div>
                    <p className="eyebrow">✧ &nbsp; A NEXT STEP THAT FEELS LIKE YOU</p>
                    <h2>So many possibilities.<br />Let’s find your kind of opportunity.</h2>
                    <p>Tell us what you’re into. We’ll connect the dots with events, roles, projects, and resources picked
                        for your goals.</p>
                </div>
                <div className="match-action">
                    <div><span>Your interests</span><span>Your ambitions</span></div><a className="button pale"
                        href="quiz.html">Find my match <b>→</b></a><small>5 quick questions · 2 minutes · No wrong
                            answers</small>
                </div>
            </section>
            <section className="resources" id="resources">
                <p className="eyebrow">A LITTLE GUIDANCE GOES A LONG WAY</p>
                <div className="section-heading">
                    <h2>A little guidance goes a long way.</h2><a href="career-resources.html">All career resources →</a>
                </div>
                <div className="resource-grid">
                    {resources.map((resource) => (
                        <a className="resource" href={isDemo ? `${resource.href}?demo=1` : resource.href} key={resource.title}>
                            <span className="resource-icon" aria-hidden="true">{resource.icon}<i>↗</i></span>
                            <span className="resource-label">{resource.label}</span>
                            <h3>{resource.title}</h3>
                            <p>{resource.description}</p>
                            <small>{resource.readTime} · Preview</small>
                        </a>
                    ))}
                </div>
            </section>
        </main>
        <footer id="about">
            <div className="container footer-content">
                <a className="logo" href={`index.html${isDemo ? '?demo=1' : ''}`}><span className="logo-icon">↗</span><span>The Hub<small>by Women in Tech</small></span></a>
                <p>Build. Connect. Grow.</p>
                <nav aria-label="Footer navigation">
                    <a href={`career-resources.html${isDemo ? '?demo=1' : ''}`}>Career Resources</a>
                    <a href={`internships.html${isDemo ? '?demo=1' : ''}`}>Internships</a>
                    <a href={`events.html${isDemo ? '?demo=1' : ''}`}>Events</a>
                    <a href={`projects.html${isDemo ? '?demo=1' : ''}`}>Projects</a>
                </nav>
            </div>
        </footer>
    </>);
}
