// SÓ NA PRÉVIA DO GITHUB: o servidor de testes ainda não conhece as Salas nem a situação das aeronaves.
// Esta parte fica guardada SÓ NESTE NAVEGADOR (não aparece nos outros aparelhos). Sem voos hoje no servidor de
// testes, entram 5 voos de exemplo. Apagar este arquivo quando a função api nova estiver no servidor de testes.
(() => {
  const real = window.fetch.bind(window), dia = t => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date(t || Date.now()));
  const CH = 'vr_previa_salas_v1', FMT = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit', hour12: false });
  const hoje = dia();
  let m = null; let quem = null;
  const ler = () => { try { m = JSON.parse(localStorage.getItem(CH)); } catch (e) { /* */ } if (!m || m.dia !== hoje) m = { dia: hoje, voos: {}, aeronaves: {}, salas: {}, ex: null }; };
  const grava = () => { try { localStorage.setItem(CH, JSON.stringify(m)); } catch (e) { /* */ } };
  const resp = (b, status = 200) => new Response(JSON.stringify(b), { status, headers: { 'Content-Type': 'application/json' } });
  function exemplos() {
    if (m.ex) { m.ex.forEach(v => { if (v.status === 'VOANDO' && v.acionamento && Date.parse(`${v.data}T${v.acionamento}:00-03:00`) + 30 * 6e4 <= Date.now()) v.status = 'FINALIZADO'; }); return m.ex; }
    // horários em volta de agora, sem passar da meia-noite
    const min = new Date(), [h, mi] = FMT.format(min).split(':').map(Number), base = Math.min(Math.max(h * 60 + mi, 40), 1439 - 75);
    const hm = d => `${String(Math.floor((base + d) / 60)).padStart(2, '0')}:${String((base + d) % 60).padStart(2, '0')}`;
    const v = (id, d, pulseira, matricula, pax, status, local, x) => ({ id: 'ex-' + id, codigo: '', data: hoje, hora: hm(d), produto: 'DOORS_OFF_30', produtoNome: 'Doors Off 30 min', tipo: 'REGULAR', pulseira, matricula, pax, paxList: [], status, obs: '', obsTv: false, embarque: '', acionamento: '', local, sala: '', ...x });
    m.ex = [v(1, -20, 'AZUL', 'PS-ERR', 3, 'VOANDO', '', { acionamento: hm(-9) }), v(2, -12, 'VERDE', 'PT-YHN', 4, 'EMBARCANDO', 'fora', { sala: '2' }), v(3, 15, 'AMARELA', 'PR-HHH', 3, 'CONFIRMADO', 'briefing', { sala: '1' }), v(4, 40, 'BRANCA', 'PS-ERR', 2, 'CONFIRMADO', 'espera'), v(5, 70, 'PRETA', '', 4, 'A CONFIRMAR', '')];
    m.aeronaves['PT-YHN'] = m.aeronaves['PT-YHN'] || { situacao: 'abastecendo', em: new Date(Date.now() - 4 * 6e4).toISOString(), por: 'Exemplo' };
    grava(); return m.ex;
  }
  const salas = () => Object.fromEntries(['briefing', 'espera', 'fora', 'operacao', 'pilotos'].map(k => [k, { recados: m.salas[k] || [] }]));
  window.fetch = async (url, o) => {
    const u = String(url);
    if (/\/api\/acao$/.test(u) && o && o.body) {
      ler(); const b = JSON.parse(o.body), ok = r => { grava(); return resp({ ok: true, resultado: r || null }); };
      if (b.tipo === 'aeronave') { m.aeronaves[b.matricula] = { situacao: b.situacao, em: new Date().toISOString(), por: (quem || {}).nome }; return ok(); }
      if (b.tipo === 'sala_recado') { const r = { id: 'r' + Date.now(), em: new Date().toISOString(), por: (quem || {}).nome || '', porId: (quem || {}).id, texto: String(b.texto).trim().slice(0, 300) }; m.salas[b.sala] = [...(m.salas[b.sala] || []), r].slice(-50); return ok(r); }
      if (b.tipo === 'sala_recado_excluir') { m.salas[b.sala] = (m.salas[b.sala] || []).filter(r => r.id !== b.recado); return ok(); }
      const ex = /^ex-/.test(b.id || '') && m.ex && m.ex.find(v => v.id === b.id);
      if (ex) {
        if (b.tipo === 'editar_voo') { const antes = ex.status; Object.assign(ex, b.mudancas); if (ex.status !== 'VOANDO' && antes === 'VOANDO') ex.acionamento = ''; return ok(ex); }
        if (b.tipo === 'excluir_voo') { m.ex = m.ex.filter(v => v !== ex); return ok(); }
        return resp({ erro: 'Voo de exemplo da prévia: cadastre um voo na Programação para testar isso.' }, 400);
      }
      if (b.tipo === 'editar_voo') {
        const { local, sala, ...resto } = b.mudancas || {};
        if (local !== undefined || sala !== undefined) { m.voos[b.id] = { ...m.voos[b.id], ...(local !== undefined ? { local } : {}), ...(sala !== undefined ? { sala } : {}) }; grava(); }
        if (!Object.keys(resto).length) return ok();
        return real(url, { ...o, body: JSON.stringify({ ...b, mudancas: resto }) });
      }
      return real(url, o);
    }
    const r = await real(url, o);
    if (!r.ok || !/\/api\/(estado|eu|login)/.test(u)) return r;
    const d = await r.clone().json().catch(() => null);
    if (d && d.operador) quem = d.operador;
    if (!d || !Array.isArray(d.voos)) return r;
    ler(); const q = new URL(u, location.href).searchParams, de = q.get('de') || hoje;
    if (de === hoje && !q.get('ate') && !d.voos.length) d.voos = exemplos().map(v => ({ ...v }));
    d.voos.forEach(v => Object.assign(v, m.voos[v.id] || {}));
    if (d.operador) { d.aeronaves = m.aeronaves; d.salas = salas(); } else d.voos.forEach(v => { delete v.pax; delete v.paxList; delete v.acionamento; delete v.local; });
    return resp(d, r.status);
  };
})();
