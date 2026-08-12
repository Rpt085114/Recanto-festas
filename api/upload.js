import { put } from '@vercel/blob';
import { requireAuth } from './_auth.js';

export const config = {
  api: {
    bodyParser: { sizeLimit: '4mb' },
  },
};

const MAX_BYTES = 4 * 1024 * 1024;

function sanitizeFilename(name) {
  const base = String(name || 'foto').split(/[\\/]/).pop();
  return base.replace(/[^a-zA-Z0-9.\-_]/g, '-').slice(-80);
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Método não permitido.' });
    return;
  }

  if (!requireAuth(req, res)) return;

  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    res.status(500).json({ error: 'Armazenamento (Vercel Blob) não configurado neste projeto ainda.' });
    return;
  }

  const { filename, contentType, dataBase64 } = req.body || {};

  if (!dataBase64 || !contentType || !contentType.startsWith('image/')) {
    res.status(400).json({ error: 'Envie uma imagem válida.' });
    return;
  }

  const buffer = Buffer.from(dataBase64, 'base64');

  if (buffer.byteLength > MAX_BYTES) {
    res.status(413).json({ error: 'Imagem muito grande. Envie uma foto de até 4MB.' });
    return;
  }

  try {
    const pathname = `gallery/${Date.now()}-${sanitizeFilename(filename)}`;
    const blob = await put(pathname, buffer, {
      access: 'public',
      contentType,
      addRandomSuffix: true,
    });
    res.status(200).json({ url: blob.url });
  } catch (err) {
    console.error('Falha ao enviar imagem:', err);
    res.status(500).json({ error: 'Não foi possível enviar a imagem.' });
  }
}
