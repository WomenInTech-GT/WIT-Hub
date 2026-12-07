import React from 'react';
import CatalogListings from './CatalogListings.jsx';
import { catalogModeHref } from './publishedCatalog.js';

export default function Page() {
    return (
        <main className="container career-main">
            <section className="career-intro">
                <div>
                    <p className="eyebrow">LEARN BY DOING</p>
                    <h1>Internships</h1>
                    <p>Find student-friendly internships where you can learn by doing. Explore real responsibilities, supportive teams, and room to grow.</p>
                </div>
                <aside className="matches">
                    <strong>✧ &nbsp; OPPORTUNITIES TO EXPLORE</strong>
                    <h3>Your potential matters</h3>
                    <p>Browse reviewed opportunities shared by organizations and research teams.</p>
                </aside>
            </section>
            <CatalogListings page="internships" />
            <aside className="tip">
                <span aria-hidden="true">♧</span>
                <div>
                    <strong>A little prep can go a long way.</strong>
                    <p>Polish your résumé, practice an interview, and apply with more confidence.</p>
                </div>
                <a href={catalogModeHref('career-resources.html')}>Explore career resources →</a>
            </aside>
            <section className="career-cta">
                <div>
                    <p className="eyebrow">A NEXT STEP THAT FEELS LIKE YOU</p>
                    <h2>There’s more than one way to get started.</h2>
                    <p>Find opportunities that fit your interests, experience, and goals. Our quiz can help you choose a next step.</p>
                </div>
                <div>
                    <a className="button pale" href={catalogModeHref('quiz.html')}>Find my match →</a>
                    <small>5 quick questions · 2 minutes · No wrong answers</small>
                </div>
            </section>
        </main>
    );
}
