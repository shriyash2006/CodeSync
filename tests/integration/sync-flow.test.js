import test from 'node:test';
import assert from 'node:assert/strict';
import { SyncManager } from '../../src/sync/sync-manager.js';
import { storage } from '../../src/storage/storage.js';

test('Integration - Full End-to-End Synchronization Pipeline', async () => {
  // 1. Reset storage and configure mock environment
  await storage.clear();
  await storage.saveAuth('mock_github_token_xyz', 'pat');
  await storage.saveConfig({
    githubUsername: 'shriyash2006',
    repository: 'shriyash2006/Leetcode-Solutions',
    branch: 'main',
    leetcodeUsername: 'SHRIYASH_SAHU',
    autoSync: true,
    createReadme: true
  });

  // In-memory mock GitHub repository state
  const remoteFiles = new Map();
  const commits = [];

  const mockGithubAdapter = {
    async getFile(token, owner, repo, filePath, branch) {
      if (remoteFiles.has(filePath)) {
        const item = remoteFiles.get(filePath);
        return { exists: true, sha: item.sha, content: item.content, path: filePath };
      }
      return { exists: false, sha: null, content: null, path: filePath };
    },

    async createOrUpdateFile(token, owner, repo, filePath, contentStr, commitMessage, branch, existingSha) {
      const newSha = `commit_${Date.now()}_${Math.random().toString(36).substring(7)}`;
      remoteFiles.set(filePath, { sha: newSha, content: contentStr });
      commits.push({ sha: newSha, message: commitMessage, path: filePath });
      return {
        commit: { sha: newSha, message: commitMessage },
        content: { sha: newSha, path: filePath }
      };
    }
  };

  const syncManager = new SyncManager({ githubAdapter: mockGithubAdapter });

  // 2. Submit initial Accepted Java solution for Two Sum (#1)
  const submission1 = {
    submissionId: '100001',
    questionFrontendId: '1',
    title: 'Two Sum',
    titleSlug: 'two-sum',
    difficulty: 'Easy',
    lang: 'java',
    code: 'class Solution { public int[] twoSum(int[] nums, int target) { return new int[]{0, 1}; } }',
    status: 'Accepted',
    statusCode: 10,
    runtime: '1 ms',
    memory: '42.1 MB'
  };

  const res1 = await syncManager.syncSubmission(submission1);
  assert.equal(res1.success, true);
  assert.equal(res1.action, 'create');
  assert.equal(res1.path, 'Easy/0001-Two-Sum/Solution.java');
  assert.ok(res1.commitSha);

  // Verify file in remote repository
  assert.ok(remoteFiles.has('Easy/0001-Two-Sum/Solution.java'));
  assert.ok(remoteFiles.has('README.md'));

  // Verify README has problem listed and stats updated
  const readmeContent = remoteFiles.get('README.md').content;
  assert.ok(readmeContent.includes('0001'));
  assert.ok(readmeContent.includes('Two Sum'));
  assert.ok(readmeContent.includes('Easy/0001-Two-Sum/Solution.java'));
  assert.ok(readmeContent.includes('**1**')); // Total Solved 1

  // Verify storage records
  const history = await storage.getSyncHistory();
  assert.equal(history.length, 1);
  assert.equal(history[0].submissionId, '100001');

  const stats = await storage.getSyncStats();
  assert.equal(stats.total, 1);
  assert.equal(stats.easy, 1);
  assert.equal(stats.medium, 0);

  // 3. Test Duplicate Submission Prevention (same submission ID)
  const duplicateRes = await syncManager.syncSubmission(submission1);
  assert.equal(duplicateRes.skipped, true);
  assert.equal(duplicateRes.reason, 'Duplicate submission ID already synced.');

  // 4. Test Second Problem: Longest Substring Without Repeating Characters (#3, Medium)
  const submission2 = {
    submissionId: '100002',
    questionFrontendId: '3',
    title: 'Longest Substring Without Repeating Characters',
    titleSlug: 'longest-substring-without-repeating-characters',
    difficulty: 'Medium',
    lang: 'java',
    code: 'class Solution { public int lengthOfLongestSubstring(String s) { return s.length(); } }',
    status: 'Accepted',
    statusCode: 10,
    runtime: '5 ms',
    memory: '43.2 MB'
  };

  const res2 = await syncManager.syncSubmission(submission2);
  assert.equal(res2.success, true);
  assert.equal(res2.path, 'Medium/0003-Longest-Substring-Without-Repeating-Characters/Solution.java');

  // Verify updated stats
  const stats2 = await storage.getSyncStats();
  assert.equal(stats2.total, 2);
  assert.equal(stats2.easy, 1);
  assert.equal(stats2.medium, 1);

  // 5. Test Solution Update (newer submission with improved code for Two Sum)
  const updatedSubmission1 = {
    submissionId: '100003',
    questionFrontendId: '1',
    title: 'Two Sum',
    titleSlug: 'two-sum',
    difficulty: 'Easy',
    lang: 'java',
    code: 'class Solution { public int[] twoSum(int[] nums, int target) { /* Optimized with HashMap */ return new int[]{0, 1}; } }',
    status: 'Accepted',
    statusCode: 10
  };

  const resUpdate = await syncManager.syncSubmission(updatedSubmission1);
  assert.equal(resUpdate.success, true);
  assert.equal(resUpdate.action, 'update');
  assert.ok(remoteFiles.get('Easy/0001-Two-Sum/Solution.java').content.includes('Optimized with HashMap'));
});
