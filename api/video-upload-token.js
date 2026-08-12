import { handleUpload } from '@vercel/blob/client';
import { requireAuth } from './_auth.js';

const MAX_VIDEO_BYTES = 300 * 1024 * 1024;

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

  try {
    const jsonResponse = await handleUpload({
      body: req.body,
      request: req,
      onBeforeGenerateToken: async () => ({
        allowedContentTypes: ['video/mp4', 'video/quicktime', 'video/webm', 'video/x-m4v'],
        maximumSizeInBytes: MAX_VIDEO_BYTES,
        addRandomSuffix: true,
      }),
    });
    res.status(200).json(jsonResponse);
  } catch (err) {
    console.error('Falha ao gerar token de upload de vídeo:', err);
    res.status(400).json({ error: err.message || 'Não foi possível iniciar o envio do vídeo.' });
  }
}
