/**
 * CodeSync Submission Detector
 * Modular detector logic capable of extracting slugs, validating events, and DOM fallback.
 */
import { isAcceptedStatus } from '../utils/validators.js';

export class SubmissionDetector {
  constructor({ leetcodeAdapter = null } = {}) {
    this.adapter = leetcodeAdapter;
  }

  /**
   * Extract problem slug from pathname
   * Example: /problems/two-sum/submissions/ -> two-sum
   */
  extractSlugFromPath(pathname) {
    if (!pathname || typeof pathname !== 'string') return null;
    const match = pathname.match(/\/problems\/([^/]+)/);
    return match ? match[1] : null;
  }

  /**
   * Validate if an event payload represents an Accepted submission
   */
  isEligibleSubmission(payload) {
    if (!payload || typeof payload !== 'object') return false;
    return isAcceptedStatus(payload.status, payload.statusCode);
  }

  /**
   * Enrich submission with metadata from LeetCode GraphQL if missing
   */
  async enrichSubmission(submission) {
    if (!submission) return null;

    const enriched = { ...submission };

    // If title or frontend ID is missing, query adapter
    if (this.adapter && (!enriched.title || !enriched.questionFrontendId)) {
      const slug = enriched.slug || enriched.titleSlug;
      if (slug) {
        try {
          const details = await this.adapter.getQuestionDetails(slug);
          if (details) {
            enriched.questionFrontendId = details.questionFrontendId;
            enriched.title = details.title;
            enriched.titleSlug = details.titleSlug;
            enriched.difficulty = details.difficulty;
          }
        } catch {
          // Graceful fallback to slug capitalization
        }
      }
    }

    // Document title fallback for questionFrontendId and title (e.g. "1. Two Sum - LeetCode")
    if ((!enriched.questionFrontendId || enriched.questionFrontendId === '0' || !enriched.title) && typeof document !== 'undefined' && document.title) {
      const docMatch = document.title.match(/^(\d+)\.\s*(.*?)(?:\s*-\s*LeetCode|$)/i);
      if (docMatch) {
        if (!enriched.questionFrontendId || enriched.questionFrontendId === '0') {
          enriched.questionFrontendId = docMatch[1].trim();
        }
        if (!enriched.title) {
          enriched.title = docMatch[2].trim();
        }
      }
    }

    if (!enriched.title && (enriched.slug || enriched.titleSlug)) {
      const s = enriched.slug || enriched.titleSlug;
      enriched.title = s.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
    }

    // Fallback: If code is missing from interceptor, try fetching authenticated submissionDetails
    if (this.adapter && (!enriched.code || enriched.code.trim().length === 0) && enriched.submissionId) {
      try {
        const subDetails = await this.adapter.getSubmissionDetails(enriched.submissionId);
        if (subDetails && subDetails.code) {
          enriched.code = subDetails.code;
          if (!enriched.title && subDetails.question) {
            enriched.title = subDetails.question.title;
            enriched.titleSlug = subDetails.question.titleSlug;
            enriched.questionFrontendId = subDetails.question.questionFrontendId;
            enriched.difficulty = subDetails.question.difficulty;
          }
        }
      } catch {}
    }

    return enriched;
  }
}
