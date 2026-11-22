/**
 * CodeSync Main-World Network & Editor Interceptor
 * Injected into leetcode.com at document_start in world: MAIN.
 * Hooks window.fetch and XMLHttpRequest to reliably capture exact submitted code and Accepted check responses.
 */
(() => {
  if (window.__codesync_interceptor_loaded) return;
  window.__codesync_interceptor_loaded = true;

  const pendingSubmissions = new Map();
  let latestTypedCode = null;
  let latestLanguage = 'java';

  function getProblemSlug() {
    const match = window.location.pathname.match(/\/problems\/([^/]+)/);
    return match ? match[1] : null;
  }

  function getMonacoCode() {
    try {
      if (window.monaco && window.monaco.editor) {
        const models = window.monaco.editor.getModels();
        if (models && models.length > 0) {
          // Find model with code (avoid diff or internal models if any)
          for (let i = models.length - 1; i >= 0; i--) {
            const val = models[i].getValue();
            if (val && val.trim().length > 0) {
              return val;
            }
          }
        }
      }
    } catch {}
    return null;
  }

  // Allow isolated content script to request live Monaco editor code
  window.addEventListener('codesync:request_editor_code', () => {
    const code = getMonacoCode() || latestTypedCode;
    window.dispatchEvent(new CustomEvent('codesync:response_editor_code', { detail: { code, lang: latestLanguage } }));
  });

  // ----------------------------------------------------
  // 1. Intercept window.fetch
  // ----------------------------------------------------
  const originalFetch = window.fetch;
  window.fetch = async function (...args) {
    const [resource, config] = args;
    let url = '';
    let method = 'GET';
    let body = null;

    if (typeof resource === 'string') {
      url = resource;
      method = (config && config.method) ? config.method.toUpperCase() : 'GET';
      body = config ? config.body : null;
    } else if (resource instanceof Request) {
      url = resource.url;
      method = resource.method ? resource.method.toUpperCase() : 'GET';
      try {
        // Clone request to avoid consuming body stream
        body = await resource.clone().text();
      } catch {}
    }

    // A. Detect submission POST: /problems/<slug>/submit/
    if (url && (url.includes('/submit/') || url.endsWith('/submit')) && method === 'POST') {
      try {
        let bodyJson = null;
        if (typeof body === 'string') {
          try { bodyJson = JSON.parse(body); } catch {}
        }

        if (bodyJson && bodyJson.typed_code) {
          latestTypedCode = bodyJson.typed_code;
          if (bodyJson.lang) latestLanguage = bodyJson.lang;
        }

        const response = await originalFetch.apply(this, args);
        const cloned = response.clone();

        cloned.json().then((resData) => {
          if (resData && resData.submission_id) {
            const slug = getProblemSlug();
            const codeToSave = (bodyJson && bodyJson.typed_code) || latestTypedCode || getMonacoCode();
            pendingSubmissions.set(String(resData.submission_id), {
              submissionId: String(resData.submission_id),
              code: codeToSave,
              lang: (bodyJson && bodyJson.lang) || latestLanguage || 'java',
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

    // B. Detect check response: /submissions/detail/<id>/check/
    if (url && (url.includes('/submissions/detail/') || url.includes('/check/'))) {
      const response = await originalFetch.apply(this, args);
      try {
        const cloned = response.clone();
        cloned.json().then((checkData) => {
          handleCheckResponse(url, checkData);
        }).catch(() => {});
      } catch {}

      return response;
    }

    return originalFetch.apply(this, args);
  };

  // ----------------------------------------------------
  // 2. Intercept XMLHttpRequest
  // ----------------------------------------------------
  const OriginalXHR = window.XMLHttpRequest;
  function PatchedXHR() {
    const xhr = new OriginalXHR();
    let xhrUrl = '';
    let xhrMethod = 'GET';
    let xhrRequestBody = null;

    const origOpen = xhr.open;
    xhr.open = function (method, url, ...rest) {
      xhrMethod = (method || 'GET').toUpperCase();
      xhrUrl = url || '';
      return origOpen.apply(xhr, [method, url, ...rest]);
    };

    const origSend = xhr.send;
    xhr.send = function (data) {
      xhrRequestBody = data;

      // Detect /submit/ POST via XHR
      if (xhrUrl && (xhrUrl.includes('/submit/') || xhrUrl.endsWith('/submit')) && xhrMethod === 'POST') {
        try {
          if (typeof data === 'string') {
            const bodyJson = JSON.parse(data);
            if (bodyJson && bodyJson.typed_code) {
              latestTypedCode = bodyJson.typed_code;
              if (bodyJson.lang) latestLanguage = bodyJson.lang;
            }
          }
        } catch {}

        xhr.addEventListener('load', function () {
          try {
            const resData = JSON.parse(xhr.responseText);
            if (resData && resData.submission_id) {
              let bodyJson = null;
              try { bodyJson = JSON.parse(xhrRequestBody); } catch {}
              const slug = getProblemSlug();
              const codeToSave = (bodyJson && bodyJson.typed_code) || latestTypedCode || getMonacoCode();

              pendingSubmissions.set(String(resData.submission_id), {
                submissionId: String(resData.submission_id),
                code: codeToSave,
                lang: (bodyJson && bodyJson.lang) || latestLanguage || 'java',
                questionId: bodyJson ? bodyJson.question_id : null,
                slug,
                timestamp: Math.floor(Date.now() / 1000)
              });
            }
          } catch {}
        });
      }

      // Detect /check/ GET via XHR
      if (xhrUrl && (xhrUrl.includes('/submissions/detail/') || xhrUrl.includes('/check/'))) {
        xhr.addEventListener('load', function () {
          try {
            const checkData = JSON.parse(xhr.responseText);
            handleCheckResponse(xhrUrl, checkData);
          } catch {}
        });
      }

      return origSend.apply(xhr, arguments);
    };

    return xhr;
  }
  window.XMLHttpRequest = PatchedXHR;

  // ----------------------------------------------------
  // Shared Check Result Processor
  // ----------------------------------------------------
  function handleCheckResponse(url, checkData) {
    if (!checkData || checkData.state !== 'SUCCESS') {
      return;
    }

    // Check for Accepted (status_code 10 or status_msg 'Accepted')
    const isAccepted = checkData.status_code === 10 ||
      (checkData.status_msg && String(checkData.status_msg).toLowerCase() === 'accepted');

    if (!isAccepted) {
      // Ignore Wrong Answer, Time Limit Exceeded, etc.
      return;
    }

    const idMatch = url.match(/\/submissions\/detail\/(\d+)\/check\//) ||
                    url.match(/detail\/(\d+)/);
    const submissionId = idMatch ? idMatch[1] : (checkData.submission_id ? String(checkData.submission_id) : null);
    const stored = submissionId ? pendingSubmissions.get(String(submissionId)) : null;

    const finalCode = (stored && stored.code) || latestTypedCode || getMonacoCode();
    const finalLang = (stored && stored.lang) || checkData.lang || latestLanguage || 'java';

    const detail = {
      submissionId: submissionId || checkData.submission_id || Date.now().toString(),
      code: finalCode,
      lang: finalLang,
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
  }
})();
