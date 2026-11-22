import test from 'node:test';
import assert from 'node:assert/strict';
import { SyncManager } from '../../src/sync/sync-manager.js';
import { storage } from '../../src/storage/storage.js';

test('Integration - Full End-to-End Synchronization with Root-Level Structure', async () => {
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

  // In-memory mock GitHub repository state with pre-existing LICENSE
  const remoteFiles = new Map();
  remoteFiles.set('LICENSE', { sha: 'license_sha_123', content: 'MIT License Content' });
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
  assert.equal(res1.path, '1. Two Sum/Solution.java');
  assert.ok(res1.commitSha);

  // Verify file in remote repository
  assert.ok(remoteFiles.has('1. Two Sum/Solution.java'));
  assert.ok(remoteFiles.has('README.md'));
  // Verify pre-existing LICENSE is untouched
  assert.ok(remoteFiles.has('LICENSE'));
  assert.equal(remoteFiles.get('LICENSE').content, 'MIT License Content');

  // Verify NO difficulty folders created
  for (const path of remoteFiles.keys()) {
    assert.ok(!path.startsWith('Easy/'));
    assert.ok(!path.startsWith('Medium/'));
    assert.ok(!path.startsWith('Hard/'));
  }

  // Verify README has problem listed and solution link points to root-level folder
  const readmeContent = remoteFiles.get('README.md').content;
  assert.ok(readmeContent.includes('1'));
  assert.ok(readmeContent.includes('Two Sum'));
  assert.ok(readmeContent.includes('[Code](1.%20Two%20Sum/Solution.java)'));
  assert.ok(readmeContent.includes('**1**')); // Total Solved 1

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
  assert.equal(res2.path, '3. Longest Substring Without Repeating Characters/Solution.java');
  assert.ok(remoteFiles.has('3. Longest Substring Without Repeating Characters/Solution.java'));

  // 5. Test Third Problem: Same Tree (#100, Easy)
  const submission100 = {
    submissionId: '100003',
    questionFrontendId: '100',
    title: 'Same Tree',
    titleSlug: 'same-tree',
    difficulty: 'Easy',
    lang: 'java',
    code: 'class Solution { public boolean isSameTree(TreeNode p, TreeNode q) { return true; } }',
    status: 'Accepted',
    statusCode: 10,
    runtime: '0 ms',
    memory: '40.5 MB'
  };

  const res100 = await syncManager.syncSubmission(submission100);
  assert.equal(res100.success, true);
  assert.equal(res100.path, '100. Same Tree/Solution.java');
  assert.ok(remoteFiles.has('100. Same Tree/Solution.java'));

  // Verify updated stats: Total 3 (Easy 2, Medium 1, Hard 0)
  const stats3 = await storage.getSyncStats();
  assert.equal(stats3.total, 3);
  assert.equal(stats3.easy, 2);
  assert.equal(stats3.medium, 1);
  assert.equal(stats3.hard, 0);

  // 6. Test Solution Update (repeated submission for Problem 1 with updated code)
  const updatedSubmission1 = {
    submissionId: '100004',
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
  assert.equal(resUpdate.path, '1. Two Sum/Solution.java');
  assert.ok(remoteFiles.get('1. Two Sum/Solution.java').content.includes('Optimized with HashMap'));

  // Ensure still no duplicate problem folders were created for Problem 1
  const allPaths = Array.from(remoteFiles.keys());
  const twoSumPaths = allPaths.filter(p => p.includes('Two Sum'));
  assert.equal(twoSumPaths.length, 1);
  assert.equal(twoSumPaths[0], '1. Two Sum/Solution.java');
});
