import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateGitHubRepo,
  validateBranch,
  isAcceptedStatus,
  validateSubmission
} from '../../src/utils/validators.js';

test('Validators - validateGitHubRepo', () => {
  assert.equal(validateGitHubRepo('shriyash2006/Leetcode-Solutions').valid, true);
  assert.equal(validateGitHubRepo('https://github.com/shriyash2006/Leetcode-Solutions.git').valid, true);
  assert.equal(validateGitHubRepo('shriyash2006').valid, false);
  assert.equal(validateGitHubRepo('').valid, false);
  assert.equal(validateGitHubRepo(null).valid, false);
});

test('Validators - validateBranch', () => {
  assert.equal(validateBranch('main').valid, true);
  assert.equal(validateBranch('master').valid, true);
  assert.equal(validateBranch('feature/sync').valid, true);
  assert.equal(validateBranch('').valid, false);
  assert.equal(validateBranch('invalid..branch').valid, false);
  assert.equal(validateBranch('branch with space').valid, false);
});

test('Validators - isAcceptedStatus', () => {
  assert.equal(isAcceptedStatus('Accepted', 10), true);
  assert.equal(isAcceptedStatus('accepted', 10), true);
  assert.equal(isAcceptedStatus(null, 10), true);
  assert.equal(isAcceptedStatus('Wrong Answer', 11), false);
  assert.equal(isAcceptedStatus('Time Limit Exceeded', 14), false);
  assert.equal(isAcceptedStatus('Runtime Error', 15), false);
  assert.equal(isAcceptedStatus('Pending', null), false);
});

test('Validators - validateSubmission', () => {
  const validSubmission = {
    submissionId: '12345',
    statusCode: 10,
    status: 'Accepted',
    code: 'class Solution { public int[] twoSum(int[] nums, int target) { return new int[0]; } }',
    lang: 'java',
    title: 'Two Sum',
    titleSlug: 'two-sum',
    difficulty: 'Easy',
    questionFrontendId: '1'
  };

  assert.equal(validateSubmission(validSubmission).valid, true);

  // Missing submissionId
  assert.equal(validateSubmission({ ...validSubmission, submissionId: null }).valid, false);

  // Rejected status
  assert.equal(validateSubmission({ ...validSubmission, status: 'Wrong Answer', statusCode: 11 }).valid, false);

  // Empty code
  assert.equal(validateSubmission({ ...validSubmission, code: '' }).valid, false);
  assert.equal(validateSubmission({ ...validSubmission, code: '   ' }).valid, false);

  // Missing lang
  assert.equal(validateSubmission({ ...validSubmission, lang: null }).valid, false);

  // Missing or zero question number
  assert.equal(validateSubmission({ ...validSubmission, questionFrontendId: null }).valid, false);
  assert.equal(validateSubmission({ ...validSubmission, questionFrontendId: '' }).valid, false);
  assert.equal(validateSubmission({ ...validSubmission, questionFrontendId: '0' }).valid, false);

  // Missing title
  assert.equal(validateSubmission({ ...validSubmission, title: '' }).valid, false);
  assert.equal(validateSubmission({ ...validSubmission, title: null }).valid, false);
});
