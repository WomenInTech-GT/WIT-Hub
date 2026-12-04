import { useEffect, useState } from 'react';

const emptyCatalog = {
    internships: [],
    events: [],
    projects: [],
};

function isRecord(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function validateItems(items, collection) {
    if (!Array.isArray(items)) {
        throw new Error(`Published ${collection} data must be an array.`);
    }

    return items.map((item, index) => {
        if (!isRecord(item)) {
            throw new Error(`Published ${collection} item ${index + 1} must be an object.`);
        }

        for (const field of ['id', 'title', 'category', 'description', 'url']) {
            if (typeof item[field] !== 'string' || item[field].trim() === '') {
                throw new Error(`Published ${collection} item ${index + 1} is missing ${field}.`);
            }
        }

        let url;
        try {
            url = new URL(item.url);
        } catch {
            throw new Error(`Published ${collection} item ${index + 1} has an invalid URL.`);
        }

        if (!['http:', 'https:'].includes(url.protocol)) {
            throw new Error(`Published ${collection} item ${index + 1} has an invalid URL protocol.`);
        }

        if (item.tags !== undefined && (!Array.isArray(item.tags) || item.tags.some((tag) => typeof tag !== 'string'))) {
            throw new Error(`Published ${collection} item ${index + 1} has invalid tags.`);
        }

        return item;
    });
}

export async function fetchPublishedCatalog(signal) {
    const url = new URL(`${import.meta.env.BASE_URL}content/catalog.json`, window.location.href);
    const response = await fetch(url, { signal });
    if (!response.ok) {
        throw new Error(`Could not load published content (${response.status}).`);
    }

    let payload;
    try {
        payload = await response.json();
    } catch {
        throw new Error('Published content is not valid JSON.');
    }

    if (!isRecord(payload) || payload.version !== 1) {
        throw new Error('Published content has an unsupported format.');
    }

    return {
        internships: validateItems(payload.internships, 'internships'),
        events: validateItems(payload.events, 'events'),
        projects: validateItems(payload.projects, 'projects'),
    };
}

export function usePublishedCatalog() {
    const [catalog, setCatalog] = useState(emptyCatalog);
    const [status, setStatus] = useState('loading');
    const [error, setError] = useState('');
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        const controller = new AbortController();
        setStatus('loading');
        setError('');

        fetchPublishedCatalog(controller.signal)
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
    }, [attempt]);

    return {
        catalog,
        status,
        error,
        retry: () => setAttempt((current) => current + 1),
    };
}
