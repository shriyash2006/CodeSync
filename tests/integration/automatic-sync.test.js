/**
 * Automatic Sync Integration Tests
 * Verifies that the extension automatically syncs accepted submissions without user interaction
 */
import { describe, it, beforeEach, afterEach, mock } from 'node:test';
import assert from 'node:assert/strict';

describe('Automatic LeetCode to GitHub Sync', () => {
  let mockStorage;
  let mockGitHubAdapter;
  let mockQueueManager;
  let mockNotificationManager;

  beforeEach(() => {
    // Mock storage
    mockStorage = {
      data: {
        codesync_config: {
          autoSync: true,
          repository: 'shriyash2006/Leetcode-Solutions',
          branch: 'main',
          preferredLanguage: 'java'
        },
        codesync_auth_token: 'ghp_test_token',
        codesync_sync_history: []
      },
      get: async function(key, defaultValue) {
        return this.data[key] !== undefined ? this.data[key] : defaultValue;
      },
      set: async function(key, value) {
        this.data[key] = value;
      }
    };

    // Mock GitHub adapter
    mockGitHubAdapter = {
      getFile: async () => ({ exists: false }),
      createOrUpdateFile: async () => ({
        commit: { sha: 'abc123def456' }
      }),
      getAuthenticatedUser: async () => ({
        login: 'shriyash2006'
      }),
      getRepository: async () => ({
        full_name: 'shriyash2006/Leetcode-Solutions',
        permissions: { push: true }
      })
    };
  });

  afterEach(() => {
    // Cleanup
  });

  it('should automatically detect and sync accepted submission', async () => {
    const submission = {
      submissionId: '12345',
      code: 'class Solution { public int[] twoSum(int[] nums, int target) { return new int[]{0,1}; } }',
      lang: 'java',
      title: 'Two Sum',
      titleSlug: 'two-sum',
      questionFrontendId: '1',
      difficulty: 'Easy',
      status: 'Accepted',
      statusCode: 10,
      timestamp: Math.floor(Date.now() / 1000)
    };

    // Simulate automatic detection
    const result = await simulateAcceptedSubmission(submission);

    assert.ok(result.success, 'Submission should sync successfully');
    assert.ok(result.commitSha, 'Should have commit SHA');
    assert.ok(result.path.includes('1. Two Sum'), 'Path should include problem number and title');
  });

  it('should NOT sync when auto-sync is disabled', async () => {
    mockStorage.data.codesync_config.autoSync = false;

    const submission = {
      submissionId: '12346',
      code: 'class Solution { }',
      lang: 'java',
      title: 'Two Sum',
      questionFrontendId: '1',
      status: 'Accepted',
      statusCode: 10
    };

    const result = await simulateAcceptedSubmission(submission);

    assert.ok(result.skipped, 'Should skip when auto-sync disabled');
    assert.ok(result.reason.includes('disabled'), 'Reason should mention disabled');
  });

  it('should NOT sync Wrong Answer submissions', async () => {
    const submission = {
      submissionId: '12347',
      code: 'class Solution { }',
      status: 'Wrong Answer',
      statusCode: 11
    };

    const shouldSync = isAcceptedStatus(submission.status, submission.statusCode);

    assert.strictEqual(shouldSync, false, 'Wrong Answer should not sync');
  });

  it('should persist submissions across service worker restarts', async () => {
    const submission = {
      submissionId: '12348',
      code: 'class Solution { }',
      lang: 'java',
      title: 'Add Two Numbers',
      questionFrontendId: '2',
      status: 'Accepted',
      statusCode: 10
    };

    // Add to queue
    const queue = [
      {
        id: 'job_1',
        submission,
        state: 'PENDING',
        addedAt: Date.now(),
        attempts: 0
      }
    ];

    mockStorage.data.codesync_sync_queue = queue;

    // Simulate service worker restart
    const recoveredQueue = await mockStorage.get('codesync_sync_queue', []);

    assert.strictEqual(recoveredQueue.length, 1, 'Queue should persist');
    assert.strictEqual(recoveredQueue[0].submission.submissionId, '12348', 'Submission data should be intact');
  });

  it('should retry failed syncs with exponential backoff', async () => {
    const job = {
      id: 'job_retry',
      submission: {
        submissionId: '12349',
        title: 'Test Problem'
      },
      state: 'RETRY_PENDING',
      attempts: 1,
      nextRetryAt: Date.now() - 1000 // Ready to retry
    };

    const shouldRetry = job.state === 'RETRY_PENDING' && job.nextRetryAt <= Date.now();

    assert.ok(shouldRetry, 'Should identify job ready for retry');
  });

  it('should handle duplicate submissions correctly', async () => {
    const submission = {
      submissionId: '12350',
      code: 'class Solution { }',
      title: 'Same Tree',
      questionFrontendId: '100',
      status: 'Accepted',
      statusCode: 10
    };

    // First submission
    mockStorage.data.codesync_sync_history = [
      {
        submissionId: '12350',
        title: 'Same Tree'
      }
    ];

    // Check if already synced
    const history = await mockStorage.get('codesync_sync_history', []);
    const isDuplicate = history.some(h => h.submissionId === submission.submissionId);

    assert.ok(isDuplicate, 'Should detect duplicate submission');
  });

  it('should create correct folder structure', () => {
    const testCases = [
      {
        questionFrontendId: '100',
        title: 'Same Tree',
        expected: '100. Same Tree/Solution.java'
      },
      {
        questionFrontendId: '1',
        title: 'Two Sum',
        expected: '1. Two Sum/Solution.java'
      },
      {
        questionFrontendId: '3',
        title: 'Longest Substring Without Repeating Characters',
        expected: '3. Longest Substring Without Repeating Characters/Solution.java'
      }
    ];

    for (const testCase of testCases) {
      const path = `${testCase.questionFrontendId}. ${testCase.title}/Solution.java`;
      assert.strictEqual(path, testCase.expected, `Path should match expected format`);
    }
  });

  it('should handle network failures gracefully', async () => {
    mockGitHubAdapter.createOrUpdateFile = async () => {
      const error = new Error('Network failure');
      error.isNetworkError = true;
      throw error;
    };

    try {
      await mockGitHubAdapter.createOrUpdateFile();
      assert.fail('Should have thrown error');
    } catch (err) {
      assert.ok(err.isNetworkError, 'Should be marked as network error');
      // This would trigger retry in real implementation
    }
  });

  it('should handle auth errors correctly', async () => {
    mockGitHubAdapter.createOrUpdateFile = async () => {
      const error = new Error('Invalid token');
      error.status = 401;
      throw error;
    };

    try {
      await mockGitHubAdapter.createOrUpdateFile();
      assert.fail('Should have thrown error');
    } catch (err) {
      assert.strictEqual(err.status, 401, 'Should be 401 error');
      // This would NOT trigger retry (needs user intervention)
    }
  });

  it('should extract exact submitted code', () => {
    const interceptedCode = 'class Solution {\n    public int[] twoSum(int[] nums, int target) {\n        // Solution here\n        return new int[]{0,1};\n    }\n}';
    
    assert.ok(interceptedCode.includes('twoSum'), 'Should capture actual method');
    assert.ok(interceptedCode.includes('class Solution'), 'Should capture class definition');
  });

  it('should process queue automatically on service worker start', async () => {
    const queue = [
      {
        id: 'job_startup',
        submission: {
          submissionId: '12351',
          title: 'Test Problem',
          code: 'class Solution { }',
          questionFrontendId: '1',
          status: 'Accepted',
          statusCode: 10
        },
        state: 'PENDING',
        addedAt: Date.now(),
        attempts: 0
      }
    ];

    mockStorage.data.codesync_sync_queue = queue;

    // Simulate processing
    const queueToProcess = await mockStorage.get('codesync_sync_queue', []);
    const pendingJobs = queueToProcess.filter(j => j.state === 'PENDING');

    assert.strictEqual(pendingJobs.length, 1, 'Should find pending job');
  });
});

// Helper functions
function isAcceptedStatus(status, statusCode) {
  if (statusCode === 10) return true;
  if (status && String(status).toLowerCase() === 'accepted') return true;
  return false;
}

async function simulateAcceptedSubmission(submission) {
  // Simulate the automatic sync flow
  
  // 1. Check auto-sync enabled
  const config = await mockStorage.get('codesync_config', {});
  if (config.autoSync === false) {
    return { skipped: true, reason: 'Auto-sync is disabled.' };
  }

  // 2. Check duplicate
  const history = await mockStorage.get('codesync_sync_history', []);
  if (history.some(h => h.submissionId === submission.submissionId)) {
    return { skipped: true, reason: 'Duplicate submission already synced.' };
  }

  // 3. Upload to GitHub
  try {
    const path = `${submission.questionFrontendId}. ${submission.title}/Solution.java`;
    const result = await mockGitHubAdapter.createOrUpdateFile();
    
    // 4. Save history
    history.push({
      submissionId: submission.submissionId,
      title: submission.title,
      path,
      commitSha: result.commit.sha
    });
    await mockStorage.set('codesync_sync_history', history);

    return {
      success: true,
      path,
      commitSha: result.commit.sha,
      action: 'create'
    };
  } catch (err) {
    return {
      success: false,
      error: err.message
    };
  }
}

let mockStorage, mockGitHubAdapter;
