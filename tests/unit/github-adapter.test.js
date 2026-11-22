import test from 'node:test';
import assert from 'node:assert/strict';
import { GitHubAdapter } from '../../src/adapters/github-adapter.js';
import { utf8ToBase64 } from '../../src/utils/formatters.js';

test('GitHubAdapter - getAuthenticatedUser', async () => {
  const mockFetch = async (url, options) => {
    assert.equal(options.headers.Authorization, 'Bearer test_token');
    return {
      ok: true,
      headers: new Headers(),
      json: async () => ({ login: 'shriyash2006', name: 'Shriyash Sahu' })
    };
  };

  const adapter = new GitHubAdapter(mockFetch);
  const user = await adapter.getAuthenticatedUser('test_token');
  assert.equal(user.login, 'shriyash2006');
});

test('GitHubAdapter - getFile (exists)', async () => {
  const content = 'class Solution {}';
  const mockFetch = async () => ({
    ok: true,
    headers: new Headers(),
    json: async () => ({
      sha: '1234567890',
      path: 'Easy/0001-Two-Sum/Solution.java',
      content: utf8ToBase64(content),
      encoding: 'base64'
    })
  });

  const adapter = new GitHubAdapter(mockFetch);
  const file = await adapter.getFile('test_token', 'shriyash2006', 'Leetcode-Solutions', 'Easy/0001-Two-Sum/Solution.java');
  assert.equal(file.exists, true);
  assert.equal(file.sha, '1234567890');
  assert.equal(file.content, content);
});

test('GitHubAdapter - getFile (not found 404 returns exists: false)', async () => {
  const mockFetch = async () => ({
    ok: false,
    status: 404,
    headers: new Headers(),
    json: async () => ({ message: 'Not Found' })
  });

  const adapter = new GitHubAdapter(mockFetch);
  const file = await adapter.getFile('test_token', 'shriyash2006', 'Leetcode-Solutions', 'NonExistent.java');
  assert.equal(file.exists, false);
  assert.equal(file.sha, null);
  assert.equal(file.content, null);
});

test('GitHubAdapter - createOrUpdateFile', async () => {
  let calledBody = null;
  const mockFetch = async (url, options) => {
    calledBody = JSON.parse(options.body);
    return {
      ok: true,
      headers: new Headers(),
      json: async () => ({
        commit: { sha: 'commit_sha_123', message: calledBody.message },
        content: { sha: 'blob_sha_123', path: 'Easy/0001-Two-Sum/Solution.java' }
      })
    };
  };

  const adapter = new GitHubAdapter(mockFetch);
  const res = await adapter.createOrUpdateFile(
    'test_token',
    'shriyash2006',
    'Leetcode-Solutions',
    'Easy/0001-Two-Sum/Solution.java',
    'class Solution {}',
    'feat(leetcode): add Two Sum solution',
    'main',
    'existing_sha_456'
  );

  assert.equal(res.commit.sha, 'commit_sha_123');
  assert.equal(calledBody.sha, 'existing_sha_456');
  assert.equal(calledBody.branch, 'main');
});

test('GitHubAdapter - Error handling (401 Expired Token)', async () => {
  const mockFetch = async () => ({
    ok: false,
    status: 401,
    headers: new Headers(),
    json: async () => ({ message: 'Bad credentials' })
  });

  const adapter = new GitHubAdapter(mockFetch);
  await assert.rejects(
    async () => adapter.getAuthenticatedUser('bad_token'),
    /token expired or invalid/
  );
});

test('GitHubAdapter - Rate Limit Detection', async () => {
  const headers = new Headers();
  headers.set('x-ratelimit-remaining', '0');
  headers.set('x-ratelimit-reset', String(Math.floor(Date.now() / 1000) + 3600));

  const mockFetch = async () => ({
    ok: false,
    status: 403,
    headers,
    json: async () => ({ message: 'API rate limit exceeded' })
  });

  const adapter = new GitHubAdapter(mockFetch);
  await assert.rejects(
    async () => adapter.getAuthenticatedUser('test_token'),
    /rate limit exceeded/
  );
});
