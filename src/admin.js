import { resolveImg } from './img-utils.js';
import { upload as blobUpload } from '@vercel/blob/client';

const app = document.getElementById('app');
const logoUrl = resolveImg('/images/logo.jpg');

const ICON_OPTIONS = [
  ['users', 'Pessoas / capacidade'],
  ['car', 'Estacionamento'],
  ['snowflake', 'Ar-condicionado'],
  ['utensils', 'Cozinha / bufê'],
  ['music', 'Som'],
  ['waves', 'Piscina'],
  ['sparkles', 'Decoração'],
  ['accessibility', 'Acessibilidade'],
  ['default', 'Outro'],
];

const state = {
  content: null,
  dirty: false,
  saving: false,
};

async function api(path, options = {}) {
  const res = await fetch(path, {
    credentials: 'same-origin',
    headers: options.body ? { 'Content-Type': 'application/json' } : undefined,
    ...options,
  });
  let data = null;
  try { data = await res.json(); } catch { /* sem corpo */ }
  if (!res.ok) {
    throw new Error((data && data.error) || `Erro (${res.status})`);
  }
  return data;
}

function getDeep(obj, path) {
  return path.split('.').reduce((acc, key) => (acc == null ? acc : acc[/^\d+$/.test(key) ? Number(key) : key]), obj);
}

function setDeep(obj, path, value) {
  const keys = path.split('.');
  let cur = obj;
  for (let i = 0; i < keys.length - 1; i++) {
    const key = /^\d+$/.test(keys[i]) ? Number(keys[i]) : keys[i];
    cur = cur[key];
  }
  const lastKey = /^\d+$/.test(keys[keys.length - 1]) ? Number(keys[keys.length - 1]) : keys[keys.length - 1];
  cur[lastKey] = value;
}

function esc(str) {
  return String(str ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/* ---------------- Login ---------------- */

function renderLogin(errorMsg = '') {
  app.innerHTML = `
    <div class="login-screen">
      <form class="login-card" id="login-form">
        <img src="${logoUrl}" alt="Espaço Primavera" />
        <h1>Painel do Espaço Primavera</h1>
        <p class="subtitle">Entre com a senha para editar o site.</p>
        <input type="password" id="login-password" placeholder="Senha" autocomplete="current-password" autofocus />
        <button type="submit">Entrar</button>
        <p class="login-error">${esc(errorMsg)}</p>
      </form>
    </div>
  `;
  document.getElementById('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const password = document.getElementById('login-password').value;
    try {
      await api('/api/login', { method: 'POST', body: JSON.stringify({ password }) });
      await boot();
    } catch (err) {
      renderLogin(err.message);
    }
  });
}

/* ---------------- Editor sections ---------------- */

function fieldText(label, path, value, opts = {}) {
  return `
    <div class="field">
      <label>${esc(label)}</label>
      <input type="text" data-path="${path}" value="${esc(value)}" ${opts.placeholder ? `placeholder="${esc(opts.placeholder)}"` : ''} />
    </div>
  `;
}

function fieldTextarea(label, path, value) {
  return `
    <div class="field">
      <label>${esc(label)}</label>
      <textarea data-path="${path}">${esc(value)}</textarea>
    </div>
  `;
}

function renderHeroCard(c) {
  return `
    <section class="card">
      <h2>Topo (Hero)</h2>
      <p class="card-desc">O primeiro bloco que os visitantes veem, com a foto de fundo e a frase de efeito.</p>
      ${fieldText('Título', 'hero.titulo', c.hero.titulo)}
      ${fieldText('Frase de efeito', 'hero.frase', c.hero.frase)}
      <div class="field-row">
        ${fieldText('Texto do botão WhatsApp', 'hero.ctaWhatsapp', c.hero.ctaWhatsapp)}
        ${fieldText('Texto do botão "Ver espaço"', 'hero.ctaGaleria', c.hero.ctaGaleria)}
      </div>
      <div class="field">
        <label>Foto de fundo</label>
        <select data-path="hero.imagem">${galleryOptions(c, c.hero.imagem)}</select>
      </div>
    </section>
  `;
}

function renderSobreCard(c) {
  return `
    <section class="card">
      <h2>Sobre o Espaço Primavera</h2>
      <p class="card-desc">Um parágrafo por linha.</p>
      ${fieldText('Título da seção', 'sobre.titulo', c.sobre.titulo)}
      ${fieldTextarea('Texto (um parágrafo por linha)', 'sobre.__paragrafos_raw', c.sobre.paragrafos.join('\n'))}
      <div class="field">
        <label>Foto ao lado do texto</label>
        <select data-path="sobre.imagem">${galleryOptions(c, c.sobre.imagem)}</select>
      </div>
    </section>
  `;
}

function galleryOptions(c, current) {
  const options = c.galeria.map((g) => `<option value="${esc(g.src)}" ${g.src === current ? 'selected' : ''}>${esc(g.alt || g.src)}</option>`).join('');
  const customOption = c.galeria.some((g) => g.src === current) || !current
    ? '' : `<option value="${esc(current)}" selected>${esc(current)}</option>`;
  return customOption + options;
}

function renderEstruturaCard(c) {
  const items = c.estrutura.map((item, i) => `
    <div class="list-item">
      <div class="field-row">
        <div class="field">
          <label>Ícone</label>
          <select data-path="estrutura.${i}.icone">
            ${ICON_OPTIONS.map(([val, label]) => `<option value="${val}" ${item.icone === val ? 'selected' : ''}>${label}</option>`).join('')}
          </select>
        </div>
        ${fieldText('Título', `estrutura.${i}.titulo`, item.titulo)}
      </div>
      ${fieldTextarea('Descrição', `estrutura.${i}.texto`, item.texto)}
      <div class="list-item__toolbar">
        <button type="button" class="icon-btn danger" data-action="remove-estrutura" data-index="${i}">Remover</button>
      </div>
    </div>
  `).join('');

  return `
    <section class="card">
      <h2>O que oferecemos</h2>
      <p class="card-desc">Cards de diferenciais do espaço (capacidade, estacionamento, etc).</p>
      ${items}
      <button type="button" class="add-btn" data-action="add-estrutura">+ Adicionar item</button>
    </section>
  `;
}

function renderGaleriaCard(c) {
  const thumbs = c.galeria.map((item, i) => `
    <div class="list-item">
      <div class="gallery-thumb">
        <img src="${esc(resolveImg(item.src))}" alt="${esc(item.alt)}" />
        <div class="gallery-thumb__actions">
          <button type="button" data-action="move-galeria-up" data-index="${i}" ${i === 0 ? 'disabled' : ''}>↑</button>
          <button type="button" data-action="move-galeria-down" data-index="${i}" ${i === c.galeria.length - 1 ? 'disabled' : ''}>↓</button>
          <button type="button" data-action="remove-galeria" data-index="${i}">Remover</button>
        </div>
      </div>
      ${fieldText('Descrição da foto', `galeria.${i}.alt`, item.alt)}
    </div>
  `).join('');

  return `
    <section class="card">
      <h2>Galeria de fotos</h2>
      <p class="card-desc">Envie, remova ou reordene as fotos que aparecem no site.</p>
      <div class="gallery-grid">${thumbs}</div>
      <label class="upload-zone" for="galeria-upload">
        Clique para adicionar uma nova foto (JPG ou PNG, até 4MB)
        <input type="file" id="galeria-upload" accept="image/*" hidden />
      </label>
    </section>
  `;
}

function renderVideosCard(c) {
  const items = (c.videos || []).map((v, i) => `
    <div class="list-item">
      <video class="video-thumb" src="${esc(resolveImg(v.src))}" controls preload="metadata"></video>
      ${fieldText('Título do vídeo', `videos.${i}.titulo`, v.titulo || '')}
      <div class="list-item__toolbar">
        <button type="button" class="icon-btn" data-action="move-video-up" data-index="${i}" ${i === 0 ? 'disabled' : ''}>Mover para cima</button>
        <button type="button" class="icon-btn" data-action="move-video-down" data-index="${i}" ${i === (c.videos || []).length - 1 ? 'disabled' : ''}>Mover para baixo</button>
        <button type="button" class="icon-btn danger" data-action="remove-video" data-index="${i}">Remover</button>
      </div>
    </div>
  `).join('');

  return `
    <section class="card">
      <h2>Vídeos</h2>
      <p class="card-desc">Envie vídeos do espaço (celular grava em MP4, funciona direto). Arquivos grandes podem demorar um pouco para enviar.</p>
      ${items}
      <label class="upload-zone" for="video-upload">
        <span id="video-upload-label">Clique para adicionar um novo vídeo (até 300MB)</span>
        <input type="file" id="video-upload" accept="video/*" hidden />
      </label>
    </section>
  `;
}

function renderDepoimentosCard(c) {
  const items = c.depoimentos.map((d, i) => `
    <div class="list-item">
      ${fieldText('Nome do cliente', `depoimentos.${i}.nome`, d.nome)}
      ${fieldTextarea('Depoimento', `depoimentos.${i}.texto`, d.texto)}
      <label style="font-size:.85rem; display:flex; align-items:center; gap:.4rem;">
        <input type="checkbox" data-path="depoimentos.${i}.exemplo" data-type="checkbox" ${d.exemplo ? 'checked' : ''} />
        Este é um depoimento de exemplo (ainda não é real)
      </label>
      <div class="list-item__toolbar">
        <button type="button" class="icon-btn danger" data-action="remove-depoimento" data-index="${i}">Remover</button>
      </div>
    </div>
  `).join('');

  return `
    <section class="card">
      <h2>Depoimentos</h2>
      <p class="card-desc">Depoimentos marcados como "exemplo" aparecem com um aviso no site.</p>
      ${items}
      <button type="button" class="add-btn" data-action="add-depoimento">+ Adicionar depoimento</button>
    </section>
  `;
}

function renderContatoCard(c) {
  return `
    <section class="card">
      <h2>Contato, endereço e horário</h2>
      ${fieldText('Endereço', 'contato.endereco', c.contato.endereco)}
      <div class="field-row">
        ${fieldText('Telefone (como aparece no site)', 'contato.telefoneExibicao', c.contato.telefoneExibicao)}
        ${fieldText('WhatsApp (só números, com DDI 55)', 'contato.whatsapp', c.contato.whatsapp)}
      </div>
      <div class="field-row">
        ${fieldText('Instagram (@usuario)', 'contato.instagramHandle', c.contato.instagramHandle)}
        ${fieldText('Link do Instagram', 'contato.instagramUrl', c.contato.instagramUrl)}
      </div>
      ${fieldText('Horário de funcionamento', 'contato.horario', c.contato.horario)}
    </section>
  `;
}

function renderEditor() {
  const c = state.content;
  app.innerHTML = `
    <header class="admin-header">
      <div class="admin-header__title">
        <img src="${logoUrl}" alt="Espaço Primavera" />
        <h1>Painel do Espaço Primavera</h1>
      </div>
      <div class="admin-header__actions">
        <a class="btn-link" href="/" target="_blank" rel="noopener">Ver site</a>
        <button class="btn-link" id="logout-btn">Sair</button>
      </div>
    </header>
    <main class="admin-main" id="editor-body">
      ${renderHeroCard(c)}
      ${renderSobreCard(c)}
      ${renderEstruturaCard(c)}
      ${renderGaleriaCard(c)}
      ${renderVideosCard(c)}
      ${renderDepoimentosCard(c)}
      ${renderContatoCard(c)}
    </main>
    <div class="save-bar">
      <span class="save-status" id="save-status"></span>
      <button class="save-btn" id="save-btn">Salvar alterações</button>
    </div>
  `;

  document.getElementById('logout-btn').addEventListener('click', async () => {
    await api('/api/logout', { method: 'POST' });
    renderLogin();
  });

  document.getElementById('save-btn').addEventListener('click', saveContent);

  bindFieldEvents();
  bindActionEvents();
}

function bindFieldEvents() {
  const body = document.getElementById('editor-body');
  body.addEventListener('input', (e) => {
    const el = e.target.closest('[data-path]');
    if (!el) return;
    const path = el.dataset.path;
    if (path === 'sobre.__paragrafos_raw') {
      state.content.sobre.paragrafos = el.value.split('\n').map((s) => s.trim()).filter(Boolean);
    } else if (el.dataset.type === 'checkbox') {
      return; // tratado no 'change'
    } else {
      setDeep(state.content, path, el.value);
    }
    markDirty();
  });
  body.addEventListener('change', (e) => {
    const el = e.target.closest('[data-path]');
    if (!el) return;
    if (el.dataset.type === 'checkbox') {
      setDeep(state.content, el.dataset.path, el.checked);
      markDirty();
    } else if (el.tagName === 'SELECT') {
      setDeep(state.content, el.dataset.path, el.value);
      markDirty();
    }
  });
}

function bindActionEvents() {
  const body = document.getElementById('editor-body');

  body.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const action = btn.dataset.action;
    const index = Number(btn.dataset.index);

    if (action === 'add-estrutura') {
      state.content.estrutura.push({ icone: 'sparkles', titulo: 'Novo diferencial', texto: 'Descreva esse diferencial aqui.' });
    } else if (action === 'remove-estrutura') {
      state.content.estrutura.splice(index, 1);
    } else if (action === 'add-depoimento') {
      state.content.depoimentos.push({ nome: 'Nome do cliente', texto: 'Escreva aqui o depoimento do cliente.', exemplo: true });
    } else if (action === 'remove-depoimento') {
      state.content.depoimentos.splice(index, 1);
    } else if (action === 'remove-galeria') {
      const [removed] = state.content.galeria.splice(index, 1);
      if (removed) deleteBlobImage(removed.src);
    } else if (action === 'move-galeria-up' && index > 0) {
      swap(state.content.galeria, index, index - 1);
    } else if (action === 'move-galeria-down' && index < state.content.galeria.length - 1) {
      swap(state.content.galeria, index, index + 1);
    } else if (action === 'remove-video') {
      const [removedVideo] = state.content.videos.splice(index, 1);
      if (removedVideo) deleteBlobImage(removedVideo.src);
    } else if (action === 'move-video-up' && index > 0) {
      swap(state.content.videos, index, index - 1);
    } else if (action === 'move-video-down' && index < state.content.videos.length - 1) {
      swap(state.content.videos, index, index + 1);
    } else {
      return;
    }

    markDirty();
    renderEditor();
  });

  const uploadInput = document.getElementById('galeria-upload');
  if (uploadInput) {
    uploadInput.addEventListener('change', async () => {
      const file = uploadInput.files[0];
      if (!file) return;
      setSaveStatus('Enviando foto...', '');
      try {
        const url = await uploadImage(file);
        state.content.galeria.push({ src: url, alt: 'Foto do Espaço Primavera' });
        markDirty();
        renderEditor();
        setSaveStatus('Foto adicionada. Não esqueça de salvar.', '');
      } catch (err) {
        setSaveStatus(err.message, 'error');
      }
    });
  }

  const videoInput = document.getElementById('video-upload');
  if (videoInput) {
    videoInput.addEventListener('change', async () => {
      const file = videoInput.files[0];
      if (!file) return;
      const label = document.getElementById('video-upload-label');
      try {
        const url = await uploadVideo(file, (pct) => {
          if (label) label.textContent = `Enviando vídeo... ${pct}%`;
          setSaveStatus(`Enviando vídeo... ${pct}%`, '');
        });
        state.content.videos = state.content.videos || [];
        state.content.videos.push({ src: url, titulo: '' });
        markDirty();
        renderEditor();
        setSaveStatus('Vídeo adicionado. Não esqueça de salvar.', '');
      } catch (err) {
        setSaveStatus(err.message, 'error');
        if (label) label.textContent = 'Clique para adicionar um novo vídeo (até 300MB)';
      }
    });
  }
}

function swap(arr, i, j) {
  [arr[i], arr[j]] = [arr[j], arr[i]];
}

async function deleteBlobImage(url) {
  try {
    await api('/api/delete-image', { method: 'POST', body: JSON.stringify({ url }) });
  } catch {
    // não bloqueia o fluxo do usuário
  }
}

function compressImage(file, maxWidth = 1600, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const reader = new FileReader();
    reader.onload = () => { img.src = reader.result; };
    reader.onerror = reject;
    img.onload = () => {
      const scale = Math.min(1, maxWidth / img.width);
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', quality);
      resolve(dataUrl);
    };
    img.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function uploadImage(file) {
  const dataUrl = await compressImage(file);
  const dataBase64 = dataUrl.split(',')[1];
  const result = await api('/api/upload', {
    method: 'POST',
    body: JSON.stringify({ filename: file.name, contentType: 'image/jpeg', dataBase64 }),
  });
  return result.url;
}

function sanitizeFilename(name) {
  return String(name || 'video.mp4').replace(/[^a-zA-Z0-9.\-_]/g, '-').slice(-80);
}

async function uploadVideo(file, onProgress) {
  const pathname = `videos/${Date.now()}-${sanitizeFilename(file.name)}`;
  const blob = await blobUpload(pathname, file, {
    access: 'public',
    handleUploadUrl: '/api/video-upload-token',
    contentType: file.type || 'video/mp4',
    multipart: true,
    onUploadProgress: (progress) => {
      if (onProgress) onProgress(Math.round(progress.percentage));
    },
  });
  return blob.url;
}

function markDirty() {
  state.dirty = true;
  setSaveStatus('Alterações não salvas', '');
}

function setSaveStatus(text, kind) {
  const el = document.getElementById('save-status');
  if (!el) return;
  el.textContent = text;
  el.className = `save-status ${kind}`;
}

async function saveContent() {
  if (state.saving) return;
  state.saving = true;
  const btn = document.getElementById('save-btn');
  btn.disabled = true;
  setSaveStatus('Salvando...', '');
  try {
    await api('/api/content', { method: 'PUT', body: JSON.stringify(state.content) });
    state.dirty = false;
    setSaveStatus('Alterações salvas com sucesso.', 'ok');
  } catch (err) {
    setSaveStatus(err.message, 'error');
  } finally {
    state.saving = false;
    btn.disabled = false;
  }
}

/* ---------------- Boot ---------------- */

async function boot() {
  app.innerHTML = '<div class="login-screen"><p>Carregando...</p></div>';
  const me = await api('/api/me').catch(() => ({ authenticated: false }));
  if (!me.authenticated) {
    renderLogin();
    return;
  }
  state.content = await api('/api/content');
  state.content.videos = state.content.videos || [];
  renderEditor();
}

window.addEventListener('beforeunload', (e) => {
  if (state.dirty) {
    e.preventDefault();
    e.returnValue = '';
  }
});

boot();
