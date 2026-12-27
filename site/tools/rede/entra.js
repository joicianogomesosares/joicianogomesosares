// Usa um convite e devolve o cookie da sessão, no feitio que o Playwright espera. Só para os testes.
exports.entra = async (url, convite) => {
  const c = /([a-z0-9]{2,16}\.[\w-]{32})\s*$/.exec(convite)[1], r = await fetch(new URL('/entrar', url), { method: 'POST', headers: { 'x-leitura': '1', 'content-type': 'application/json' }, body: JSON.stringify({ c }) });
  if (!r.ok) throw Error('convite recusado: ' + r.status + ' ' + await r.text()); const m = /^([^=]+)=([^;]+)/.exec(r.headers.get('set-cookie'));
  return { name: m[1], value: m[2], url: new URL('/', url).href.replace(/^http:\/\/localhost:\d+/, 'https://localhost'), httpOnly: true, secure: true, sameSite: 'Lax' };
};
