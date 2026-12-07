const configuredApiUrl = import.meta.env.VITE_SEARCH_API_URL?.trim();
const searchEndpoint = configuredApiUrl
    ? `${configuredApiUrl.replace(/\/+$/, '')}/api/search`
    : '';

export const isSearchApiConfigured = Boolean(searchEndpoint);

export async function searchApprovedListings({ query, page, category, signal }) {
    const categories = category !== 'all'
        ? [category]
        : page === 'internships'
            ? ['internship']
            : page === 'projects'
                ? ['project']
                : [];
    const response = await fetch(searchEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            query,
            content_kinds: page === 'events' ? ['event'] : ['opportunity'],
            categories,
            limit: 100,
            offset: 0,
        }),
        signal,
    });

    let payload;
    try {
        payload = await response.json();
    } catch {
        throw new Error(`Search API returned an invalid response (${response.status}).`);
    }

    if (!response.ok) {
        const detail = typeof payload?.detail === 'string' ? payload.detail : 'Search is temporarily unavailable.';
        throw new Error(detail);
    }
    if (!payload || !Array.isArray(payload.items)) {
        throw new Error('Search API response is missing its results.');
    }

    return payload.items;
}
