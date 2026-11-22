import test from 'node:test';
import assert from 'node:assert/strict';
import { GitHubAuth } from '../../src/auth/github-auth.js';
import { storage } from '../../src/storage/storage.js';

test('GitHubAuth - startDeviceFlow', async () => {
  const mockFetch = async () => ({
    ok: true,
    json: async () => ({
      device_code: 'dev_123',
      user_code: 'WDJB-NJTZ',
      verification_uri: 'https://github.com/login/device',
      expires_in: 900,
      interval: 5
    })
  });

  const auth = new GitHubAuth(null, mockFetch);
  const res = await auth.startDeviceFlow('client_id_test');
  assert.equal(res.deviceCode, 'dev_123');
  assert.equal(res.userCode, 'WDJB-NJTZ');
  assert.equal(res.verificationUri, 'https://github.com/login/device');
});

test('GitHubAuth - checkDeviceFlowStatus pending & success', async () => {
  await storage.clear();

  // Pending case
  const mockPendingFetch = async () => ({
    ok: true,
    json: async () => ({ error: 'authorization_pending' })
  });

  const authPending = new GitHubAuth(null, mockPendingFetch);
  const pendingRes = await authPending.checkDeviceFlowStatus('client_id_test', 'dev_123');
  assert.equal(pendingRes.status, 'pending');

  // Success case
  const mockSuccessFetch = async () => ({
    ok: true,
    json: async () => ({ access_token: 'gho_secret123', token_type: 'bearer' })
  });

  const mockAdapter = {
    async getAuthenticatedUser() {
      return { login: 'shriyash2006', name: 'Shriyash', avatar_url: 'https://avatar.url' };
    }
  };

  const authSuccess = new GitHubAuth(mockAdapter, mockSuccessFetch);
  const successRes = await authSuccess.checkDeviceFlowStatus('client_id_test', 'dev_123');
  assert.equal(successRes.status, 'success');
  assert.equal(await storage.getAuthToken(), 'gho_secret123');
  const profile = await storage.getUserProfile();
  assert.equal(profile.username, 'shriyash2006');
});

test('GitHubAuth - setPersonalAccessToken & disconnect', async () => {
  await storage.clear();

  const mockAdapter = {
    async getAuthenticatedUser(token) {
      assert.equal(token, 'ghp_pat123');
      return { login: 'shriyash2006', name: 'Shriyash Sahu', avatar_url: 'https://avatar' };
    }
  };

  const auth = new GitHubAuth(mockAdapter);
  const res = await auth.setPersonalAccessToken('ghp_pat123');
  assert.equal(res.success, true);
  assert.equal(await storage.getAuthToken(), 'ghp_pat123');

  // Disconnect
  await auth.disconnect();
  assert.equal(await storage.getAuthToken(), null);
  assert.equal(await storage.getUserProfile(), null);
});

test('GitHubAuth - getStatus requires BOTH GET /user and GET /repos to succeed', async () => {
  await storage.clear();

  // Case 1: No token
  const authNoToken = new GitHubAuth();
  const status1 = await authNoToken.getStatus();
  assert.equal(status1.connected, false);

  // Case 2: Token valid, but repository 404 or inaccessible
  await storage.saveAuth('test_token_abc', 'pat');
  await storage.saveConfig({ repository: 'shriyash2006/Leetcode-Solutions' });

  const mockAdapterRepoFails = {
    async getAuthenticatedUser() {
      return { login: 'shriyash2006', name: 'Shriyash' };
    },
    async getRepository() {
      const err = new Error('Repository not found (404)');
      err.status = 404;
      throw err;
    }
  };

  const authRepoFails = new GitHubAuth(mockAdapterRepoFails);
  const status2 = await authRepoFails.getStatus();
  assert.equal(status2.connected, false);
  assert.equal(status2.userValid, true);
  assert.equal(status2.repoValid, false);
  assert.match(status2.error, /Repository access check failed/);

  // Case 3: Both GET /user and GET /repos succeed
  const mockAdapterBothSucceed = {
    async getAuthenticatedUser() {
      return { login: 'shriyash2006', name: 'Shriyash', avatar_url: 'https://avatar' };
    },
    async getRepository() {
      return {
        full_name: 'shriyash2006/Leetcode-Solutions',
        default_branch: 'main',
        private: false,
        permissions: { push: true }
      };
    }
  };

  const authBothSucceed = new GitHubAuth(mockAdapterBothSucceed);
  const status3 = await authBothSucceed.getStatus();
  assert.equal(status3.connected, true);
  assert.equal(status3.userValid, true);
  assert.equal(status3.repoValid, true);
  assert.equal(status3.user.username, 'shriyash2006');
  assert.equal(status3.repo.fullName, 'shriyash2006/Leetcode-Solutions');
});
