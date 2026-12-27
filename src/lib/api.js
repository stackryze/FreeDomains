/**
 * API Service for Backend Communication
 * Handles all HTTP requests to the backend with authentication
 */

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// CSRF double-submit-cookie name set by the backend (middleware/csrf.js).
// Must match CSRF_COOKIE_NAME there (default: 'freedomains.csrf').
const CSRF_COOKIE_NAME = 'freedomains.csrf';
const CSRF_HEADER_NAME = 'x-csrf-token';
const CSRF_ERROR_CODES = new Set(['FREEDOMAINS-GUARD-007', 'FREEDOMAINS-GUARD-008']);
let cachedCsrfToken = null;
let csrfBootstrap = null;

/**
 * The CSRF cookie is host-only on the API host, so on a separate frontend host
 * document.cookie can only hold a stale legacy cookie scoped to the parent
 * domain. Only trust document.cookie when the frontend and API share a host.
 */
function apiSharesHost() {
    try {
        return new URL(API_BASE).hostname === window.location.hostname;
    } catch {
        return false;
    }
}

function getCookie(name) {
    const match = document.cookie
        .split('; ')
        .find((row) => row.startsWith(`${name}=`));
    return match ? decodeURIComponent(match.split('=').slice(1).join('=')) : undefined;
}

async function fetchCsrfToken() {
    if (apiSharesHost()) {
        const fromCookie = getCookie(CSRF_COOKIE_NAME);
        if (fromCookie) {
            cachedCsrfToken = fromCookie;
            return cachedCsrfToken;
        }
    }
    try {
        const res = await fetch(`${API_BASE}/auth/csrf`, { credentials: 'include' });
        const fromHeader = res.headers.get(CSRF_HEADER_NAME);
        if (fromHeader) {
            cachedCsrfToken = fromHeader;
            return cachedCsrfToken;
        }
        if (res.ok) {
            const body = await res.json();
            if (body?.csrfToken) {
                cachedCsrfToken = body.csrfToken;
                return cachedCsrfToken;
            }
        }
    } catch {
        // let the request proceed and surface the real error
    }
    return undefined;
}

async function resolveCsrfToken() {
    if (cachedCsrfToken) return cachedCsrfToken;
    return ensureCsrfSession();
}

/**
 * Persist the anonymous session cookie before any other credentialed API call.
 * A cold page load otherwise races GET /auth/me against GET /auth/csrf, each
 * minting a different session id, and the first POST fails CSRF verification.
 */
export function ensureCsrfSession() {
    if (cachedCsrfToken) return Promise.resolve(cachedCsrfToken);
    if (!csrfBootstrap) {
        csrfBootstrap = fetchCsrfToken().finally(() => {
            csrfBootstrap = null;
        });
    }
    return csrfBootstrap;
}

/**
 * Make authenticated API request
 */
async function apiRequest(endpoint, requestOptions = {}) {
    const { _csrfRetried = false, ...options } = requestOptions;
    const method = (options.method || 'GET').toUpperCase();
    const headers = {
        'Content-Type': 'application/json',
        // Custom header forces a CORS preflight on every request, which the
        // backend's origin allow-list then enforces; also required so simple
        // cross-site requests can't reach this API (2026-10-30 audit fix).
        'X-Requested-With': 'XMLHttpRequest',
        ...options.headers,
    };

    await ensureCsrfSession();

    if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
        const csrfToken = cachedCsrfToken || await resolveCsrfToken();
        if (csrfToken) {
            headers[CSRF_HEADER_NAME] = csrfToken;
        }
    }

    const config = {
        ...options,
        method,
        credentials: 'include', // Send cookies for session authentication
        headers,
    };

    try {
        const response = await fetch(`${API_BASE}${endpoint}`, config);
        const freshCsrf = response.headers.get(CSRF_HEADER_NAME);
        if (freshCsrf) cachedCsrfToken = freshCsrf;

        // Handle authentication errors
        if (response.status === 401) {
            // Redirect to login if unauthorized
            window.location.href = '/login';
            throw new Error('Unauthorized - please log in');
        }

        const contentType = response.headers.get('content-type') || '';
        const data = contentType.includes('application/json')
            ? await response.json()
            : { message: await response.text() };

        if (
            response.status === 403 &&
            !_csrfRetried &&
            CSRF_ERROR_CODES.has(data?.error?.code)
        ) {
            cachedCsrfToken = null;
            csrfBootstrap = null;
            return apiRequest(endpoint, { ...options, _csrfRetried: true });
        }

        if (!response.ok) {
            const rawError = data?.error ?? data?.message;
            let errorMessage = 'Request failed';
            let errorCode = null;
            if (typeof rawError === 'string' && rawError.trim()) {
                errorMessage = rawError;
            } else if (rawError && typeof rawError === 'object') {
                errorCode = rawError.code || null;
                errorMessage = rawError.message || rawError.error || JSON.stringify(rawError);
            } else if (!response.ok && response.statusText) {
                errorMessage = `Request failed (${response.status} ${response.statusText})`;
            }
            const formattedMessage = errorCode ? `${errorMessage} (${errorCode})` : errorMessage;
            const error = new Error(formattedMessage);
            error.status = response.status;
            error.code = errorCode;
            error.traceId = data?.trace_id || response.headers.get('x-trace-id') || null;
            if (data && typeof data === 'object' && typeof data.error === 'object') {
                data.errorObject = data.error;
                data.error = formattedMessage;
            }
            error.data = data;
            throw error;
        }

        return data;
    } catch (error) {
        console.error('API Request Error:', error);
        throw error;
    }
}

// ==================== AUTH ENDPOINTS ====================

export const authAPI = {
    /**
     * Get current user info
     */
    getCurrentUser: async () => {
        return apiRequest('/auth/user');
    },

    /**
     * Logout current user
     */
    logout: async () => {
        return apiRequest('/auth/logout', { method: 'POST' });
    },
};

// ==================== SUBDOMAIN ENDPOINTS ====================

export const subdomainAPI = {
    /**
     * Get all subdomains for current user
     * @param {boolean} includeDeleted - Include soft-deleted subdomains
     */
    list: async (includeDeleted = false) => {
        const query = includeDeleted ? '?includeDeleted=true' : '';
        return apiRequest(`/subdomains${query}`);
    },

    /**
     * Check if a subdomain name is available
     * @param {string} name - The subdomain name to check
     * @param {string} domain - The root domain (indevs.in, sryze.cc, ryzedns.org, or nx.kg)
     */
    checkAvailability: async (name, domain = 'indevs.in') => {
        return apiRequest(`/subdomains/check/${name}?domain=${encodeURIComponent(domain)}`);
    },

    /**
     * Create new subdomain
     * @param {Object} data - { name, recordType, recordValue }
     */
    create: async (data) => {
        return apiRequest('/subdomains', {
            method: 'POST',
            body: JSON.stringify(data),
        });
    },

    /**
     * Renew a subdomain
     * @param {string} id - Subdomain ID
     */
    renew: async (id) => {
        return apiRequest(`/subdomains/${id}/renew`, {
            method: 'POST',
        });
    },

    /**
     * Soft delete a subdomain
     * @param {string} id - Subdomain ID
     */
    delete: async (id) => {
        return apiRequest(`/subdomains/${id}`, {
            method: 'DELETE',
        });
    },

    /**
     * Restore a soft-deleted subdomain
     * @param {string} id - Subdomain ID
     */
    restore: async (id) => {
        return apiRequest(`/subdomains/${id}/restore`, {
            method: 'POST',
        });
    },

    /**
     * Update subdomain (if endpoint exists)
     * @param {string} id - Subdomain ID  
     * @param {Object} data - Update data
     */
    update: async (id, data) => {
        return apiRequest(`/subdomains/${id}`, {
            method: 'PATCH',
            body: JSON.stringify(data),
        });
    },

    /**
     * Get user activity/history
     */
    getActivity: async () => {
        return apiRequest('/subdomains/activity');
    },

    /**
     * Set DNS verification code on a subdomain
     * @param {string} id - Subdomain ID
     * @param {string} code - Verification code from DNS platform
     */
    setDnsVerificationCode: async (id, code) => {
        return apiRequest(`/subdomains/${id}/dns-verification`, {
            method: 'POST',
            body: JSON.stringify({ code }),
        });
    },

    // Nameservers
    updateNameservers: (id, nameservers, recordType) =>
        apiRequest(`/subdomains/${id}`, {
            method: 'PATCH',
            body: JSON.stringify({
                recordValue: Array.isArray(nameservers) ? nameservers.join(', ') : nameservers,
                recordType: recordType || 'NS'
            })
        }),

    // Generic methods for custom endpoints
    post: async (endpoint, data) => {
        return apiRequest(endpoint, {
            method: 'POST',
            body: JSON.stringify(data),
        });
    },

    patch: async (endpoint, data) => {
        return apiRequest(endpoint, {
            method: 'PATCH',
            body: JSON.stringify(data),
        });
    },

    get: async (endpoint) => {
        return apiRequest(endpoint);
    },
};

export const API = {
    auth: authAPI,
    subdomains: subdomainAPI
};
