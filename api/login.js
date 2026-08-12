import { checkPassword, createSessionCookie } from './_auth.js';

export default function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Método não permitido.' });
    return;
  }

  const { password } = req.body || {};

  if (!process.env.ADMIN_PASSWORD || !process.env.ADMIN_SESSION_SECRET) {
    res.status(500).json({
      error: 'Painel ainda não configurado. Defina ADMIN_PASSWORD e ADMIN_SESSION_SECRET nas variáveis de ambiente do projeto.',
    });
    return;
  }

  if (!checkPassword(password)) {
    res.status(401).json({ error: 'Senha incorreta.' });
    return;
  }

  res.setHeader('Set-Cookie', createSessionCookie());
  res.status(200).json({ ok: true });
}
