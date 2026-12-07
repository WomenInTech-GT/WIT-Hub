import React from 'react';
import ResourcePreviews from './ResourcePreviews.jsx';
import { catalogModeHref } from './publishedCatalog.js';

export default function Page() {
    return (
        <main className="container career-main">
            <section className="career-intro">
                <div>
                    <p className="eyebrow">TOOLS FOR YOUR NEXT CHAPTER</p>
                    <h1>Career<br />Resources</h1>
                    <p>Practical advice for whatever comes next: your first résumé, a portfolio you’re proud of, or a conversation that opens a door.</p>
                </div>
                <aside className="matches">
                    <strong>✧ &nbsp; A GOOD PLACE TO BEGIN</strong>
                    <h3>Practical guides for your next step</h3>
                    <p>Explore sample guides created with women in tech in mind. Free to browse, wherever you are in your journey.</p>
                </aside>
            </section>
            <ResourcePreviews />
            <section className="career-cta">
                <div>
                    <p className="eyebrow">A NEXT STEP THAT FEELS LIKE YOU</p>
                    <h2>You don’t need your whole career mapped out.</h2>
                    <p>Tell us about your interests and goals. We’ll help you find a next step that feels right for you.</p>
                </div>
                <div>
                    <a className="button pale" href={catalogModeHref('quiz.html')}>Find my match →</a>
                    <small>5 quick questions · 2 minutes · No wrong answers</small>
                </div>
            </section>
        </main>
    );
}
