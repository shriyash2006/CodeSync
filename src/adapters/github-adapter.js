/**
 * CodeSync GitHub REST API Adapter
 * Robust, secure adapter using safeFetch to prevent WorkerGlobalScope Illegal invocation errors.
 */
import { GITHUB_ENDPOINTS } from '../utils/constants.js';
import { utf8ToBase64, base64ToUtf8 } from '../utils/formatters.js';
import { logger } from '../utils/logger.js';
import { safeFetch } from '../utils/http.js';

export class GitHubAdapter {
  constructor(fetchFn = null) {
    // If a custom fetch is provided (e.g. for testing mocks), wrap it cleanly
    this._customFetch = fetchFn;
  }

  _getFetch() {
    if (this._customFetch) {
      return (...args) => this._customFetch(...args);
    }
    return safeFetch;
  }

  async _request(endpoint, token, options = {}) {
    if (!token) {
      throw new Error('GitHub authentication token is required.');
    }

    // Sanitize token: remove accidental prefixes/whitespace, never log raw token
    const cleanToken = String(token).trim().replace(/^Bearer\s+/i, '').replace(/^token\s+/i, '');
    const url = endpoint.startsWith('http') ? endpoint : `${GITHUB_ENDPOINTS.API_BASE}${endpoint}`;

    const headers = {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${cleanToken}`,
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'CodeSync-LeetCode-to-GitHub-Extension',
      ...(options.headers || {})
    };

    const fetchCall = this._getFetch();
    let response;
    try {
      response = await fetchCall(url, { ...options, headers });
    } catch (err) {
      logger.error('Network failure connecting to GitHub API', err.message);
      const networkError = new Error(`Network failure connecting to GitHub API: ${err.message}`);
      networkError.name = 'GitHubNetworkError';
      networkError.isNetworkError = true;
      throw networkError;
    }

    // Rate Limit Inspection
    const rateLimitRemaining = response.headers?.get?.('x-ratelimit-remaining');
    const rateLimitReset = response.headers?.get?.('x-ratelimit-reset');
    if (rateLimitRemaining !== null && rateLimitRemaining !== undefined && parseInt(rateLimitRemaining, 10) === 0) {
      const resetTime = rateLimitReset
        ? new Date(parseInt(rateLimitReset, 10) * 1000).toLocaleTimeString()
        : 'the next hour';
      const rateLimitError = new Error(`GitHub API rate limit exceeded. Resets at ${resetTime}.`);
      rateLimitError.status = 403;
      rateLimitError.isRateLimit = true;
      throw rateLimitError;
    }

    if (!response.ok) {
      let errorBody = {};
      try {
        errorBody = await response.json();
      } catch {
        errorBody = { message: response.statusText };
      }

      const msg = errorBody.message || response.statusText || 'Unknown error';

      if (response.status === 401) {
        const err = new Error('GitHub authentication failed (401): Invalid or expired token. Please reconnect.');
        err.status = 401;
        throw err;
      }
      if (response.status === 403) {
        let detailedMsg = msg;
        if (msg.toLowerCase().includes('resource not accessible') || msg.toLowerCase().includes('token')) {
          detailedMsg = `${msg}
          
⚠️ Your GitHub token doesn't have the required 'repo' permissions.

Fix:
1. Go to https://github.com/settings/tokens
2. Generate a new token with 'repo' scope checked
3. Paste it in CodeSync Settings → GitHub Auth tab

For fine-grained tokens: grant 'Contents: Read and write' permission.`;
        }
        const err = new Error(`GitHub permission denied (403): ${detailedMsg}`);
        err.status = 403;
        throw err;
      }
      if (response.status === 404) {
        const err = new Error(`GitHub resource not found (404): ${msg}. Repository or file inaccessible.`);
        err.status = 404;
        throw err;
      }
      if (response.status === 409) {
        const err = new Error(`GitHub conflict (409): ${msg}`);
        err.status = 409;
        throw err;
      }

      const err = new Error(`GitHub API error (${response.status}): ${msg}`);
      err.status = response.status;
      throw err;
    }

    if (response.status === 204) {
      return null;
    }

    return response.json();
  }

  async getAuthenticatedUser(token) {
    return this._request('/user', token);
  }

  async getRepository(token, owner, repo) {
    return this._request(`/repos/${owner}/${repo}`, token);
  }

  async listUserRepositories(token) {
    return this._request('/user/repos?sort=updated&per_page=100&type=all', token);
  }

  async listBranches(token, owner, repo) {
    return this._request(`/repos/${owner}/${repo}/branches?per_page=100`, token);
  }

  async getFile(token, owner, repo, filePath, branch = 'main') {
    try {
      const encodedPath = encodeURIComponent(filePath).replace(/%2F/g, '/');
      const data = await this._request(`/repos/${owner}/${repo}/contents/${encodedPath}?ref=${encodeURIComponent(branch)}`, token);
      let content = '';
      if (data.content && data.encoding === 'base64') {
        content = base64ToUtf8(data.content);
      }
      return {
        sha: data.sha,
        path: data.path,
        content,
        exists: true
      };
    } catch (err) {
      if (err.status === 404) {
        return {
          sha: null,
          path: filePath,
          content: null,
          exists: false
        };
      }
      throw err;
    }
  }

  async createOrUpdateFile(token, owner, repo, filePath, contentStr, commitMessage, branch = 'main', existingSha = null) {
    const encodedPath = encodeURIComponent(filePath).replace(/%2F/g, '/');
    const base64Content = utf8ToBase64(contentStr);

    const body = {
      message: commitMessage,
      content: base64Content,
      branch
    };

    if (existingSha) {
      body.sha = existingSha;
    }

    return this._request(`/repos/${owner}/${repo}/contents/${encodedPath}`, token, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body)
    });
  }
}
