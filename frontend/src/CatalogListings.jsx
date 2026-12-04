import React, { useState } from 'react';
import { usePublishedCatalog } from './publishedCatalog.js';

const collectionLabels = {
    internships: 'internships',
    events: 'events',
    projects: 'projects',
};

function formatDate(value) {
    if (!value) return null;
    const date = new Date(`${value}T12:00:00`);
    if (Number.isNaN(date.getTime())) return value;
    return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(date);
}

function ListingCard({ item, page, index, isDemo }) {
    const tone = ['mint', 'lilac', 'peach', 'butter'][index % 4];
    const date = formatDate(page === 'events' ? item.start_date : item.deadline_date);
    const metadata = page === 'projects'
        ? [item.team, item.year].filter(Boolean).join(' · ')
        : [item.organization, item.location, date && (page === 'events' ? `Date: ${date}` : `Deadline: ${date}`)]
            .filter(Boolean)
            .join(' · ');

    return (
        <article className="preview-card">
            <div className={`preview-card-art ${tone}`} aria-hidden="true">
                <span>{page === 'projects' ? '↗' : page === 'events' ? '✳' : '⌘'}</span>
                <span className="preview-card-label">{isDemo ? 'DEMO · UNVERIFIED' : page.slice(0, -1).toUpperCase()}</span>
            </div>
            <div className="preview-card-body">
                <span className="tag">{item.category}</span>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
                {page === 'projects' && item.technologies?.length > 0 && (
                    <p className="catalog-technologies">{item.technologies.join(' · ')}</p>
                )}
                {metadata && <div className="preview-card-meta">{metadata}</div>}
                <a className="preview-card-link" href={item.url} target="_blank" rel="noopener noreferrer">
                    View official details <span aria-hidden="true">↗</span>
                </a>
            </div>
        </article>
    );
}

export default function CatalogListings({ page }) {
    const { catalog, isDemo, status, error, retry } = usePublishedCatalog();
    const [category, setCategory] = useState('all');
    const [query, setQuery] = useState('');
    const items = catalog[page];
    const categories = [...new Set(items.map((item) => item.category))].sort((a, b) => a.localeCompare(b));
    const filteredItems = items.filter((item) => {
        const matchesCategory = category === 'all' || item.category === category;
        const searchableText = [
            item.title,
            item.category,
            item.description,
            item.organization,
            item.location,
            item.team,
            ...(item.tags ?? []),
            ...(item.technologies ?? []),
        ].filter(Boolean).join(' ').toLowerCase();
        return matchesCategory && searchableText.includes(query.trim().toLowerCase());
    });

    return (
        <section className={`preview-listings preview-listings-${page}`} aria-labelledby={`${page}-listings-title`}>
            <div className="preview-listings-heading">
                <div>
                    <p className="eyebrow">CURATED FOR YOUR NEXT STEP</p>
                    <h2 id={`${page}-listings-title`}>Explore {collectionLabels[page]}.</h2>
                </div>
                <label className="preview-search">
                    <span aria-hidden="true">⌕</span>
                    <input
                        type="search"
                        aria-label={`Search ${page}`}
                        placeholder={`Search ${page}…`}
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                    />
                </label>
            </div>

            {isDemo && (
                <div className="preview-note demo-preview-note" role="note">
                    <span aria-hidden="true">!</span>
                    <p><strong>Unverified demo preview.</strong> These draft listings are for demonstration only; details may be incomplete or out of date. They have not been approved for publication, and student-project publication permission is unconfirmed.</p>
                </div>
            )}

            {categories.length > 0 && (
                <div className="preview-category-tabs" role="group" aria-label={`Filter ${page} by category`}>
                    <button
                        type="button"
                        className={category === 'all' ? 'selected' : ''}
                        aria-pressed={category === 'all'}
                        onClick={() => setCategory('all')}
                    >
                        All {page}
                    </button>
                    {categories.map((itemCategory) => (
                        <button
                            key={itemCategory}
                            type="button"
                            className={category === itemCategory ? 'selected' : ''}
                            aria-pressed={category === itemCategory}
                            onClick={() => setCategory(itemCategory)}
                        >
                            {itemCategory}
                        </button>
                    ))}
                </div>
            )}

            {status === 'loading' && <p className="catalog-status" role="status">Loading {isDemo ? 'demo' : 'published'} {page}…</p>}
            {status === 'error' && (
                <div className="catalog-error" role="alert">
                    <p>Catalog content could not be loaded: {error}</p>
                    <button type="button" onClick={retry}>Try again</button>
                </div>
            )}
            {status === 'success' && filteredItems.length > 0 && (
                <div className={`preview-card-grid preview-card-grid-${page}`}>
                    {filteredItems.map((item, index) => <ListingCard key={item.id} item={item} page={page} index={index} isDemo={isDemo} />)}
                </div>
            )}
            {status === 'success' && filteredItems.length === 0 && (
                <p className="preview-empty" role="status">
                    {items.length === 0
                        ? isDemo ? `No ${page} listings are included in this demo preview.` : `No published ${page} yet. Approved content will appear here.`
                        : `No ${page} match that search. Try another keyword or category.`}
                </p>
            )}
            {status === 'success' && items.length > 0 && (
                <p className="preview-result-count" role="status" aria-live="polite">
                    Showing {filteredItems.length} of {items.length} {page}
                </p>
            )}
        </section>
    );
}
