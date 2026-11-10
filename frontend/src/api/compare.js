const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export async function warmupBackend() {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 90000);
    await fetch(`${BASE_URL}/`, { method: 'GET', signal: controller.signal });
    clearTimeout(timeoutId);
  } catch {
    // Graceful background warmup
  }
}

async function _consumeSseStream(response, onProgress) {
  if (!response.ok) {
    let errMsg = 'Analysis failed. Please try again.';
    try {
      const errData = await response.json();
      errMsg = errData.detail || errMsg;
    } catch {}
    throw new Error(errMsg);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder('utf-8');
  let buffer = '';
  let result = null;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    let boundary = buffer.indexOf('\n\n');

    while (boundary !== -1) {
      const message = buffer.slice(0, boundary);
      buffer = buffer.slice(boundary + 2);

      const lines = message.split('\n');
      for (const line of lines) {
        if (line.startsWith('data: ')) {
          try {
            const data = JSON.parse(line.slice(6));
            if (data.error) throw new Error(data.error);
            if (data.stage === 'complete') {
              result = data.result;
            } else if (onProgress) {
              onProgress(data);
            }
          } catch (e) {
            if (e.name !== 'SyntaxError') throw e;
          }
        }
      }
      boundary = buffer.indexOf('\n\n');
    }
  }

  if (!result) throw new Error('Analysis connection interrupted. Please try again.');
  return result;
}

export async function compareCompanies(companyA, companyB, onProgress, userId = null) {
  const response = await fetch(`${BASE_URL}/compare`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream' },
    body: JSON.stringify({ company_a: companyA, company_b: companyB, user_id: userId || null }),
  });
  return _consumeSseStream(response, onProgress);
}

export async function compareCustomFiles(fileA, fileB, companyA, companyB, onProgress, userId = null) {
  const formData = new FormData();
  formData.append('file_a', fileA);
  formData.append('file_b', fileB);
  formData.append('company_a', companyA || 'Company A');
  formData.append('company_b', companyB || 'Company B');
  if (userId) formData.append('user_id', userId);

  const response = await fetch(`${BASE_URL}/compare/custom`, {
    method: 'POST',
    headers: { Accept: 'text/event-stream' },
    body: formData,
  });
  return _consumeSseStream(response, onProgress);
}

export async function searchKaggleDatasets(query) {
  if (!query || !query.trim()) return [];
  const response = await fetch(`${BASE_URL}/kaggle/search?query=${encodeURIComponent(query.trim())}`);
  if (!response.ok) return [];
  const data = await response.json();
  return data.results || [];
}

export async function compareKaggleDatasets(companyA, datasetA, companyB, datasetB, onProgress, userId = null) {
  const response = await fetch(`${BASE_URL}/compare/kaggle`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream' },
    body: JSON.stringify({
      company_a: companyA,
      dataset_a: datasetA || null,
      company_b: companyB,
      dataset_b: datasetB || null,
      user_id: userId || null,
    }),
  });
  return _consumeSseStream(response, onProgress);
}

export async function getStrategy(companyA, companyB, metricsA, metricsB, question, drivers, userId = null) {
  const response = await fetch(`${BASE_URL}/strategy`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      company_a: companyA,
      company_b: companyB,
      metrics_a: metricsA,
      metrics_b: metricsB,
      question,
      drivers,
      user_id: userId || null,
    }),
  });

  if (!response.ok) {
    const errData = await response.json();
    throw new Error(errData.detail || 'Strategy fetch failed. Please try again.');
  }

  return response.json();
}
