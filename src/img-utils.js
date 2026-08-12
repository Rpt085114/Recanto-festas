// Fotos enviadas pelo painel (Vercel Blob) já vêm com URL completa (https://...).
// Fotos padrão do projeto usam caminho absoluto (/images/...), servido a partir da raiz do site.
export function resolveImg(src) {
  return src || '';
}
