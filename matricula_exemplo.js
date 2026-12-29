// SÓ NA PRÉVIA DO GITHUB: helicópteros da frota distribuídos como EXEMPLO nos 6 voos de teste de 29/12/2026.
// Um helicóptero escolhido na Programação (gravado no servidor de testes) vale mais que o de exemplo.
(() => {
  const EXEMPLO = {
    '8FSY3j0q': 'PS-ERR', // 14:15
    '5LzGFz1D': 'PT-YHN', // 16:15
    'ktk8xYuW': 'PR-HHH', // 17:00
    'qLMhL0kY': 'PT-HQW', // 17:05
    'iY1C54-9': 'PS-ERR', // 17:15
    '5EdJk4fv': 'PT-YHN'  // 17:45
  };
  const real = window.fetch.bind(window);
  window.fetch = async (url, o) => {
    const r = await real(url, o);
    if (!r.ok || !/\/api\/estado/.test(String(url))) return r;
    const d = await r.clone().json().catch(() => null);
    if (!d || !Array.isArray(d.voos)) return r;
    d.voos.forEach(v => { if (!v.matricula && EXEMPLO[v.id]) v.matricula = EXEMPLO[v.id]; });
    return new Response(JSON.stringify(d), { status: r.status, headers: { 'Content-Type': 'application/json' } });
  };
})();
