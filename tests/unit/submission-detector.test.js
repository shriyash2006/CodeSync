import test from 'node:test';
import assert from 'node:assert/strict';
import { SubmissionDetector } from '../../src/content/submission-detector.js';

test('SubmissionDetector - Slug Extraction', () => {
  const detector = new SubmissionDetector();
  assert.equal(detector.extractSlugFromPath('/problems/two-sum/'), 'two-sum');
  assert.equal(detector.extractSlugFromPath('/problems/longest-substring-without-repeating-characters/submissions/'), 'longest-substring-without-repeating-characters');
  assert.equal(detector.extractSlugFromPath('/explore/learn/card/'), null);
  assert.equal(detector.extractSlugFromPath(null), null);
});

test('SubmissionDetector - Eligibility Filtering (Accepted vs Non-Accepted)', () => {
  const detector = new SubmissionDetector();

  // Accepted
  assert.equal(detector.isEligibleSubmission({ status: 'Accepted', statusCode: 10 }), true);
  assert.equal(detector.isEligibleSubmission({ statusCode: 10 }), true);

  // Rejected / Failed statuses
  assert.equal(detector.isEligibleSubmission({ status: 'Wrong Answer', statusCode: 11 }), false);
  assert.equal(detector.isEligibleSubmission({ status: 'Time Limit Exceeded', statusCode: 14 }), false);
  assert.equal(detector.isEligibleSubmission({ status: 'Runtime Error', statusCode: 15 }), false);
  assert.equal(detector.isEligibleSubmission({ status: 'Compile Error', statusCode: 20 }), false);
  assert.equal(detector.isEligibleSubmission({ status: 'Pending', statusCode: null }), false);
  assert.equal(detector.isEligibleSubmission(null), false);
});

test('SubmissionDetector - Metadata Enrichment with Mock Adapter', async () => {
  const mockAdapter = {
    async getQuestionDetails(slug) {
      if (slug === 'two-sum') {
        return {
          questionId: '1',
          questionFrontendId: '1',
          title: 'Two Sum',
          titleSlug: 'two-sum',
          difficulty: 'Easy'
        };
      }
      return null;
    },
    async getSubmissionDetails(id) {
      return null;
    }
  };

  const detector = new SubmissionDetector({ leetcodeAdapter: mockAdapter });
  const raw = {
    submissionId: '99999',
    slug: 'two-sum',
    status: 'Accepted',
    statusCode: 10,
    code: 'class Solution {}',
    lang: 'java'
  };

  const enriched = await detector.enrichSubmission(raw);
  assert.equal(enriched.questionFrontendId, '1');
  assert.equal(enriched.title, 'Two Sum');
  assert.equal(enriched.difficulty, 'Easy');
});
