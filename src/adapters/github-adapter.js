/**
 * CodeSync GitHub REST API Adapter
 */
import { GITHUB_ENDPOINTS } from '../utils/constants.js';
import { utf8ToBase64, base64ToUtf8 } from '../utils/formatters.js';
import { logger } from '../utils/logger.js';

export class GitHubAdapter {
  constructor(fetchFn = (typeof fetch !== 'undefined' ? fetch : null)) {
    this.fetch = fetchFn;
  }

  async _request(endpoint, token, options = {}) {
    if (!token) {
      throw new Error('GitHub authentication token is required.');
    }

    const url = endpoint.startsWith('http') ? endpoint : `${GITHUB_ENDPOINTS.API_BASE}${endpoint}`;
    const headers = {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'CodeSync-LeetCode-to-GitHub-Extension',
      ...(options.headers || {})
    };

    let response;
    try {
      response = await this.fetch(url, { ...options, headers });
    } catch (err) {
      logger.error('Network failure connecting to GitHub API', err);
      throw new Error(`Network failure connecting to GitHub API: ${err.message}`);
    }

    // Rate Limit Inspection
    const rateLimitRemaining = response.headers.get('x-ratelimit-remaining');
    const rateLimitReset = response.headers.get('x-ratelimit-reset');
    if (rateLimitRemaining !== null && parseInt(rateLimitRemaining, 10) === 0) {
      const resetDate = new Date(parseInt(rateLimitReset, 10) * 1000).toLocaleTimeString();
      throw new Error(`GitHub API rate limit exceeded. Resets at ${resetDate}.`);
    }

    if (!response.ok) {
      let errorBody = {};
      try {
        errorBody = await response.json();
      } catch {
        errorBody = { message: response.statusText };
      }

      if (response.status === 401) {
        throw new Error('GitHub token expired or invalid. Please reconnect your GitHub account.');
      }
      if (response.status === 403) {
        throw new Error(`GitHub permission denied: ${errorBody.message || 'Write permission required.'}`);
      }
      if (response.status === 404) {
        const error = new Error(`Resource not found on GitHub: ${errorBody.message || url}`);
        error.status = 404;
        throw error;
      }
      if (response.status === 409) {
        const error = new Error(`Conflict updating GitHub file: ${errorBody.message}`);
        error.status = 409;
        throw error;
      }

      throw new Error(`GitHub API error (${response.status}): ${errorBody.message || response.statusText}`);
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
