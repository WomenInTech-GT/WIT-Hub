import { useEffect, useState } from 'react';

const emptyCatalog = {
    internships: [],
    events: [],
    projects: [],
    opportunities: [],
    programs: [],
    resources: [],
};

function isRecord(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function validateItems(items, collection) {
    if (!Array.isArray(items)) {
        throw new Error(`Catalog ${collection} data must be an array.`);
    }

    return items.map((item, index) => {
        if (!isRecord(item)) {
            throw new Error(`Catalog ${collection} item ${index + 1} must be an object.`);
        }

        for (const field of ['id', 'title', 'category', 'description', 'url']) {
            if (typeof item[field] !== 'string' || item[field].trim() === '') {
                throw new Error(`Catalog ${collection} item ${index + 1} is missing ${field}.`);
            }
        }

        let url;
        try {
            url = new URL(item.url);
        } catch {
            throw new Error(`Catalog ${collection} item ${index + 1} has an invalid URL.`);
        }

        if (!['http:', 'https:'].includes(url.protocol)) {
            throw new Error(`Catalog ${collection} item ${index + 1} has an invalid URL protocol.`);
        }

        if (item.tags !== undefined && (!Array.isArray(item.tags) || item.tags.some((tag) => typeof tag !== 'string'))) {
            throw new Error(`Catalog ${collection} item ${index + 1} has invalid tags.`);
        }

        return item;
    });
}

export async function fetchPublishedCatalog(signal, isDemo = false) {
    const filename = isDemo ? 'catalog.demo.json' : 'catalog.json';
    const url = new URL(`${import.meta.env.BASE_URL}content/${filename}`, window.location.href);
    const response = await fetch(url, { signal });
    if (!response.ok) {
        throw new Error(`Could not load catalog content (${response.status}).`);
    }

    let payload;
    try {
        payload = await response.json();
    } catch {
        throw new Error('Catalog content is not valid JSON.');
    }

    if (!isRecord(payload) || payload.version !== 1) {
        throw new Error('Catalog content has an unsupported format.');
    }
    if (isDemo && payload.demo_only !== true) {
        throw new Error('Demo content is missing its demo-only marker.');
    }
    if (isDemo && typeof payload.notice !== 'string') {
        throw new Error('Demo content is missing its unverified-preview notice.');
    }

    const additionalCollections = isDemo
        ? {
            opportunities: validateItems(payload.opportunities, 'opportunities'),
            programs: validateItems(payload.programs, 'programs'),
            resources: validateItems(payload.resources, 'resources'),
        }
        : { opportunities: [], programs: [], resources: [] };

    return {
        internships: validateItems(payload.internships, 'internships'),
        events: validateItems(payload.events, 'events'),
        projects: validateItems(payload.projects, 'projects'),
        ...additionalCollections,
    };
}

export function usePublishedCatalog() {
    const [catalog, setCatalog] = useState(emptyCatalog);
    const [status, setStatus] = useState('loading');
    const [error, setError] = useState('');
    const [attempt, setAttempt] = useState(0);
    const isDemo = new URLSearchParams(window.location.search).get('approved') !== '1';

    useEffect(() => {
        const controller = new AbortController();
        setStatus('loading');
        setError('');

        fetchPublishedCatalog(controller.signal, isDemo)
            .then((data) => {
                setCatalog(data);
                setStatus('success');
            })
            .catch((cause) => {
                if (cause instanceof DOMException && cause.name === 'AbortError') return;
                setStatus('error');
                setError(cause instanceof Error ? cause.message : 'An unexpected error occurred.');
            });

        return () => controller.abort();
    }, [attempt, isDemo]);

    return {
        catalog,
        isDemo,
        status,
        error,
        retry: () => setAttempt((current) => current + 1),
    };
}

export function catalogModeHref(path) {
    const search = new URLSearchParams(window.location.search);
    const mode = search.get('approved') === '1'
        ? 'approved=1'
        : search.get('demo') === '1'
            ? 'demo=1'
            : '';
    return mode ? `${path}?${mode}` : path;
}
