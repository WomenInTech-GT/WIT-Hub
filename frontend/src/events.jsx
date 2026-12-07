import React from 'react';
import CatalogListings from './CatalogListings.jsx';
import { catalogModeHref } from './publishedCatalog.js';

export default function Page() {
    return (
        <main className="container career-main">
            <section className="career-intro">
                <div>
                    <p className="eyebrow">LEARN SOMETHING TOGETHER</p>
                    <h1>Events</h1>
                    <p>Find a workshop, meet your next collaborator, or hear a story that stays with you. There’s a place for you here, online and on campus.</p>
                </div>
                <aside className="matches">
                    <strong>✧ &nbsp; COME AS YOU ARE</strong>
                    <h3>Find your next connection</h3>
                    <p>Curiosity is the only thing you need to bring. Find reviewed events to meet and learn together.</p>
                </aside>
            </section>
            <CatalogListings page="events" />
            <section className="career-cta">
                <div>
                    <p className="eyebrow">YOUR COMMUNITY IS OUT THERE</p>
                    <h2>Find your people. Follow your curiosity.</h2>
                    <p>Start with a topic you care about and discover a welcoming next step.</p>
                </div>
                <div>
                    <a className="button pale" href={catalogModeHref('quiz.html')}>Find my match →</a>
                    <small>5 quick questions · 2 minutes · No wrong answers</small>
                </div>
            </section>
        </main>
    );
}
