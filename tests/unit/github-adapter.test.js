import test from 'node:test';
import assert from 'node:assert/strict';
import { GitHubAdapter } from '../../src/adapters/github-adapter.js';
import { safeFetch } from '../../src/utils/http.js';
import { utf8ToBase64 } from '../../src/utils/formatters.js';

test('GitHubAdapter - safeFetch wrapper prevents Illegal invocation', async () => {
  // Test that safeFetch is a function that calls globalThis.fetch with proper context
  assert.equal(typeof safeFetch, 'function');
  const originalFetch = globalThis.fetch;
  let invokedWithContext = null;

  globalThis.fetch = function (...args) {
    invokedWithContext = this;
    return Promise.resolve({
      ok: true,
      headers: new Headers(),
      json: async () => ({ login: 'testuser' })
    });
  };

  try {
    const adapter = new GitHubAdapter(); // Uses default safeFetch
    const user = await adapter.getAuthenticatedUser('ghp_test123');
    assert.equal(user.login, 'testuser');
    // Context must be globalThis, NOT the GitHubAdapter instance
    assert.notEqual(invokedWithContext, adapter);
    assert.equal(invokedWithContext, globalThis);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('GitHubAdapter - Headers formatting and token sanitization', async () => {
  let capturedHeaders = null;
  const mockFetch = async (url, options) => {
    capturedHeaders = options.headers;
    return {
      ok: true,
      headers: new Headers(),
      json: async () => ({ login: 'shriyash2006' })
    };
  };

  const adapter = new GitHubAdapter(mockFetch);

  // Test token with accidental "Bearer " prefix and surrounding spaces
  await adapter.getAuthenticatedUser('  Bearer my_secret_token_abc  ');
  assert.equal(capturedHeaders.Authorization, 'Bearer my_secret_token_abc');
  assert.equal(capturedHeaders.Accept, 'application/vnd.github+json');
  assert.equal(capturedHeaders['X-GitHub-Api-Version'], '2022-11-28');
  assert.equal(capturedHeaders['User-Agent'], 'CodeSync-LeetCode-to-GitHub-Extension');
});

test('GitHubAdapter - GET /user', async () => {
  let requestedUrl = null;
  const mockFetch = async (url) => {
    requestedUrl = url;
    return {
      ok: true,
      headers: new Headers(),
      json: async () => ({ login: 'shriyash2006', name: 'SHRIYASH SAHU' })
    };
  };

  const adapter = new GitHubAdapter(mockFetch);
  const user = await adapter.getAuthenticatedUser('token123');
  assert.equal(requestedUrl, 'https://api.github.com/user');
  assert.equal(user.login, 'shriyash2006');
});

test('GitHubAdapter - GET /repos/shriyash2006/Leetcode-Solutions', async () => {
  let requestedUrl = null;
  const mockFetch = async (url) => {
    requestedUrl = url;
    return {
      ok: true,
      headers: new Headers(),
      json: async () => ({
        full_name: 'shriyash2006/Leetcode-Solutions',
        default_branch: 'main',
        permissions: { push: true, pull: true }
      })
    };
  };

  const adapter = new GitHubAdapter(mockFetch);
  const repo = await adapter.getRepository('token123', 'shriyash2006', 'Leetcode-Solutions');
  assert.equal(requestedUrl, 'https://api.github.com/repos/shriyash2006/Leetcode-Solutions');
  assert.equal(repo.full_name, 'shriyash2006/Leetcode-Solutions');
  assert.equal(repo.default_branch, 'main');
  assert.equal(repo.permissions.push, true);
});

test('GitHubAdapter - Contents API (GET and PUT)', async () => {
  const content = 'class Solution { }';
  let putBody = null;

  const mockFetch = async (url, options = {}) => {
    if (options.method === 'PUT') {
      putBody = JSON.parse(options.body);
      return {
        ok: true,
        headers: new Headers(),
        json: async () => ({
          commit: { sha: 'sha_new_commit', message: putBody.message },
          content: { sha: 'sha_new_blob', path: 'Easy/0001-Two-Sum/Solution.java' }
        })
      };
    }
    return {
      ok: true,
      headers: new Headers(),
      json: async () => ({
        sha: 'sha_existing_blob',
        path: 'Easy/0001-Two-Sum/Solution.java',
        content: utf8ToBase64(content),
        encoding: 'base64'
      })
    };
  };

  const adapter = new GitHubAdapter(mockFetch);

  // 1. GET Contents
  const file = await adapter.getFile('token123', 'shriyash2006', 'Leetcode-Solutions', 'Easy/0001-Two-Sum/Solution.java', 'main');
  assert.equal(file.exists, true);
  assert.equal(file.content, content);
  assert.equal(file.sha, 'sha_existing_blob');

  // 2. PUT Contents
  const putRes = await adapter.createOrUpdateFile(
    'token123',
    'shriyash2006',
    'Leetcode-Solutions',
    'Easy/0001-Two-Sum/Solution.java',
    content,
    'feat(leetcode): add Two Sum solution',
    'main',
    'sha_existing_blob'
  );
  assert.equal(putRes.commit.sha, 'sha_new_commit');
  assert.equal(putBody.sha, 'sha_existing_blob');
});

test('GitHubAdapter - HTTP 401 Invalid or Expired Token', async () => {
  const mockFetch = async () => ({
    ok: false,
    status: 401,
    headers: new Headers(),
    json: async () => ({ message: 'Bad credentials' })
  });

  const adapter = new GitHubAdapter(mockFetch);
  await assert.rejects(
    async () => adapter.getAuthenticatedUser('expired_token'),
    (err) => {
      assert.equal(err.status, 401);
      assert.match(err.message, /401/);
      assert.match(err.message, /Invalid or expired token/);
      return true;
    }
  );
});

test('GitHubAdapter - HTTP 403 Permission Denied or Rate Limit', async () => {
  const mockFetch = async () => ({
    ok: false,
    status: 403,
    headers: new Headers(),
    json: async () => ({ message: 'Resource not accessible by personal access token' })
  });

  const adapter = new GitHubAdapter(mockFetch);
  await assert.rejects(
    async () => adapter.getRepository('token123', 'shriyash2006', 'Leetcode-Solutions'),
    (err) => {
      assert.equal(err.status, 403);
      assert.match(err.message, /403/);
      assert.match(err.message, /permission denied/i);
      return true;
    }
  );
});

test('GitHubAdapter - HTTP 404 Repository or File Inaccessible', async () => {
  const mockFetch = async () => ({
    ok: false,
    status: 404,
    headers: new Headers(),
    json: async () => ({ message: 'Not Found' })
  });

  const adapter = new GitHubAdapter(mockFetch);
  await assert.rejects(
    async () => adapter.getRepository('token123', 'shriyash2006', 'NonExistent-Repo'),
    (err) => {
      assert.equal(err.status, 404);
      assert.match(err.message, /404/);
      assert.match(err.message, /resource not found/i);
      return true;
    }
  );
});

test('GitHubAdapter - Network Exception (Offline/DNS failure)', async () => {
  const mockFetch = async () => {
    throw new TypeError('fetch failed: ENOTFOUND api.github.com');
  };

  const adapter = new GitHubAdapter(mockFetch);
  await assert.rejects(
    async () => adapter.getAuthenticatedUser('token123'),
    (err) => {
      assert.equal(err.isNetworkError, true);
      assert.match(err.message, /Network failure connecting to GitHub API/);
      return true;
    }
  );
});
