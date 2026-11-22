/**
 * CodeSync Main-World Network Interceptor
 * Injected into leetcode.com at document_start in world: MAIN.
 * Safely captures exact submitted source code and Accepted check responses.
 */
(() => {
  // Prevent duplicate injection
  if (window.__codesync_interceptor_loaded) return;
  window.__codesync_interceptor_loaded = true;

  const pendingSubmissions = new Map();

  // Helper to extract slug from URL
  function getProblemSlug() {
    const match = window.location.pathname.match(/\/problems\/([^/]+)/);
    return match ? match[1] : null;
  }

  // Intercept window.fetch
  const originalFetch = window.fetch;
  window.fetch = async function (...args) {
    const [resource, config] = args;
    const url = typeof resource === 'string' ? resource : resource ? resource.url : '';

    // 1. Detect submission request: /problems/<slug>/submit/
    if (url && url.includes('/submit/') && config && config.method && config.method.toUpperCase() === 'POST') {
      try {
        let bodyJson = null;
        if (typeof config.body === 'string') {
          bodyJson = JSON.parse(config.body);
        }

        const response = await originalFetch.apply(this, args);
        const cloned = response.clone();

        cloned.json().then((resData) => {
          if (resData && resData.submission_id) {
            const slug = getProblemSlug();
            pendingSubmissions.set(String(resData.submission_id), {
              submissionId: String(resData.submission_id),
              code: bodyJson ? bodyJson.typed_code : null,
              lang: bodyJson ? bodyJson.lang : 'java',
              questionId: bodyJson ? bodyJson.question_id : null,
              slug,
              timestamp: Math.floor(Date.now() / 1000)
            });
          }
        }).catch(() => {});

        return response;
      } catch {
        return originalFetch.apply(this, args);
      }
    }

    // 2. Detect submission check response: /submissions/detail/<id>/check/
    if (url && url.includes('/submissions/detail/') && url.includes('/check/')) {
      const response = await originalFetch.apply(this, args);
      try {
        const cloned = response.clone();
        cloned.json().then((checkData) => {
          if (!checkData || checkData.state !== 'SUCCESS') {
            return;
          }

          // Check for Accepted (status_code 10 or status_msg 'Accepted')
          const isAccepted = checkData.status_code === 10 ||
            (checkData.status_msg && checkData.status_msg.toLowerCase() === 'accepted');

          if (!isAccepted) {
            // Failed status: Wrong Answer, TLE, etc. Ignore as per rules!
            return;
          }

          // Extract submission ID from URL
          const idMatch = url.match(/\/submissions\/detail\/(\d+)\/check\//);
          const submissionId = idMatch ? idMatch[1] : null;
          const stored = submissionId ? pendingSubmissions.get(String(submissionId)) : null;

          const detail = {
            submissionId: submissionId || checkData.submission_id,
            code: stored ? stored.code : null,
            lang: (stored && stored.lang) || checkData.lang || 'java',
            questionId: (stored && stored.questionId) || checkData.question_id,
            slug: (stored && stored.slug) || getProblemSlug(),
            status: checkData.status_msg || 'Accepted',
            statusCode: checkData.status_code || 10,
            runtime: checkData.status_runtime || null,
            memory: checkData.status_memory || null,
            timestamp: (stored && stored.timestamp) || Math.floor(Date.now() / 1000)
          };

          // Dispatch event to isolated content script
          window.dispatchEvent(new CustomEvent('codesync:submission_accepted', { detail }));
        }).catch(() => {});
      } catch {}

      return response;
    }

    return originalFetch.apply(this, args);
  };
})();
