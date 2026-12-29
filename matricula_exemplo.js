// SÓ NA PRÉVIA DO GITHUB: o servidor de testes ainda não grava a matrícula da aeronave, então ela fica
// guardada NESTE navegador (Programação, Dashboard e TV abertos aqui). Com o servidor atualizado, vale o que ele devolver.
(() => {
  const K = 'vr-previa-matriculas', real = window.fetch.bind(window);
  const ler = () => { try { return JSON.parse(localStorage.getItem(K) || '{}'); } catch (e) { return {}; } };
  window.fetch = async (url, o = {}) => {
    const r = await real(url, o), u = String(url);
    if (!r.ok || !/\/api\/(estado|acao)/.test(u)) return r;
    const d = await r.clone().json().catch(() => null);
    if (!d) return r;
    if (u.includes('/acao')) {
      let b = {}; try { b = JSON.parse(o.body); } catch (e) { /* */ }
      const m = (b.voo || b.mudancas || {}).matricula, id = b.id || (d.resultado && d.resultado.id);
      if (m !== undefined && id) { const t = ler(); if (m) t[id] = m; else delete t[id]; try { localStorage.setItem(K, JSON.stringify(t)); } catch (e) { /* */ } }
      return r;
    }
    if (!Array.isArray(d.voos)) return r;
    const t = ler();
    d.voos.forEach(v => { if (v.matricula === undefined && t[v.id]) v.matricula = t[v.id]; });
    return new Response(JSON.stringify(d), { status: r.status, headers: { 'Content-Type': 'application/json' } });
  };
})();
