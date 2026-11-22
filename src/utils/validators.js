/**
 * CodeSync Validators
 */

export function validateGitHubRepo(repoString) {
  if (!repoString || typeof repoString !== 'string') {
    return { valid: false, error: 'Repository name is required.' };
  }
  const clean = repoString.trim().replace(/^https?:\/\/github\.com\//, '').replace(/\.git$/, '');
  const parts = clean.split('/');
  if (parts.length !== 2 || !parts[0].trim() || !parts[1].trim()) {
    return { valid: false, error: 'Repository must be in "owner/repo" format (e.g. shriyash2006/Leetcode-Solutions).' };
  }
  const ownerRegex = /^[a-zA-Z0-9_\-\.]+$/;
  const repoRegex = /^[a-zA-Z0-9_\-\.]+$/;
  if (!ownerRegex.test(parts[0]) || !repoRegex.test(parts[1])) {
    return { valid: false, error: 'Invalid characters in repository owner or name.' };
  }
  return { valid: true, owner: parts[0], repo: parts[1], fullName: `${parts[0]}/${parts[1]}` };
}

export function validateBranch(branch) {
  if (!branch || typeof branch !== 'string') {
    return { valid: false, error: 'Branch name is required.' };
  }
  const trimmed = branch.trim();
  if (trimmed.length === 0 || trimmed.includes('..') || trimmed.includes(' ') || trimmed.includes('~') || trimmed.includes('^')) {
    return { valid: false, error: 'Invalid Git branch name.' };
  }
  return { valid: true, branch: trimmed };
}

export function isAcceptedStatus(status, statusCode) {
  if (statusCode === 10) return true;
  if (typeof status === 'string') {
    const s = status.trim().toLowerCase();
    return s === 'accepted' || s === 'status_accepted';
  }
  return false;
}

export function validateSubmission(submission) {
  if (!submission || typeof submission !== 'object') {
    return { valid: false, error: 'Invalid submission data.' };
  }

  const { submissionId, code, lang, questionFrontendId, title, titleSlug, status } = submission;

  if (!submissionId) {
    return { valid: false, error: 'Missing submission ID.' };
  }

  if (!isAcceptedStatus(status, submission.statusCode)) {
    return { valid: false, error: `Submission not Accepted (current status: ${status || submission.statusCode}).` };
  }

  if (!code || typeof code !== 'string' || code.trim().length === 0) {
    return { valid: false, error: 'Submitted code content is empty or invalid.' };
  }

  if (!lang || typeof lang !== 'string') {
    return { valid: false, error: 'Language is required.' };
  }

  const qNum = String(questionFrontendId !== undefined && questionFrontendId !== null ? questionFrontendId : '').trim();
  if (!qNum || qNum === '0') {
    return { valid: false, error: 'Problem question number is required and cannot be empty or 0.' };
  }

  if (!title || typeof title !== 'string' || title.trim().length === 0) {
    return { valid: false, error: 'Problem title is required.' };
  }

  return { valid: true };
}
