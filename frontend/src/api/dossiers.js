const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

/**
 * Fetches recent competitor intelligence dossiers.
 * @param {number} [limit=25]
 * @param {string|null} [userId=null]
 * @returns {Promise<Array<object>>}
 */
export async function fetchDossiers(limit = 25, userId = null) {
  const userParam = userId ? `&user_id=${encodeURIComponent(userId)}` : '';
  try {
    const res = await fetch(`${BASE_URL}/dossiers?limit=${limit}${userParam}`);
    if (!res.ok) {
      throw new Error(`Failed to fetch dossiers: ${res.statusText}`);
    }
    const data = await res.json();
    return data.dossiers || [];
  } catch (err) {
    console.warn('[dossiers] Primary endpoint error, trying /api/dossiers fallback:', err);
    try {
      const fallbackRes = await fetch(`${BASE_URL}/api/dossiers?limit=${limit}${userParam}`);
      if (fallbackRes.ok) {
        const fbData = await fallbackRes.json();
        return fbData.dossiers || [];
      }
    } catch {}
    return [];
  }
}

/**
 * Fetches a single competitor intelligence dossier by UUID.
 * @param {string} dossierId
 * @returns {Promise<object|null>}
 */
export async function fetchDossierById(dossierId) {
  if (!dossierId) return null;
  const cleanId = encodeURIComponent(dossierId.trim());
  try {
    const res = await fetch(`${BASE_URL}/dossiers/${cleanId}`);
    if (res.ok) {
      return await res.json();
    }
  } catch (err) {
    console.warn('[dossiers] Error fetching by id from /dossiers, trying fallback:', err);
  }

  try {
    const fallbackRes = await fetch(`${BASE_URL}/api/dossiers/${cleanId}`);
    if (fallbackRes.ok) {
      return await fallbackRes.json();
    }
  } catch {}

  return null;
}

/**
 * Maps a persisted dossier record into the Result page data structure.
 * @param {object} raw
 * @returns {object|null}
 */
export function mapDossierToResult(raw) {
  if (!raw) return null;
  const companyA = raw.company_a || raw.companyA || 'Company A';
  const companyB = raw.company_b || raw.companyB || 'Company B';
  const winner = raw.winner || (raw.composite_score_a >= raw.composite_score_b ? companyA : companyB);
  const loser = winner === companyA ? companyB : companyA;
  const sentA = Number(raw.sentiment_score_a ?? (raw.metrics?.sentiment?.a ?? 0));
  const sentB = Number(raw.sentiment_score_b ?? (raw.metrics?.sentiment?.b ?? 0));
  const growthA = Number(raw.growth_score_a ?? (raw.metrics?.growth?.a ?? 0));
  const growthB = Number(raw.growth_score_b ?? (raw.metrics?.growth?.b ?? 0));
  const riskA = Number(raw.risk_score_a ?? (raw.metrics?.risk?.a ?? 0));
  const riskB = Number(raw.risk_score_b ?? (raw.metrics?.risk?.b ?? 0));

  const compA = raw.composite_score_a ?? raw.metrics?.composite?.a ??
    Number(((sentA * 0.4) + (growthA * 0.4) + ((1 - riskA) * 0.2)).toFixed(3));
  const compB = raw.composite_score_b ?? raw.metrics?.composite?.b ??
    Number(((sentB * 0.4) + (growthB * 0.4) + ((1 - riskB) * 0.2)).toFixed(3));

  return {
    id: raw.id,
    winner,
    loser,
    companyA,
    companyB,
    metrics: {
      sentiment: { a: sentA, b: sentB },
      growth: { a: growthA, b: growthB },
      risk: { a: riskA, b: riskB },
      composite: { a: compA, b: compB },
    },
    reasons: raw.explanation || raw.reasons || [],
    insight: raw.shap_insight || raw.insight || '',
    raw_drivers: raw.raw_drivers || null,
    audit: raw.audit || null,
  };
}
