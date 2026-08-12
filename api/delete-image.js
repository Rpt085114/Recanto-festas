import { del } from '@vercel/blob';
import { requireAuth } from './_auth.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Método não permitido.' });
    return;
  }

  if (!requireAuth(req, res)) return;

  const { url } = req.body || {};
  if (!url || typeof url !== 'string' || !url.includes('blob.vercel-storage.com')) {
    res.status(200).json({ ok: true, skipped: true });
    return;
  }

  try {
    await del(url);
    res.status(200).json({ ok: true });
  } catch (err) {
    console.error('Falha ao remover imagem do armazenamento:', err);
    res.status(200).json({ ok: true, warning: 'Imagem removida da galeria, mas não do armazenamento.' });
  }
}
