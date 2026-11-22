/**
 * CodeSync Redacting Logger
 * Ensures no GitHub tokens, auth headers, or private secrets are leaked to console or logs.
 */

const TOKEN_REGEX = /(gh[pousr]_[A-Za-z0-9_]{30,255}|Bearer\s+[A-Za-z0-9_\-\.]+)/gi;

function sanitize(message) {
  if (typeof message === 'string') {
    return message.replace(TOKEN_REGEX, '[REDACTED_SECRET]');
  }
  if (message && typeof message === 'object') {
    try {
      const json = JSON.stringify(message, (key, value) => {
        if (
          key.toLowerCase().includes('token') ||
          key.toLowerCase().includes('auth') ||
          key.toLowerCase().includes('secret') ||
          key.toLowerCase().includes('password')
        ) {
          return '[REDACTED]';
        }
        return value;
      });
      return JSON.parse(json);
    } catch {
      return '[Unserializable Object]';
    }
  }
  return message;
}

export const logger = {
  debug(...args) {
    console.debug('[CodeSync:DEBUG]', ...args.map(sanitize));
  },
  info(...args) {
    console.info('[CodeSync:INFO]', ...args.map(sanitize));
  },
  warn(...args) {
    console.warn('[CodeSync:WARN]', ...args.map(sanitize));
  },
  error(...args) {
    console.error('[CodeSync:ERROR]', ...args.map(sanitize));
  }
};
