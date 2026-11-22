/**
 * CodeSync Constants
 */

export const DEFAULT_CONFIG = {
  githubUsername: 'shriyash2006',
  repository: 'shriyash2006/Leetcode-Solutions',
  branch: 'main',
  leetcodeUsername: 'SHRIYASH_SAHU',
  autoSync: true,
  preferredLanguage: 'java',
  createReadme: true,
  commitMessageTemplate: '{action}(leetcode): {verb} {title} solution'
};

export const LANGUAGE_METADATA = {
  java: {
    extension: 'java',
    name: 'Java',
    defaultFilename: 'Solution.java'
  },
  python: {
    extension: 'py',
    name: 'Python',
    defaultFilename: 'Solution.py'
  },
  python3: {
    extension: 'py',
    name: 'Python3',
    defaultFilename: 'Solution.py'
  },
  cpp: {
    extension: 'cpp',
    name: 'C++',
    defaultFilename: 'Solution.cpp'
  },
  c: {
    extension: 'c',
    name: 'C',
    defaultFilename: 'Solution.c'
  },
  csharp: {
    extension: 'cs',
    name: 'C#',
    defaultFilename: 'Solution.cs'
  },
  javascript: {
    extension: 'js',
    name: 'JavaScript',
    defaultFilename: 'Solution.js'
  },
  typescript: {
    extension: 'ts',
    name: 'TypeScript',
    defaultFilename: 'Solution.ts'
  },
  golang: {
    extension: 'go',
    name: 'Go',
    defaultFilename: 'Solution.go'
  },
  rust: {
    extension: 'rs',
    name: 'Rust',
    defaultFilename: 'Solution.rs'
  },
  kotlin: {
    extension: 'kt',
    name: 'Kotlin',
    defaultFilename: 'Solution.kt'
  },
  swift: {
    extension: 'swift',
    name: 'Swift',
    defaultFilename: 'Solution.swift'
  }
};

export const STORAGE_KEYS = {
  AUTH_TOKEN: 'codesync_auth_token',
  AUTH_TYPE: 'codesync_auth_type', // 'device_flow' | 'pat'
  USER_PROFILE: 'codesync_user_profile',
  CONFIG: 'codesync_config',
  SYNC_HISTORY: 'codesync_sync_history',
  SYNC_STATS: 'codesync_sync_stats',
  PENDING_SUBMISSIONS: 'codesync_pending_submissions',
  SYNC_QUEUE: 'codesync_sync_queue',
  FAILED_SYNCS: 'codesync_failed_syncs',
  THEME: 'codesync_theme'
};

export const SYNC_STATES = {
  DETECTED: 'DETECTED',
  PENDING: 'PENDING',
  ACCEPTED: 'ACCEPTED',
  FETCHING_SOURCE: 'FETCHING_SOURCE',
  READY_TO_UPLOAD: 'READY_TO_UPLOAD',
  UPLOADING: 'UPLOADING',
  SYNCED: 'SYNCED',
  FAILED: 'FAILED',
  RETRY_PENDING: 'RETRY_PENDING',
  SKIPPED: 'SKIPPED'
};

export const MESSAGE_ACTIONS = {
  SUBMISSION_DETECTED: 'CODESYNC_SUBMISSION_DETECTED',
  GET_STATUS: 'CODESYNC_GET_STATUS',
  SYNC_SUBMISSION: 'CODESYNC_SYNC_SUBMISSION',
  VALIDATE_REPO: 'CODESYNC_VALIDATE_REPO',
  START_DEVICE_FLOW: 'CODESYNC_START_DEVICE_FLOW',
  POLL_DEVICE_FLOW: 'CODESYNC_POLL_DEVICE_FLOW',
  SET_PAT: 'CODESYNC_SET_PAT',
  DISCONNECT_GITHUB: 'CODESYNC_DISCONNECT_GITHUB',
  FETCH_HISTORICAL_SUBMISSIONS: 'CODESYNC_FETCH_HISTORICAL_SUBMISSIONS',
  SYNC_HISTORICAL_BATCH: 'CODESYNC_SYNC_HISTORICAL_BATCH',
  GET_SYNC_HISTORY: 'CODESYNC_GET_SYNC_HISTORY',
  GET_REPOSITORIES: 'CODESYNC_GET_REPOSITORIES',
  GET_BRANCHES: 'CODESYNC_GET_BRANCHES',
  RETRY_FAILED_SYNCS: 'CODESYNC_RETRY_FAILED_SYNCS',
  GET_SYNC_QUEUE: 'CODESYNC_GET_SYNC_QUEUE',
  CLEAR_SYNC_QUEUE: 'CODESYNC_CLEAR_SYNC_QUEUE'
};

export const GITHUB_ENDPOINTS = {
  DEVICE_CODE: 'https://github.com/login/device/code',
  OAUTH_ACCESS_TOKEN: 'https://github.com/login/oauth/access_token',
  API_BASE: 'https://api.github.com'
};

export const LEETCODE_STATUS = {
  ACCEPTED: 10,
  ACCEPTED_MSG: 'Accepted'
};
