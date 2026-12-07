import React, { useState } from 'react';
import { catalogModeHref } from './publishedCatalog.js';

const resources = [
    {
        category: 'Résumés',
        icon: '✎',
        title: 'Build your first tech résumé',
        description: 'Turn class projects, volunteer work, and the skills you already use into a clear starting résumé.',
        details: 'Quick guide · Starting out',
        tone: 'butter',
    },
    {
        category: 'Portfolios',
        icon: '↗',
        title: 'Tell the story behind your work',
        description: 'A simple structure for showing what you made, how you approached it, and what you learned.',
        details: 'Portfolio guide · Any stage',
        tone: 'lilac',
    },
    {
        category: 'Interviews',
        icon: '◌',
        title: 'Practice interview answers that sound like you',
        description: 'Prepare a few honest stories about challenges, collaboration, and the work you enjoy.',
        details: 'Practice guide · Applying',
        tone: 'peach',
    },
    {
        category: 'Networking',
        icon: '✳',
        title: 'Write a first networking message',
        description: 'Reach out with curiosity and a clear question, even when you are new to the field.',
        details: 'Message prompts · Starting out',
        tone: 'mint',
    },
    {
        category: 'Career exploration',
        icon: '⌘',
        title: 'Explore roles across tech',
        description: 'Compare different kinds of work and notice which problems you would like to help solve.',
        details: 'Reflection guide · Any stage',
        tone: 'butter',
    },
    {
        category: 'Résumés',
        icon: '✧',
        title: 'Make project experience easy to scan',
        description: 'Practice writing concise bullets that explain your contribution and the tools you used.',
        details: 'Worksheet · Applying',
        tone: 'lilac',
    },
];

export default function ResourcePreviews() {
    const [category, setCategory] = useState('All resources');
    const [query, setQuery] = useState('');
    const categories = ['All resources', ...new Set(resources.map((resource) => resource.category))];
    const visibleResources = resources.filter((resource) => {
        const matchesCategory = category === 'All resources' || resource.category === category;
        const searchableText = `${resource.category} ${resource.title} ${resource.description} ${resource.details}`.toLowerCase();
        return matchesCategory && searchableText.includes(query.trim().toLowerCase());
    });

    return (
        <section className="preview-listings" aria-labelledby="resource-previews-title">
            <div className="preview-notice" role="note">
                <span aria-hidden="true">✳</span>
                <p><strong>Sample content for preview.</strong> These examples show the kinds of practical resources this library will feature.</p>
            </div>
            <div className="preview-listings-heading">
                <div>
                    <p className="eyebrow">A FEW IDEAS TO GET YOU STARTED</p>
                    <h2 id="resource-previews-title">Explore the possibilities.</h2>
                </div>
                <label className="preview-search">
                    <span aria-hidden="true">⌕</span>
                    <input
                        type="search"
                        aria-label="Search career resources"
                        placeholder="Search examples…"
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                    />
                </label>
            </div>
            <div className="preview-category-tabs" role="group" aria-label="Filter resource examples by category">
                {categories.map((item) => (
                    <button
                        key={item}
                        type="button"
                        className={category === item ? 'selected' : ''}
                        aria-pressed={category === item}
                        onClick={() => setCategory(item)}
                    >
                        {item}
                    </button>
                ))}
            </div>
            {visibleResources.length > 0 ? (
                <div className="preview-card-grid">
                    {visibleResources.map((resource) => (
                        <article className="preview-card" key={resource.title}>
                            <div className={`preview-card-art ${resource.tone}`} aria-hidden="true">
                                <span>{resource.icon}</span>
                                <span className="preview-card-label">SAMPLE</span>
                            </div>
                            <div className="preview-card-body">
                                <span className="tag">{resource.category}</span>
                                <h3>{resource.title}</h3>
                                <p>{resource.description}</p>
                                <div className="preview-card-meta">{resource.details}</div>
                                <a className="preview-card-link" href={catalogModeHref('quiz.html')}>
                                    Find your next step <span aria-hidden="true">→</span>
                                </a>
                            </div>
                        </article>
                    ))}
                </div>
            ) : (
                <p className="preview-empty" role="status">No examples match that search. Try another keyword or category.</p>
            )}
            <p className="preview-result-count" role="status" aria-live="polite">
                Showing {visibleResources.length} {visibleResources.length === 1 ? 'sample' : 'samples'}
            </p>
        </section>
    );
}
