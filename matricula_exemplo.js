// SÓ NA PRÉVIA DO GITHUB: matrículas FICTÍCIAS para os 6 voos de teste de 29/12/2026.
// Uma matrícula digitada na Programação (gravada no servidor de testes) vale mais que a de exemplo.
(() => {
  const EXEMPLO = {
    '8FSY3j0q': 'PR-VRA', // 14:15
    '5LzGFz1D': 'PR-VRB', // 16:15
    'ktk8xYuW': 'PR-VRC', // 17:00
    'qLMhL0kY': 'PR-VRD', // 17:05
    'iY1C54-9': 'PR-VRE', // 17:15
    '5EdJk4fv': 'PR-VRF'  // 17:45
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
