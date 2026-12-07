import React, { useState } from 'react';
import { usePublishedCatalog } from './publishedCatalog.js';
import { isSearchApiConfigured, searchApprovedListings } from './searchApi.js';

const collectionLabels = {
    internships: 'internships',
    events: 'events',
    projects: 'projects',
};

function formatDate(value) {
    if (!value) return null;
    const date = new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T12:00:00` : value);
    if (Number.isNaN(date.getTime())) return value;
    return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(date);
}

function ListingCard({ item, page, index, isDemo }) {
    const tone = ['mint', 'lilac', 'peach', 'butter'][index % 4];
    const date = formatDate(page === 'events'
        ? item.start_date ?? item.starts_at
        : item.deadline_date ?? item.deadline_at);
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
    const { catalog, isDemo, status: catalogStatus, error: catalogError, retry: retryCatalog } = usePublishedCatalog();
    const [category, setCategory] = useState('all');
    const [query, setQuery] = useState('');
    const [remoteItems, setRemoteItems] = useState([]);
    const [remoteCategories, setRemoteCategories] = useState([]);
    const [remoteStatus, setRemoteStatus] = useState('loading');
    const [remoteError, setRemoteError] = useState('');
    const [remoteAttempt, setRemoteAttempt] = useState(0);
    const useSearchApi = !isDemo && isSearchApiConfigured;

    React.useEffect(() => {
        if (!useSearchApi) return undefined;

        const controller = new AbortController();
        const timer = window.setTimeout(() => {
            setRemoteStatus('loading');
            setRemoteError('');
            searchApprovedListings({ query, page, category, signal: controller.signal })
                .then((items) => {
                    setRemoteItems(items);
                    if (!query.trim() && category === 'all') {
                        setRemoteCategories([...new Set(items.map((item) => item.category))]
                            .sort((a, b) => a.localeCompare(b)));
                    }
                    setRemoteStatus('success');
                })
                .catch((cause) => {
                    if (cause instanceof DOMException && cause.name === 'AbortError') return;
                    setRemoteStatus('error');
                    setRemoteError(cause instanceof Error ? cause.message : 'An unexpected error occurred.');
                });
        }, 250);

        return () => {
            window.clearTimeout(timer);
            controller.abort();
        };
    }, [category, page, query, remoteAttempt, useSearchApi]);

    const items = useSearchApi ? remoteItems : catalog[page];
    const categories = useSearchApi
        ? remoteCategories
        : [...new Set(items.map((item) => item.category))].sort((a, b) => a.localeCompare(b));
    const filteredItems = useSearchApi
        ? items
        : items.filter((item) => {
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
    const status = useSearchApi ? remoteStatus : catalogStatus;
    const error = useSearchApi ? remoteError : catalogError;
    const retry = useSearchApi ? () => setRemoteAttempt((current) => current + 1) : retryCatalog;
    const emptyMessage = useSearchApi
        ? query.trim() || category !== 'all'
            ? `No ${page} match that search. Try another keyword or category.`
            : `No approved ${page} are available yet.`
        : items.length === 0
            ? isDemo
                ? `No ${page} listings are included in this demo preview.`
                : `No approved ${page} are available yet.`
            : `No ${page} match that search. Try another keyword or category.`;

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
                    <p><strong>Unverified draft preview.</strong> These listings have not been editorially approved; details may be incomplete or out of date. <a href="index.html?approved=1">View approved listings only.</a></p>
                </div>
            )}
            {!isDemo && (
                <div className="preview-note" role="note">
                    <p>
                        <strong>Approved listings only.</strong>{' '}
                        {useSearchApi && 'Search is connected to the WIT-Hub API. '}
                        <a href="index.html">View the draft preview.</a>
                    </p>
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

            {status === 'loading' && <p className="catalog-status" role="status">Loading {isDemo ? 'demo' : 'approved'} {page}…</p>}
            {status === 'error' && (
                <div className="catalog-error" role="alert">
                    <p>{useSearchApi ? 'Search could not be completed' : 'Catalog content could not be loaded'}: {error}</p>
                    <button type="button" onClick={retry}>Try again</button>
                </div>
            )}
            {status === 'success' && filteredItems.length > 0 && (
                <div className={`preview-card-grid preview-card-grid-${page}`}>
                    {filteredItems.map((item, index) => <ListingCard key={item.id} item={item} page={page} index={index} isDemo={isDemo} />)}
                </div>
            )}
            {status === 'success' && filteredItems.length === 0 && (
                <p className="preview-empty" role="status">{emptyMessage}</p>
            )}
            {status === 'success' && items.length > 0 && (
                <p className="preview-result-count" role="status" aria-live="polite">
                    {useSearchApi
                        ? `Showing ${filteredItems.length}${filteredItems.length === 100 ? ' (maximum per search)' : ''} approved ${page}`
                        : `Showing ${filteredItems.length} of ${items.length} ${page}`}
                </p>
            )}
        </section>
    );
}
