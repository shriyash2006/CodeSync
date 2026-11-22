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
