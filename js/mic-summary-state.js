/* Editorial outcome for the exact model. Legacy collection flags only describe retrieval. */
function micSummaryState(research = {}) {
  const summary = research.description_summary || {};
  const sourceHost = value => {
    try { const u = new URL(value); return /^https?:$/.test(u.protocol) ? u.hostname.replace(/^www\./,'') : ''; }
    catch { return ''; }
  };
  if (summary.status === 'rewritten' && summary.text?.trim() && summary.sources?.some(sourceHost)) return 'ready';
  const material = [research.description_draft, research.description,
    ...Object.values(research.source_extracts || {}).flatMap(source =>
      [source?.about_text, source?.description_text, source?.feature_text, source?.claims])];
  if (material.some(value => typeof value === 'string' ? value.trim() : Array.isArray(value) ? value.length : value?.text?.trim())) return 'needs summary';
  const checks = (summary.checks || []).filter(c => c.result === 'no description' && c.note?.trim());
  if (summary.status === 'unavailable' && new Set(checks.map(c => sourceHost(c.url)).filter(Boolean)).size >= 2)
    return 'no available description';
  return 'needs research';
}
