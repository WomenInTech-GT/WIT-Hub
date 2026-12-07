import React from 'react';
import { catalogModeHref } from './publishedCatalog.js';

const interests = ['Design & UX', 'Building things', 'Data & AI', 'Community', 'Still exploring'];

export default function Page() {
    return (
        <main className="container quiz-main">
            <section className="quiz-intro">
                <p className="eyebrow">A GENTLE PLACE TO BEGIN</p>
                <h1>Find your kind of opportunity.</h1>
                <p>A few thoughtful questions can help you connect your interests with resources, projects, events, and roles that feel like a good next step.</p>
            </section>
            <section className="quiz-preview-panel" aria-labelledby="quiz-preview-title">
                <div className="quiz-preview-top">
                    <strong>Your opportunity match</strong>
                    <span>Quiz preview</span>
                    <div className="quiz-progress" role="img" aria-label="Preview of five quiz steps">
                        {interests.slice(0, 5).map((interest, index) => <span key={interest} aria-hidden="true" className={index === 0 ? 'current' : ''} />)}
                    </div>
                </div>
                <div className="quiz-preview-content">
                    <p className="eyebrow">QUESTION 1 OF 5 · PREVIEW</p>
                    <h2 id="quiz-preview-title">What are you curious about lately?</h2>
                    <p>There’s no wrong answer. Choose a topic you’d be happy to spend a little time exploring.</p>
                    <div className="quiz-interest-list" aria-label="Example interests">
                        {interests.map((interest) => <span key={interest}>{interest}</span>)}
                    </div>
                </div>
                <div className="quiz-preview-footer">
                    <p>This is a design preview. Personalized matching isn’t available just yet.</p>
                    <a className="button" href={`${catalogModeHref('index.html')}#opportunities`}>Browse sample opportunities <span aria-hidden="true">→</span></a>
                </div>
            </section>
            <section className="resources quiz-next-steps" aria-labelledby="quiz-next-title">
                <p className="eyebrow">WHILE WE GET THE QUIZ READY</p>
                <div className="section-heading">
                    <h2 id="quiz-next-title">You can still explore.</h2>
                </div>
                <div className="resource-grid">
                    <a className="resource" href={catalogModeHref('career-resources.html')}>
                        <span className="resource-icon" aria-hidden="true">✎</span>
                        <span className="resource-label">CAREER RESOURCES</span>
                        <h3>Find a little guidance</h3>
                        <p>Explore sample guides for résumés, portfolios, and getting started.</p>
                        <small>Browse resources →</small>
                    </a>
                    <a className="resource" href={catalogModeHref('events.html')}>
                        <span className="resource-icon" aria-hidden="true">✳</span>
                        <span className="resource-label">EVENTS</span>
                        <h3>Meet your community</h3>
                        <p>See examples of ways to learn, connect, and find your people.</p>
                        <small>Explore events →</small>
                    </a>
                    <a className="resource" href={catalogModeHref('projects.html')}>
                        <span className="resource-icon" aria-hidden="true">↗</span>
                        <span className="resource-label">PROJECTS</span>
                        <h3>Make something yours</h3>
                        <p>Get inspired by hands-on project ideas you can shape your own way.</p>
                        <small>Explore projects →</small>
                    </a>
                </div>
            </section>
        </main>
    );
}
