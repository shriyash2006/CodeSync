/**
 * CodeSync GitHub Authentication Module
 * Implements GitHub OAuth Device Flow (RFC 8628) and Fine-Grained Token authentication.
 * Uses safeFetch and dual verification (GET /user AND GET /repos/{owner}/{repo}).
 */
import { GITHUB_ENDPOINTS } from '../utils/constants.js';
import { storage } from '../storage/storage.js';
import { GitHubAdapter } from '../adapters/github-adapter.js';
import { logger } from '../utils/logger.js';
import { safeFetch } from '../utils/http.js';
import { validateGitHubRepo } from '../utils/validators.js';

export class GitHubAuth {
  constructor(adapter = new GitHubAdapter(), fetchFn = null) {
    this.adapter = adapter;
    this._customFetch = fetchFn;
  }

  _getFetch() {
    if (this._customFetch) {
      return (...args) => this._customFetch(...args);
    }
    return safeFetch;
  }

  /**
   * Step 1: Initiate Device Authorization Grant
   */
  async startDeviceFlow(clientId) {
    if (!clientId) {
      throw new Error('GitHub Client ID is required for Device Flow.');
    }

    const fetchCall = this._getFetch();
    let response;
    try {
      response = await fetchCall(GITHUB_ENDPOINTS.DEVICE_CODE, {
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
    } catch (err) {
      throw new Error(`Network failure starting device flow: ${err.message}`);
    }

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
    const fetchCall = this._getFetch();
    let response;
    try {
      response = await fetchCall(GITHUB_ENDPOINTS.OAUTH_ACCESS_TOKEN, {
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
    } catch (err) {
      throw new Error(`Network failure polling device token: ${err.message}`);
    }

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
   * Check connection status:
   * 1. Verifies token via GET /user
   * 2. Verifies repository access via GET /repos/{owner}/{repo}
   * Only returns connected: true when BOTH checks succeed!
   */
  async getStatus() {
    const token = await storage.getAuthToken();
    const cachedProfile = await storage.getUserProfile();
    const authType = await storage.getAuthType();
    const config = await storage.getConfig();

    if (!token) {
      return {
        connected: false,
        userValid: false,
        repoValid: false,
        user: null,
        repo: null,
        authType: null,
        error: 'No GitHub account connected.'
      };
    }

    let liveProfile = null;
    // Step 1: Verify user authentication with GET /user
    try {
      liveProfile = await this.adapter.getAuthenticatedUser(token);
    } catch (err) {
      logger.warn('User authentication verification failed', err.message);
      return {
        connected: false,
        userValid: false,
        repoValid: false,
        user: cachedProfile,
        repo: null,
        authType,
        error: `Authentication failed: ${err.message}`
      };
    }

    // Step 2: Verify repository access with GET /repos/{owner}/{repo}
    const repoTarget = config.repository || 'shriyash2006/Leetcode-Solutions';
    const repoCheck = validateGitHubRepo(repoTarget);

    if (!repoCheck.valid) {
      return {
        connected: false,
        userValid: true,
        repoValid: false,
        user: {
          username: liveProfile.login,
          name: liveProfile.name,
          avatarUrl: liveProfile.avatar_url,
          htmlUrl: liveProfile.html_url
        },
        repo: null,
        authType,
        error: `Invalid repository configuration: ${repoCheck.error}`
      };
    }

    let repoData = null;
    try {
      repoData = await this.adapter.getRepository(token, repoCheck.owner, repoCheck.repo);
    } catch (err) {
      logger.warn(`Repository access check failed for ${repoTarget}`, err.message);
      return {
        connected: false,
        userValid: true,
        repoValid: false,
        user: {
          username: liveProfile.login,
          name: liveProfile.name,
          avatarUrl: liveProfile.avatar_url,
          htmlUrl: liveProfile.html_url
        },
        repo: {
          fullName: repoTarget,
          exists: false
        },
        authType,
        error: `Repository access check failed for ${repoTarget}: ${err.message}`
      };
    }

    // Check write/push permission
    const hasWrite = repoData.permissions ? repoData.permissions.push : true;
    if (repoData.permissions && !hasWrite) {
      return {
        connected: false,
        userValid: true,
        repoValid: false,
        user: {
          username: liveProfile.login,
          name: liveProfile.name,
          avatarUrl: liveProfile.avatar_url,
          htmlUrl: liveProfile.html_url
        },
        repo: {
          fullName: repoData.full_name,
          hasWritePermission: false
        },
        authType,
        error: `Write permission denied on ${repoData.full_name}.`
      };
    }

    // BOTH checks succeeded!
    return {
      connected: true,
      userValid: true,
      repoValid: true,
      user: {
        username: liveProfile.login,
        name: liveProfile.name,
        avatarUrl: liveProfile.avatar_url,
        htmlUrl: liveProfile.html_url
      },
      repo: {
        fullName: repoData.full_name,
        defaultBranch: repoData.default_branch,
        private: repoData.private,
        hasWritePermission: hasWrite
      },
      authType
    };
  }
}
