import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { list, put } from '@vercel/blob';
import { requireAuth } from './_auth.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CONTENT_BLOB_PATH = 'content.json';

function readDefaultContent() {
  const filePath = path.join(__dirname, '..', 'content', 'default-content.json');
  return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
}

async function readStoredContent() {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return null;
  try {
    const { blobs } = await list({ prefix: CONTENT_BLOB_PATH, limit: 1 });
    const blob = blobs.find((b) => b.pathname === CONTENT_BLOB_PATH);
    if (!blob) return null;
    const response = await fetch(`${blob.url}?t=${Date.now()}`);
    if (!response.ok) return null;
    return await response.json();
  } catch (err) {
    console.error('Falha ao ler conteúdo salvo no Blob:', err);
    return null;
  }
}

export default async function handler(req, res) {
  if (req.method === 'GET') {
    const stored = await readStoredContent();
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json(stored || readDefaultContent());
    return;
  }

  if (req.method === 'PUT') {
    if (!requireAuth(req, res)) return;

    if (!process.env.BLOB_READ_WRITE_TOKEN) {
      res.status(500).json({
        error: 'Armazenamento (Vercel Blob) não configurado neste projeto ainda.',
      });
      return;
    }

    const body = req.body;
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      res.status(400).json({ error: 'Conteúdo inválido.' });
      return;
    }

    try {
      await put(CONTENT_BLOB_PATH, JSON.stringify(body, null, 2), {
        access: 'public',
        addRandomSuffix: false,
        allowOverwrite: true,
        contentType: 'application/json',
      });
      res.status(200).json({ ok: true, content: body });
    } catch (err) {
      console.error('Falha ao salvar conteúdo no Blob:', err);
      res.status(500).json({ error: 'Não foi possível salvar as alterações.' });
    }
    return;
  }

  res.status(405).json({ error: 'Método não permitido.' });
}
