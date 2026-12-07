import React from 'react';
import CatalogListings from './CatalogListings.jsx';
import { catalogModeHref } from './publishedCatalog.js';

export default function Page() {
    return (
        <main className="container career-main">
            <section className="career-intro">
                <div>
                    <p className="eyebrow">MAKE SOMETHING YOURS</p>
                    <h1>Projects</h1>
                    <p>Explore hands-on briefs with a purpose. Build a new skill, find a collaborator, and turn an idea into something you can proudly share.</p>
                </div>
                <aside className="matches">
                    <strong>✧ &nbsp; PROJECT BRIEFS</strong>
                    <h3>A challenge, not a blank page</h3>
                    <p>Explore student projects shared with permission by their teams.</p>
                </aside>
            </section>
            <CatalogListings page="projects" />
            <aside className="tip">
                <span aria-hidden="true">♧</span>
                <div>
                    <strong>Start small. Make it yours.</strong>
                    <p>A project can be a great way to explore an idea and show what you can do.</p>
                </div>
                <a href={catalogModeHref('career-resources.html')}>Explore career resources →</a>
            </aside>
            <section className="career-cta">
                <div>
                    <p className="eyebrow">A NEXT STEP THAT FEELS LIKE YOU</p>
                    <h2>What will you build next?</h2>
                    <p>Find a project idea that fits your interests, experience, and goals.</p>
                </div>
                <div>
                    <a className="button pale" href={catalogModeHref('quiz.html')}>Find my match →</a>
                    <small>5 quick questions · 2 minutes · No wrong answers</small>
                </div>
            </section>
        </main>
    );
}
