// Função serverless da Netlify: guarda o estado do TreinoTracker (rotinas, histórico, check-ins)
// em um "blob" (armazenamento chave-valor do próprio Netlify), pra sincronizar entre aparelhos.
//
// Protegida por uma senha simples (variável de ambiente APP_PASSCODE, configurada no painel
// do Netlify em Site settings → Environment variables). Sem essa variável configurada, a função
// recusa qualquer leitura/escrita — o app continua funcionando normalmente salvando só localmente
// (localStorage) até você configurar a senha.
import { getStore } from '@netlify/blobs';

function json(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  });
}

export default async (req) => {
  const passcode = process.env.APP_PASSCODE;
  if (!passcode) {
    return json(503, { error: 'APP_PASSCODE não configurada no Netlify. Veja o README.' });
  }
  const provided = req.headers.get('x-app-passcode') || '';
  if (provided !== passcode) {
    return json(401, { error: 'senha incorreta' });
  }

  const store = getStore('treino-tracker');

  if (req.method === 'GET') {
    const data = await store.get('state', { type: 'json' });
    return json(200, data || null);
  }

  if (req.method === 'PUT' || req.method === 'POST') {
    let body;
    try { body = await req.json(); } catch (e) { return json(400, { error: 'corpo inválido' }); }
    await store.setJSON('state', { ...body, syncedAt: Date.now() });
    return json(200, { ok: true });
  }

  return json(405, { error: 'método não permitido' });
};

export const config = { path: '/api/data' };
