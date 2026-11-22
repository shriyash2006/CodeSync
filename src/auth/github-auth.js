/**
 * CodeSync GitHub Authentication Module
 * Implements GitHub OAuth Device Flow (RFC 8628) and Fine-Grained Token authentication.
 */
import { GITHUB_ENDPOINTS } from '../utils/constants.js';
import { storage } from '../storage/storage.js';
import { GitHubAdapter } from '../adapters/github-adapter.js';
import { logger } from '../utils/logger.js';

export class GitHubAuth {
  constructor(adapter = new GitHubAdapter(), fetchFn = (typeof fetch !== 'undefined' ? fetch : null)) {
    this.adapter = adapter;
    this.fetch = fetchFn;
  }

  /**
   * Step 1: Initiate Device Authorization Grant
   */
  async startDeviceFlow(clientId) {
    if (!clientId) {
      throw new Error('GitHub Client ID is required for Device Flow.');
    }

    const response = await this.fetch(GITHUB_ENDPOINTS.DEVICE_CODE, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        client_id: clientId,
        scope: 'repo'
      })
    });

    if (!response.ok) {
      throw new Error(`Device flow initialization failed (${response.status}): ${response.statusText}`);
    }

    const data = await response.json();
    if (data.error) {
      throw new Error(`GitHub error: ${data.error_description || data.error}`);
    }

    return {
      deviceCode: data.device_code,
      userCode: data.user_code,
      verificationUri: data.verification_uri,
      expiresIn: data.expires_in,
      interval: data.interval || 5
    };
  }

  /**
   * Step 2: Poll token endpoint once for status
   */
  async checkDeviceFlowStatus(clientId, deviceCode) {
    const response = await this.fetch(GITHUB_ENDPOINTS.OAUTH_ACCESS_TOKEN, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        client_id: clientId,
        device_code: deviceCode,
        grant_type: 'urn:ietf:params:oauth:grant-type:device_code'
      })
    });

    if (!response.ok) {
      throw new Error(`Polling failed: ${response.statusText}`);
    }

    const data = await response.json();

    if (data.access_token) {
      // Successfully authenticated
      const token = data.access_token;
      await storage.saveAuth(token, 'device_flow');
      const profile = await this.adapter.getAuthenticatedUser(token);
      await storage.saveUserProfile({
        username: profile.login,
        name: profile.name,
        avatarUrl: profile.avatar_url,
        htmlUrl: profile.html_url
      });
      return { status: 'success', token, profile };
    }

    if (data.error === 'authorization_pending') {
      return { status: 'pending', error: 'authorization_pending' };
    }
    if (data.error === 'slow_down') {
      return { status: 'slow_down', error: 'slow_down', interval: (data.interval || 5) + 5 };
    }
    if (data.error === 'expired_token') {
      throw new Error('Device code expired. Please restart GitHub connection.');
    }
    if (data.error === 'access_denied') {
      throw new Error('Authorization was cancelled on GitHub.');
    }

    throw new Error(data.error_description || data.error || 'Unknown authorization error');
  }

  /**
   * Configure Personal Access Token directly (secure development / alternative)
   */
  async setPersonalAccessToken(token, expectedUsername = null) {
    if (!token || typeof token !== 'string') {
      throw new Error('Token is required.');
    }
    const cleanToken = token.trim();
    const profile = await this.adapter.getAuthenticatedUser(cleanToken);

    if (expectedUsername && profile.login.toLowerCase() !== expectedUsername.toLowerCase()) {
      logger.warn(`Connected GitHub account (${profile.login}) does not match expected (${expectedUsername})`);
    }

    await storage.saveAuth(cleanToken, 'pat');
    await storage.saveUserProfile({
      username: profile.login,
      name: profile.name,
      avatarUrl: profile.avatar_url,
      htmlUrl: profile.html_url
    });

    return {
      success: true,
      profile: {
        username: profile.login,
        name: profile.name,
        avatarUrl: profile.avatar_url
      }
    };
  }

  /**
   * Disconnect GitHub
   */
  async disconnect() {
    await storage.clearAuth();
    logger.info('GitHub account disconnected and credentials cleared.');
    return { success: true };
  }

  /**
   * Check connection status and validate token
   */
  async getStatus() {
    const token = await storage.getAuthToken();
    const profile = await storage.getUserProfile();
    const authType = await storage.getAuthType();

    if (!token) {
      return { connected: false, user: null, authType: null };
    }

    try {
      // Validate token with live check
      const liveProfile = await this.adapter.getAuthenticatedUser(token);
      return {
        connected: true,
        user: {
          username: liveProfile.login,
          name: liveProfile.name,
          avatarUrl: liveProfile.avatar_url,
          htmlUrl: liveProfile.html_url
        },
        authType
      };
    } catch (err) {
      logger.warn('Token validation failed during status check', err);
      return {
        connected: false,
        error: err.message,
        user: profile,
        authType
      };
    }
  }
}
