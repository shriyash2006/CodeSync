/**
 * CodeSync Duplicate Manager
 * Tracks processed submission IDs and prevents duplicate uploads.
 */
import { storage } from '../storage/storage.js';

export class DuplicateManager {
  /**
   * Check if a submission ID has already been synchronized
   */
  async isSubmissionProcessed(submissionId) {
    if (!submissionId) return false;
    return storage.isSubmissionSynced(submissionId);
  }

  /**
   * Compare submitted code with existing file content
   * Normalizes whitespace/line endings to avoid phantom diffs
   */
  isCodeIdentical(newCode, existingCode) {
    if (!newCode || !existingCode) return false;
    const normalize = (str) =>
      str
        .replace(/\r\n/g, '\n')
        .replace(/\r/g, '\n')
        .trim();
    return normalize(newCode) === normalize(existingCode);
  }
}
