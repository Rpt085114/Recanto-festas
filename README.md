# Espaço Primavera

Site institucional (uma página) + painel de controle em `/admin` para os donos editarem textos, fotos, vídeos e depoimentos sem mexer em código.

- Site público: Vite + HTML/CSS/JS puro, sem framework pesado.
- Painel `/admin`: login com senha, edita o conteúdo e salva na hora — a mudança aparece pra todo mundo que visitar o site, não só no navegador de quem editou.
- Armazenamento: [Vercel Blob](https://vercel.com/docs/storage/vercel-blob) guarda o `content.json` (textos/estrutura/depoimentos/lista da galeria e vídeos) e as fotos/vídeos enviados pelo painel.
- Vídeos são enviados direto do navegador para o Blob (upload "client-side"), então funcionam mesmo sendo arquivos grandes (até 300MB) — não passam pelo limite de tamanho das funções serverless.

## ⚠️ Não dê duplo clique no `index.html`

Este site é feito de vários arquivos separados (HTML, CSS, JS) que o navegador só consegue juntar corretamente quando servidos por um servidor local — abrir o arquivo direto (duplo clique, ou "Abrir com o navegador") faz o navegador bloquear esses arquivos por segurança e a página aparece em branco ou quebrada. É assim para qualquer site feito nesse padrão moderno, não é um defeito deste projeto.

**Formas corretas de ver o site rodando:**

1. **Mais fácil:** dê duplo clique no arquivo [`Abrir Site (Local).bat`](Abrir%20Site%20%28Local%29.bat) nesta mesma pasta. Ele prepara e abre o site sozinho em `http://localhost:5173`.
2. **Ou publique de vez** seguindo "Publicando (deploy)" abaixo — aí o site fica em um link de verdade (`https://...`), sempre no ar e acessível de qualquer aparelho.

## Rodando localmente (só o site, sem o painel)

```bash
npm install
npm run dev
```

Abre em `http://localhost:5173`. Nesse modo o site usa o conteúdo padrão (`content/default-content.json`) porque as funções de API (`/api/*`) não rodam com `vite dev` sozinho.

## Rodando localmente com o painel funcionando

O painel precisa das funções serverless (`/api/*`) e da Vercel CLI:

```bash
npm install -g vercel
vercel link      # na primeira vez, conecta esta pasta a um projeto Vercel
vercel env pull  # baixa as variáveis de ambiente (ADMIN_PASSWORD etc.)
vercel dev
```

## Publicando (deploy)

1. Suba este projeto para um repositório no GitHub.
2. Em [vercel.com](https://vercel.com), clique em **New Project** e importe o repositório (a Vercel detecta o Vite automaticamente).
3. Antes do primeiro deploy (ou depois, em **Settings → Environment Variables**), configure:
   - `ADMIN_PASSWORD` — a senha que os donos vão usar para entrar em `/admin`.
   - `ADMIN_SESSION_SECRET` — qualquer texto longo e aleatório (só é usado internamente para validar o login). Pode gerar um com:
     ```bash
     node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
     ```
4. Em **Storage**, crie um **Blob Store** e conecte ao projeto — isso preenche a variável `BLOB_READ_WRITE_TOKEN` automaticamente. É onde ficam salvos o conteúdo do site e as fotos enviadas pelo painel.
5. Faça o deploy. O site fica em `https://seu-projeto.vercel.app` e o painel em `https://seu-projeto.vercel.app/admin`.

Sem essas variáveis configuradas, o site público funciona normalmente (mostrando o conteúdo padrão), mas o painel `/admin` não consegue logar nem salvar alterações.

## Estrutura do projeto

```
index.html          → site público (HTML e CSS num arquivo só)
admin/index.html    → painel de controle
src/main.js          → lógica do site público
src/admin.js         → lógica do painel
src/admin.css        → estilos do painel
content/default-content.json → conteúdo inicial (usado até alguém salvar algo pelo painel)
api/                 → funções serverless (login, sessão, conteúdo, upload de fotos e vídeos)
public/images/       → fotos reais do espaço usadas por padrão
public/videos/       → vídeos reais do espaço usados por padrão (com capa/poster de cada um)
```

## O que falta confirmar

Vários textos estão marcados com `[CONFIRMAR]` — capacidade de pessoas, vagas de estacionamento, tipos de evento, etc. Edite esses textos pelo próprio painel `/admin` (seção "O que oferecemos" e "Sobre") assim que tiver os números certos. Os depoimentos de exemplo também devem ser substituídos por depoimentos reais de clientes.

## Dados de contato usados no site

- Endereço: Rua Nossa Senhora da Conceição, 96 — Queimados, RJ
- WhatsApp: (21) 98254-2783
- Instagram: [@espacoprimaveraoficial](https://www.instagram.com/espacoprimaveraoficial/)
- Horário: todos os dias, das 10:00 às 22:00

Esses dados também podem ser alterados pelo painel, em "Contato, endereço e horário".
